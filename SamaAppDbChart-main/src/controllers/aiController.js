const pool = require('../config/db');
const { GoogleGenAI } = require('@google/genai');

/**
 * AI Clinical Summary Controller
 * Generates intelligent clinical narratives from session data using Google Gemini
 */

/**
 * Available Gemini models to try (in order of preference)
 */
const GEMINI_MODELS = [
  'gemini-2.5-flash',
];

/**
 * Call Google Gemini API to generate clinical summary
 * Tries multiple models if quota is exceeded
 */
const callGemini = async (prompt, systemPrompt) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const ai = new GoogleGenAI({ apiKey });
  let lastError = null;

  for (const model of GEMINI_MODELS) {
    try {
      console.log(`[AI] Trying model: ${model}`);
      const response = await ai.models.generateContent({
        model: model,
        contents: `${systemPrompt}\n\n${prompt}`
      });
      console.log(`[AI] Success with model: ${model}`);
      // response.text can be a function or property depending on SDK version
      const text = typeof response.text === 'function' ? response.text() : response.text;
      console.log(`[AI] Generated text length: ${text?.length || 0}`);
      return text;
    } catch (error) {
      console.log(`[AI] Model ${model} failed:`, error.message);
      lastError = error;

      // If it's not a quota/rate limit error, throw immediately
      if (!error.message?.includes('429') && !error.message?.includes('quota') && !error.message?.includes('RESOURCE_EXHAUSTED')) {
        throw error;
      }
      // Otherwise continue to next model
    }
  }

  // All models failed
  throw lastError || new Error('All Gemini models failed');
};

/**
 * Clinical system prompt for Gemini
 */
const CLINICAL_SYSTEM_PROMPT = `You are a clinical psychologist assistant analyzing VR therapy session data.
Your role is to generate professional clinical summary reports for psychologists reviewing patient sessions.

Guidelines:
- Use clinical terminology appropriately but keep language accessible
- Focus on observable patterns and objective data
- Highlight significant changes in HRV (Heart Rate Variability) as indicators of autonomic nervous system response
- Note correlations between VR scenes/environments and physiological responses
- Identify potential anxiety triggers or calming stimuli
- Provide evidence-based recommendations for future sessions
- Be concise but thorough
- Flag any concerning patterns that warrant attention
- Use professional medical report formatting

HRV Interpretation Guide:
- Lower HRV (high heart rate, less variation) = Sympathetic activation = Stress/Anxiety response
- Higher HRV (moderate heart rate, more variation) = Parasympathetic activation = Calm/Relaxed state
- Sudden HRV changes indicate autonomic nervous system shifts

Format your response as a structured clinical report with clear sections.`;

/**
 * Generate session summary for a specific time range
 */
const generateSessionSummary = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = req.query.userId || req.user.id;
    const isAdmin = req.user.role === 'admin';

    // Check permissions
    if (!isAdmin && userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. You can only access your own data.' });
    }

    console.log('[AI Summary] Generating summary for:', { userId, startDate, endDate });

    // Fetch HRV data
    let hrvQuery = `
      SELECT
        heart_rate,
        scene_name,
        timestamp,
        time_of_day
      FROM hrv_readings
      WHERE user_id = $1
    `;
    const hrvParams = [userId];
    let paramCount = 2;

    if (startDate && endDate) {
      hrvQuery += ` AND timestamp >= $${paramCount} AND timestamp <= $${paramCount + 1}`;
      hrvParams.push(startDate, endDate);
      paramCount += 2;
    }
    hrvQuery += ' ORDER BY timestamp ASC';

    const hrvResult = await pool.query(hrvQuery, hrvParams);
    const hrvReadings = hrvResult.rows;

    // Fetch emotion events
    let eventsQuery = `
      SELECT
        emotion,
        game_scene,
        timestamp,
        additional_data
      FROM analytics_events
      WHERE user_id = $1
    `;
    const eventsParams = [userId];
    paramCount = 2;

    if (startDate && endDate) {
      eventsQuery += ` AND timestamp >= $${paramCount} AND timestamp <= $${paramCount + 1}`;
      eventsParams.push(startDate, endDate);
    }
    eventsQuery += ' ORDER BY timestamp ASC';

    const eventsResult = await pool.query(eventsQuery, eventsParams);
    const emotionEvents = eventsResult.rows;

    // Fetch questionnaire scores
    let questionnaireQuery = `
      SELECT
        stress,
        anxiety,
        depression,
        timestamp
      FROM questionnare_scores
      WHERE user_id = $1
    `;
    const questionnaireParams = [userId];
    paramCount = 2;

    if (startDate && endDate) {
      questionnaireQuery += ` AND timestamp >= $${paramCount} AND timestamp <= $${paramCount + 1}`;
      questionnaireParams.push(startDate, endDate);
    }
    questionnaireQuery += ' ORDER BY timestamp ASC';

    const questionnaireResult = await pool.query(questionnaireQuery, questionnaireParams);
    const questionnaireScores = questionnaireResult.rows;

    // Check if we have enough data
    if (hrvReadings.length === 0 && emotionEvents.length === 0) {
      return res.status(400).json({
        error: 'Insufficient data',
        message: 'No session data found for the specified time range'
      });
    }

    // Process HRV data by scene
    const sceneAnalysis = {};
    hrvReadings.forEach(reading => {
      const scene = reading.scene_name || 'Unknown';
      if (!sceneAnalysis[scene]) {
        sceneAnalysis[scene] = {
          readings: [],
          totalTime: 0,
          avgHeartRate: 0,
          minHeartRate: Infinity,
          maxHeartRate: -Infinity
        };
      }
      sceneAnalysis[scene].readings.push(reading.heart_rate);
      sceneAnalysis[scene].minHeartRate = Math.min(sceneAnalysis[scene].minHeartRate, reading.heart_rate);
      sceneAnalysis[scene].maxHeartRate = Math.max(sceneAnalysis[scene].maxHeartRate, reading.heart_rate);
    });

    // Calculate averages and time per scene
    Object.keys(sceneAnalysis).forEach(scene => {
      const data = sceneAnalysis[scene];
      data.avgHeartRate = Math.round(data.readings.reduce((a, b) => a + b, 0) / data.readings.length);
      data.readingCount = data.readings.length;
      data.hrvVariation = data.maxHeartRate - data.minHeartRate;
      delete data.readings; // Remove raw readings to keep payload small
    });

    // Process emotion distribution
    const emotionDistribution = {};
    emotionEvents.forEach(event => {
      emotionDistribution[event.emotion] = (emotionDistribution[event.emotion] || 0) + 1;
    });

    // Identify HRV spikes (significant changes)
    const spikes = [];
    for (let i = 1; i < hrvReadings.length; i++) {
      const diff = hrvReadings[i].heart_rate - hrvReadings[i - 1].heart_rate;
      if (Math.abs(diff) > 15) { // Significant change threshold
        spikes.push({
          timestamp: hrvReadings[i].timestamp,
          scene: hrvReadings[i].scene_name,
          change: diff,
          direction: diff > 0 ? 'increase' : 'decrease',
          heartRate: hrvReadings[i].heart_rate
        });
      }
    }

    // Calculate overall statistics
    const allHeartRates = hrvReadings.map(r => r.heart_rate);
    const overallStats = {
      totalReadings: hrvReadings.length,
      avgHeartRate: allHeartRates.length > 0
        ? Math.round(allHeartRates.reduce((a, b) => a + b, 0) / allHeartRates.length)
        : 0,
      minHeartRate: allHeartRates.length > 0 ? Math.min(...allHeartRates) : 0,
      maxHeartRate: allHeartRates.length > 0 ? Math.max(...allHeartRates) : 0,
      totalEmotionEvents: emotionEvents.length,
      significantSpikes: spikes.length
    };

    // Build the prompt for Gemini
    const sessionData = {
      timeRange: {
        start: startDate || 'All time',
        end: endDate || 'Present'
      },
      overallStatistics: overallStats,
      sceneBySceneAnalysis: sceneAnalysis,
      emotionDistribution,
      significantHrvChanges: spikes.slice(0, 10), // Limit to 10 most recent spikes
      questionnaireScores: questionnaireScores.length > 0 ? {
        latest: questionnaireScores[questionnaireScores.length - 1],
        trend: questionnaireScores.length > 1 ? {
          stressChange: questionnaireScores[questionnaireScores.length - 1].stress - questionnaireScores[0].stress,
          anxietyChange: questionnaireScores[questionnaireScores.length - 1].anxiety - questionnaireScores[0].anxiety,
          depressionChange: questionnaireScores[questionnaireScores.length - 1].depression - questionnaireScores[0].depression
        } : null
      } : null
    };

    const userPrompt = `Please analyze the following VR therapy session data and generate a clinical summary report:

${JSON.stringify(sessionData, null, 2)}

Generate a comprehensive clinical summary including:
1. Session Overview
2. Physiological Response Analysis (HRV patterns)
3. Scene-Specific Observations
4. Emotional State Assessment
5. Notable Events & Concerns
6. Clinical Recommendations for Next Session`;

    console.log('[AI Summary] Calling Gemini API...');

    const aiSummary = await callGemini(userPrompt, CLINICAL_SYSTEM_PROMPT);

    console.log('[AI Summary] Successfully generated summary');
    console.log('[AI Summary] Summary type:', typeof aiSummary);
    console.log('[AI Summary] Summary preview:', aiSummary?.substring?.(0, 200) || 'NO TEXT');

    const responsePayload = {
      success: true,
      summary: aiSummary,
      metadata: {
        generatedAt: new Date().toISOString(),
        dataPoints: {
          hrvReadings: hrvReadings.length,
          emotionEvents: emotionEvents.length,
          questionnaireScores: questionnaireScores.length
        },
        timeRange: {
          start: startDate || 'All available data',
          end: endDate || 'Present'
        }
      },
      rawStats: overallStats
    };

    console.log('[AI Summary] Response payload keys:', Object.keys(responsePayload));
    console.log('[AI Summary] Summary in payload:', typeof responsePayload.summary, responsePayload.summary?.length);

    res.json(responsePayload);

  } catch (error) {
    console.error('[AI Summary] Error:', error);

    if (error.message.includes('GEMINI_API_KEY')) {
      return res.status(500).json({
        error: 'Configuration error',
        message: 'Gemini API key is not configured. Please contact administrator.'
      });
    }

    if (error.message.includes('API error') || error.message.includes('GoogleGenAI')) {
      return res.status(502).json({
        error: 'AI Service error',
        message: error.message
      });
    }

    res.status(500).json({
      error: 'Failed to generate summary',
      message: error.message
    });
  }
};

/**
 * Generate quick insights (lighter version without full clinical report)
 */
const generateQuickInsights = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = req.query.userId || req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isAdmin && userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    // Fetch recent HRV data
    let query = `
      SELECT
        heart_rate,
        scene_name,
        timestamp
      FROM hrv_readings
      WHERE user_id = $1
    `;
    const params = [userId];

    if (startDate && endDate) {
      query += ` AND timestamp >= $2 AND timestamp <= $3`;
      params.push(startDate, endDate);
    }
    query += ' ORDER BY timestamp DESC LIMIT 100';

    const result = await pool.query(query, params);
    const readings = result.rows;

    if (readings.length === 0) {
      return res.json({
        insights: [],
        message: 'No data available for insights'
      });
    }

    // Generate quick insights without AI
    const insights = [];
    const avgHR = readings.reduce((sum, r) => sum + r.heart_rate, 0) / readings.length;

    // Insight 1: Overall state
    if (avgHR < 70) {
      insights.push({
        type: 'positive',
        icon: 'calm',
        title: 'Relaxed State Observed',
        description: `Average heart rate of ${Math.round(avgHR)} BPM indicates a calm, relaxed state during the session.`
      });
    } else if (avgHR > 90) {
      insights.push({
        type: 'warning',
        icon: 'stress',
        title: 'Elevated Stress Indicators',
        description: `Average heart rate of ${Math.round(avgHR)} BPM suggests elevated stress or anxiety during the session.`
      });
    } else {
      insights.push({
        type: 'neutral',
        icon: 'focus',
        title: 'Moderate Engagement',
        description: `Average heart rate of ${Math.round(avgHR)} BPM indicates focused engagement during the session.`
      });
    }

    // Insight 2: Scene analysis
    const sceneGroups = {};
    readings.forEach(r => {
      if (!sceneGroups[r.scene_name]) sceneGroups[r.scene_name] = [];
      sceneGroups[r.scene_name].push(r.heart_rate);
    });

    let bestScene = null;
    let lowestAvg = Infinity;
    Object.entries(sceneGroups).forEach(([scene, hrs]) => {
      const avg = hrs.reduce((a, b) => a + b, 0) / hrs.length;
      if (avg < lowestAvg) {
        lowestAvg = avg;
        bestScene = scene;
      }
    });

    if (bestScene) {
      insights.push({
        type: 'recommendation',
        icon: 'scene',
        title: 'Most Calming Environment',
        description: `"${bestScene}" produced the most relaxed response with an average heart rate of ${Math.round(lowestAvg)} BPM.`
      });
    }

    // Insight 3: Variability
    const hrValues = readings.map(r => r.heart_rate);
    const hrVariation = Math.max(...hrValues) - Math.min(...hrValues);

    if (hrVariation > 30) {
      insights.push({
        type: 'info',
        icon: 'variability',
        title: 'High Response Variability',
        description: `Heart rate varied by ${hrVariation} BPM, indicating strong physiological responses to different stimuli.`
      });
    }

    res.json({
      insights,
      stats: {
        avgHeartRate: Math.round(avgHR),
        minHeartRate: Math.min(...hrValues),
        maxHeartRate: Math.max(...hrValues),
        variation: hrVariation,
        readingCount: readings.length
      }
    });

  } catch (error) {
    console.error('[Quick Insights] Error:', error);
    res.status(500).json({ error: 'Failed to generate insights' });
  }
};

module.exports = {
  generateSessionSummary,
  generateQuickInsights
};
