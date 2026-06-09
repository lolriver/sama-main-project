const pool = require('../config/db');

const logAnalytics = async (req, res) => {
  try {
    const { sessionId, emotion, gameScene, timestamp, additionalData } = req.body;
    const userId = req.user.id;
    
    // Validate required fields
    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId is required' });
    }
    if (!emotion) {
      return res.status(400).json({ error: 'emotion is required' });
    }
    if (!gameScene) {
      return res.status(400).json({ error: 'gameScene is required' });
    }
    if (!timestamp) {
      return res.status(400).json({ error: 'timestamp is required' });
    }

    console.log('[Analytics] Logging new event:', {
      userId,
      sessionId,
      emotion,
      gameScene,
      additionalData
    });

    const result = await pool.query(
      `INSERT INTO analytics_events 
       (user_id, session_id, emotion, game_scene, timestamp, additional_data) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [userId, sessionId, emotion, gameScene, timestamp, additionalData]
    );

    console.log('[Analytics] Event logged successfully:', result.rows[0]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('[Analytics] Error logging event:', error);
    res.status(500).json({ error: 'Failed to log analytics data' });
  }
};

const getUserAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const isAdmin = req.user.role === 'admin';
    
    console.log('[Analytics] Fetching analytics:', {
      userId: req.user.id,
      isAdmin,
      startDate,
      endDate,
      userRole: req.user.role
    });

    // First, let's check if there's any data at all
    const totalCountQuery = 'SELECT COUNT(*) as total FROM analytics_events';
    const totalCountResult = await pool.query(totalCountQuery);
    console.log('[Analytics] Total records in database:', totalCountResult.rows[0].total);

    let query = `
      SELECT 
        id,
        user_id,
        session_id,
        emotion,
        game_scene,
        additional_data,
        timestamp
      FROM analytics_events
      WHERE 1=1
    `;

    const queryParams = [];
    let paramCount = 1;

    // Add user filter if not admin
    if (!isAdmin) {
      query += ` AND user_id = $${paramCount}`;
      queryParams.push(req.user.id);
      paramCount++;
    }

    // Add date filters if provided
    if (startDate && endDate) {
      query += ` AND timestamp >= $${paramCount} AND timestamp <= $${paramCount + 1}`;
      queryParams.push(startDate, endDate);
    }

    query += ' ORDER BY timestamp DESC';

    console.log('[Analytics] Executing query:', {
      query,
      params: queryParams,
      paramCount
    });

    const result = await pool.query(query, queryParams);
    const events = result.rows;

    console.log('[Analytics] Query results:', {
      totalEvents: events.length,
      sampleEvent: events[0],
      startDate,
      endDate,
      userId: req.user.id
    });

    // Transform the data into the format expected by the frontend
    const emotionDistribution = {};
    const sceneDistribution = {};
    const emotionSceneMapping = {};
    const timeBasedEmotionData = [];

    events.forEach(event => {
      // Update emotion distribution
      emotionDistribution[event.emotion] = (emotionDistribution[event.emotion] || 0) + 1;

      // Update scene distribution
      sceneDistribution[event.game_scene] = (sceneDistribution[event.game_scene] || 0) + 1;

      // Update emotion-scene mapping
      if (!emotionSceneMapping[event.emotion]) {
        emotionSceneMapping[event.emotion] = {};
      }
      emotionSceneMapping[event.emotion][event.game_scene] = 
        (emotionSceneMapping[event.emotion][event.game_scene] || 0) + 1;

      // Add to time-based data
      timeBasedEmotionData.push({
        emotion: event.emotion,
        game_scene: event.game_scene,
        timestamp: event.timestamp,
        count: 1,
        epochTime: new Date(event.timestamp).getTime() / 1000
      });
    });

    // Calculate daily stats
    const dailyMap = new Map();
    events.forEach(event => {
      const date = new Date(event.timestamp).toISOString().split('T')[0];
      if (!dailyMap.has(date)) {
        dailyMap.set(date, {
          date,
          total_events: 0,
          unique_users: new Set(),
          unique_sessions: new Set(),
          emotions: new Set(),
          game_scenes: new Set()
        });
      }
      
      const dayStats = dailyMap.get(date);
      dayStats.total_events++;
      dayStats.unique_users.add(event.user_id);
      dayStats.unique_sessions.add(event.session_id);
      dayStats.emotions.add(event.emotion);
      dayStats.game_scenes.add(event.game_scene);
    });

    const dailyStats = Array.from(dailyMap.values())
      .map(stats => ({
        date: stats.date,
        total_events: stats.total_events,
        unique_users: stats.unique_users.size,
        unique_sessions: stats.unique_sessions.size,
        emotions: Array.from(stats.emotions),
        game_scenes: Array.from(stats.game_scenes)
      }))
      .sort((a, b) => b.date.localeCompare(a.date));

    const transformedData = {
      events,
      dailyStats,
      overallStats: {
        emotion_distribution: emotionDistribution,
        scene_distribution: sceneDistribution,
        emotion_scene_mapping: emotionSceneMapping,
        time_based_emotion_data: timeBasedEmotionData
      }
    };

    console.log('[Analytics] Sending response:', {
      eventsCount: events.length,
      dailyStatsCount: dailyStats.length,
      hasEmotionDistribution: Object.keys(emotionDistribution).length > 0,
      hasSceneDistribution: Object.keys(sceneDistribution).length > 0,
      timeBasedDataCount: timeBasedEmotionData.length
    });

    res.json(transformedData);
  } catch (error) {
    console.error('[Analytics] Error retrieving analytics:', error);
    console.error('[Analytics] Error details:', {
      message: error.message,
      stack: error.stack,
      query: error.query,
      parameters: error.parameters
    });
    res.status(500).json({ 
      error: 'Failed to retrieve analytics data',
      details: error.message,
      query: error.query
    });
  }
};
const logHrvData = async (req, res) => {
  try {
    // Check if this is batch data
    if (req.body.batchData && Array.isArray(req.body.batchData)) {
      return await handleBatchHrvData(req, res);
    }
    
    // Original single-value handler
    const { 
      timeSeconds, 
      timestamp, 
      day, 
      month, 
      year, 
      timeOfDay, 
      heartRate, 
      sceneName 
    } = req.body;
    const userId = req.user.id;
    
    // Validate required fields
    if (!heartRate) {
      return res.status(400).json({ error: 'heartRate is required' });
    }
    if (!sceneName) {
      return res.status(400).json({ error: 'sceneName is required' });
    }

    // Convert heartRate to integer as required by the database schema
    const heartRateInteger = Math.round(Number(heartRate));
    
    // Log original and converted values for debugging
    console.log('[HRV] Logging new reading:', {
      userId,
      originalHeartRate: heartRate,
      convertedHeartRate: heartRateInteger,
      sceneName,
      timestamp
    });

    // Check if conversion was successful
    if (isNaN(heartRateInteger)) {
      console.error('[HRV] Error: heartRate value could not be converted to a number:', heartRate);
      return res.status(400).json({ error: 'heartRate must be a valid number' });
    }

    const result = await pool.query(
      `INSERT INTO hrv_readings 
       (user_id, time_seconds, timestamp, day, month, year, time_of_day, heart_rate, scene_name) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING *`,
      [
        userId, 
        timeSeconds || 0,
        timestamp || new Date(),
        day || new Date().getDate(),
        month || new Date().getMonth() + 1,
        year || new Date().getFullYear(),
        timeOfDay || new Date().toTimeString().split(' ')[0],
        heartRateInteger, // Use the integer value instead of the original
        sceneName
      ]
    );

    console.log('[HRV] Reading logged successfully:', result.rows[0]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('[HRV] Error logging reading:', error);
    res.status(500).json({ error: 'Failed to log HRV data', details: error.message });
  }
};

// Helper function to handle batch data
const handleBatchHrvData = async (req, res) => {
  try {
    const { batchData, batchSize, recordingStartTime, recordingDuration } = req.body;
    const userId = req.user.id;
    
    // Validate request
    if (!batchData || !Array.isArray(batchData) || batchData.length === 0) {
      return res.status(400).json({ error: 'Valid batchData array is required' });
    }
    
    console.log(`[HRV_BATCH] Received batch of ${batchData.length} readings from user ${userId}`);
    console.log(`[HRV_BATCH] Recording duration: ${recordingDuration}s`);
    
    // Prepare query for batch insert
    const insertValues = [];
    const insertParams = [];
    let paramIndex = 1;
    
    // Create a multi-insert query
    for (const item of batchData) {
      // Validate each item - expecting hrvValue instead of heartRate in batch data
      const hrvValue = item.hrvValue;
      if (!hrvValue) {
        console.warn('[HRV_BATCH] Skipping item with missing hrvValue:', item);
        continue;
      }
      
      // Convert hrvValue to integer
      const hrvValueRounded = Math.round(Number(hrvValue));
      
      if (isNaN(hrvValueRounded)) {
        console.warn('[HRV_BATCH] Skipping item with invalid hrvValue:', item);
        continue;
      }
      
      insertValues.push(`($${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++})`);
      
      insertParams.push(
        userId,
        item.timeSeconds || 0,
        item.timestamp || new Date(),
        item.day || new Date().getDate(),
        item.month || new Date().getMonth() + 1,
        item.year || new Date().getFullYear(),
        item.timeOfDay || new Date().toTimeString().split(' ')[0],
        hrvValueRounded,
        item.sceneName
      );
    }
    
    // Skip if no valid items
    if (insertValues.length === 0) {
      console.error('[HRV_BATCH] No valid HRV readings found in batch');
      return res.status(400).json({ error: 'No valid HRV readings in batch' });
    }
    
    // Execute batch insert
    const result = await pool.query(
      `INSERT INTO hrv_readings 
       (user_id, time_seconds, timestamp, day, month, year, time_of_day, heart_rate, scene_name) 
       VALUES ${insertValues.join(', ')} 
       RETURNING *`,
      insertParams
    );
    
    console.log(`[HRV_BATCH] Successfully logged ${result.rowCount} HRV readings`);
    res.status(201).json({ 
      message: 'Batch HRV data logged successfully', 
      recordedCount: result.rowCount,
      batchSize: batchData.length,
      recordingDuration
    });
    
  } catch (error) {
    console.error('[HRV_BATCH] Error logging batch data:', error);
    res.status(500).json({ error: 'Failed to log HRV batch data', details: error.message });
  }
};

const getHrvData = async (req, res) => {
  try {
    const { startDate, endDate, sceneName } = req.query;
    const isAdmin = req.user.role === 'admin';
    const userId = req.query.userId || req.user.id;
    
    // Check if user has permission to access this data
    if (!isAdmin && userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. You can only access your own data.' });
    }
    
    console.log('[HRV] Fetching HRV data:', {
      userId,
      isAdmin,
      startDate,
      endDate,
      sceneName
    });

    let query = `
      SELECT 
        id,
        user_id,
        time_seconds,
        timestamp,
        day,
        month,
        year,
        time_of_day,
        heart_rate,
        scene_name
      FROM hrv_readings
      WHERE user_id = $1
    `;

    const queryParams = [userId];
    let paramCount = 2;

    // Add date filters if provided
    if (startDate && endDate) {
      query += ` AND timestamp >= $${paramCount} AND timestamp <= $${paramCount + 1}`;
      queryParams.push(startDate, endDate);
      paramCount += 2;
    }

    // Add scene filter if provided
    if (sceneName) {
      query += ` AND scene_name = $${paramCount}`;
      queryParams.push(sceneName);
      paramCount++;
    }

    query += ' ORDER BY timestamp ASC';

    console.log('[HRV] Executing query:', {
      query,
      params: queryParams,
      paramCount
    });

    const result = await pool.query(query, queryParams);
    const readings = result.rows;

    console.log('[HRV] Query results:', {
      totalReadings: readings.length,
      sampleReading: readings[0]
    });

    // Transform data for frontend visualization
    const timeSeriesData = readings.map(reading => ({
      timeSeconds: reading.time_seconds,
      timestamp: reading.timestamp,
      date: `${reading.year}-${reading.month}-${reading.day}`,
      time: reading.time_of_day,
      heartRate: reading.heart_rate,
      sceneName: reading.scene_name
    }));

    // Calculate statistics
    const avgHeartRate = readings.length > 0 
      ? readings.reduce((sum, reading) => sum + reading.heart_rate, 0) / readings.length 
      : 0;
    
    const minHeartRate = readings.length > 0 
      ? Math.min(...readings.map(reading => reading.heart_rate)) 
      : 0;
      
    const maxHeartRate = readings.length > 0 
      ? Math.max(...readings.map(reading => reading.heart_rate)) 
      : 0;

    // Group data by scene
    const sceneData = {};
    readings.forEach(reading => {
      if (!sceneData[reading.scene_name]) {
        sceneData[reading.scene_name] = [];
      }
      sceneData[reading.scene_name].push({
        timeSeconds: reading.time_seconds,
        heartRate: reading.heart_rate,
        timestamp: reading.timestamp
      });
    });

    const transformedData = {
      readings: timeSeriesData,
      stats: {
        avgHeartRate: parseFloat(avgHeartRate.toFixed(2)),
        minHeartRate,
        maxHeartRate,
        totalReadings: readings.length
      },
      sceneData
    };

    res.json(transformedData);
  } catch (error) {
    console.error('[HRV] Error retrieving HRV data:', error);
    res.status(500).json({ error: 'Failed to retrieve HRV data' });
  }
};

const logQuestionnareScore = async (req, res) => {
  try {
    const { stress, anxiety,depression, timestamp = new Date() } = req.body;
    const userId = req.user.id;
    
    // Validate required fields
    if (stress === undefined || anxiety ===undefined || depression === undefined ) {
      return res.status(400).json({ error: 'either stress, anxiety or depression score is required' });
    }

    console.log('[Questionnare] Logging new score:', {
      userId,
      stress,
      anxiety,
      depression,
      timestamp
    });

    const result = await pool.query(
      `INSERT INTO questionnare_scores 
       (user_id, timestamp, stress, anxiety, depression) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [userId, timestamp, stress, anxiety, depression]
    );

    console.log('[Questionnare] Score logged successfully:', result.rows[0]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('[Questionnare] Error logging score:', error);
    res.status(500).json({ error: 'Failed to log questionnaire score', details: error.message });
  }
};

const getQuestionnareScores = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const isAdmin = req.user.role === 'admin';
    const userId = req.query.userId || req.user.id;
    
    // Check if user has permission to access this data
    if (!isAdmin && userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. You can only access your own data.' });
    }
    
    console.log('[Questionnare] Fetching scores:', {
      userId,
      isAdmin,
      startDate,
      endDate
    });

    let query = `
      SELECT 
        id,
        user_id,
        timestamp,
        stress,
        anxiety,
        depression
      FROM questionnare_scores
      WHERE user_id = $1
    `;

    const queryParams = [userId];
    let paramCount = 2;

    // Add date filters if provided
    if (startDate && endDate) {
      query += ` AND timestamp >= $${paramCount} AND timestamp <= $${paramCount + 1}`;
      queryParams.push(startDate, endDate);
      paramCount += 2;
    }

    query += ' ORDER BY timestamp ASC';

    console.log('[Questionnare] Executing query:', {
      query,
      params: queryParams,
      paramCount
    });

    const result = await pool.query(query, queryParams);
    const scores = result.rows;

    console.log('[Questionnare] Query results:', {
      totalScores: scores.length,
      sampleScore: scores[0]
    });

    // Transform data for frontend visualization
    const timeSeriesData = scores.map(score => ({
      timestamp: score.timestamp,
      date: new Date(score.timestamp).toISOString().split('T')[0],
      stress: score.stress,
      anxiety: score.anxiety,
      depression: score.depression
    }));

    // Calculate statistics for each metric
    const calculateStats = (field) => {
      if (scores.length === 0) return { min: 0, max: 0, avg: 0 };
      
      const values = scores.map(score => score[field]).filter(val => val !== null);
      if (values.length === 0) return { min: 0, max: 0, avg: 0 };
      
      const min = Math.min(...values);
      const max = Math.max(...values);
      const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
      
      return { min, max, avg: parseFloat(avg.toFixed(2)) };
    };

    const transformedData = {
      scores: timeSeriesData,
      stats: {
        totalScores: scores.length,
        stress: calculateStats('stress'),
        anxiety: calculateStats('anxiety'),
        depression: calculateStats('depression')
      }
    };

    res.json(transformedData);
  } catch (error) {
    console.error('[Questionnare] Error retrieving scores:', error);
    res.status(500).json({ error: 'Failed to retrieve questionnaire scores' });
  }
};

module.exports = {
  logAnalytics,
  getUserAnalytics,
  logHrvData,
  getHrvData,
  logQuestionnareScore,
  getQuestionnareScores
};