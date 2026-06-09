import React, { useState, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine, ReferenceArea
} from 'recharts';
import {
  Box, Paper, Typography, FormControl, InputLabel,
  Select, MenuItem, useTheme, Chip, Grid, Card, CardContent
} from '@mui/material';
import SentimentSatisfiedAltIcon from '@mui/icons-material/SentimentSatisfiedAlt';
import SentimentVeryDissatisfiedIcon from '@mui/icons-material/SentimentVeryDissatisfied';
import SentimentNeutralIcon from '@mui/icons-material/SentimentNeutral';
import ChartContainer from './ChartContainer';

// HRV emotion zone thresholds based on research
const EMOTION_ZONES = {
  CALM: { min: 60, max: 75, color: '#4CAF50', label: 'Calm', description: 'Regular HRV pattern indicates relaxation and emotional balance' },
  FOCUS: { min: 75, max: 85, color: '#2196F3', label: 'Focus', description: 'Slightly elevated heart rate with good variability shows focus and engagement' },
  STRESS: { min: 85, max: 95, color: '#FF9800', label: 'Stress', description: 'Elevated heart rate with reduced variability may indicate stress' },
  ANXIETY: { min: 95, max: 120, color: '#F44336', label: 'Anxiety', description: 'High heart rate with very low variability often corresponds to anxiety' },
  REST: { min: 45, max: 60, color: '#9C27B0', label: 'Rest', description: 'Lower resting heart rate suggests deep relaxation or recovery state' }
};

/**
 * HRV Chart component for displaying heart rate data
 */
const HrvChart = ({ 
  data, 
  loading, 
  title = "Heart Rate Variability",
  subtitle = "Heart rate measurements over time"
}) => {
  const theme = useTheme();
  const [selectedScene, setSelectedScene] = useState('all');
  
  // Initialize variables that will be populated conditionally
  const filteredData = useMemo(() => {
    if (!data || !data.readings || data.readings.length === 0) {
      return [];
    }
    
    // Filter data based on selected scene
    return selectedScene === 'all' 
      ? data.readings 
      : (data?.sceneData?.[selectedScene] || []).map(reading => ({
          ...reading,
          // Ensure all data points have the time property for X axis
          time: reading.time || new Date(reading.timestamp).toLocaleTimeString()
        }));
  }, [data, selectedScene]);
  
  // Analyze emotional state based on heart rate patterns
  const emotionAnalysis = useMemo(() => {
    if (!filteredData || filteredData.length === 0) return null;
    
    // Count readings in each emotion zone
    const zoneCounts = {};
    let dominantZone = { zone: null, count: 0 };
    
    filteredData.forEach(reading => {
      const hr = reading.heartRate;
      let matchedZone = null;
      
      // Find which emotion zone this heart rate falls into
      for (const [zone, thresholds] of Object.entries(EMOTION_ZONES)) {
        if (hr >= thresholds.min && hr <= thresholds.max) {
          matchedZone = zone;
          break;
        }
      }
      
      // If no zone matched, assign based on extremes
      if (!matchedZone) {
        if (hr < EMOTION_ZONES.REST.min) matchedZone = 'REST';
        else if (hr > EMOTION_ZONES.ANXIETY.max) matchedZone = 'ANXIETY';
      }
      
      // Count occurrences
      if (matchedZone) {
        zoneCounts[matchedZone] = (zoneCounts[matchedZone] || 0) + 1;
        
        // Track dominant zone
        if (zoneCounts[matchedZone] > dominantZone.count) {
          dominantZone = { zone: matchedZone, count: zoneCounts[matchedZone] };
        }
      }
    });
    
    // Calculate percentages
    const total = filteredData.length;
    const percentages = {};
    
    for (const zone in zoneCounts) {
      percentages[zone] = Math.round((zoneCounts[zone] / total) * 100);
    }
    
    return {
      zoneCounts,
      percentages,
      dominantZone: dominantZone.zone,
      totalReadings: total
    };
  }, [filteredData]);
  
  // If loading, show loading state
  if (loading) {
    return (
      <ChartContainer 
        title={title} 
        subtitle={subtitle}
        height={400}
        loading={true}
      />
    );
  }
  
  // If no data available, show empty state
  if (!data || !data.readings || data.readings.length === 0) {
    return (
      <ChartContainer 
        title={title} 
        subtitle={subtitle}
        height={400}
      >
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
          <Typography variant="body1" color="text.secondary">
            No heart rate data available
          </Typography>
        </Box>
      </ChartContainer>
    );
  }
  
  // Get all available scenes from the data
  const scenes = ['all', ...Object.keys(data.sceneData)];
  
  // Ensure we have visible ticks on X axis, especially for filtered data
  const getTickCount = () => {
    // For smaller datasets, show all points
    if (filteredData.length <= 5) return filteredData.length;
    // For filtered scenes, ensure we show enough tick marks
    return selectedScene !== 'all' ? Math.min(5, filteredData.length) : undefined;
  };
  
  // Get emotion icon based on zone
  const getEmotionIcon = (zone) => {
    switch(zone) {
      case 'CALM':
      case 'REST':
        return <SentimentSatisfiedAltIcon sx={{ color: EMOTION_ZONES[zone].color }} />;
      case 'STRESS':
      case 'ANXIETY':
        return <SentimentVeryDissatisfiedIcon sx={{ color: EMOTION_ZONES[zone].color }} />;
      default:
        return <SentimentNeutralIcon sx={{ color: EMOTION_ZONES[zone].color }} />;
    }
  };
  
  // Custom tooltip component
  const HrvTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      // Determine emotion zone for this reading
      const heartRate = payload[0].value;
      let matchedZone = null;
      
      for (const [zone, thresholds] of Object.entries(EMOTION_ZONES)) {
        if (heartRate >= thresholds.min && heartRate <= thresholds.max) {
          matchedZone = zone;
          break;
        }
      }
      
      // If no zone matched, assign based on extremes
      if (!matchedZone) {
        if (heartRate < EMOTION_ZONES.REST.min) matchedZone = 'REST';
        else if (heartRate > EMOTION_ZONES.ANXIETY.max) matchedZone = 'ANXIETY';
      }
      
      return (
        <Paper sx={{ p: 1, border: `1px solid ${theme.palette.divider}` }}>
          <Typography variant="subtitle2">Time: {label}</Typography>
          <Typography 
            variant="body2" 
            sx={{ color: theme.palette.primary.main }}
          >
            Heart Rate: {payload[0].value} HRV
          </Typography>
          {matchedZone && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
              {getEmotionIcon(matchedZone)}
              <Typography variant="caption" sx={{ color: EMOTION_ZONES[matchedZone].color }}>
                Likely {EMOTION_ZONES[matchedZone].label}
              </Typography>
            </Box>
          )}
          {payload[0].payload.sceneName && (
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              Scene: {payload[0].payload.sceneName}
            </Typography>
          )}
        </Paper>
      );
    }
    return null;
  };
  
  return (
    <ChartContainer 
      title={title} 
      subtitle={subtitle}
      height={500}
    >
      <Grid container spacing={2}>
        <Grid item xs={12} md={8}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Box>
              <Typography variant="body2">
                Avg: <strong>{data.stats.avgHeartRate} HRV</strong>
              </Typography>
              <Typography variant="body2">
                Min: <strong>{data.stats.minHeartRate} HRV</strong> | 
                Max: <strong>{data.stats.maxHeartRate} HRV</strong>
              </Typography>
              {/* <Typography variant="body2">
                SDNN: <strong>{data.stats.sdnn || 'N/A'} ms</strong> | 
                RMSSD: <strong>{data.stats.rmssd || 'N/A'} ms</strong>
              </Typography> */}
            </Box>
            <FormControl sx={{ minWidth: 150 }}>
              <InputLabel>Filter by Scene</InputLabel>
              <Select
                value={selectedScene}
                label="Filter by Scene"
                onChange={(e) => setSelectedScene(e.target.value)}
                size="small"
              >
                {scenes.map(scene => (
                  <MenuItem key={scene} value={scene}>
                    {scene === 'all' ? 'All Scenes' : scene}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
          
          <ResponsiveContainer width="100%" height={280}>
            <LineChart
              data={filteredData}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              {/* Reference areas for emotion zones */}
              <ReferenceArea y1={EMOTION_ZONES.REST.min} y2={EMOTION_ZONES.REST.max} fill={EMOTION_ZONES.REST.color} fillOpacity={0.1} />
              <ReferenceArea y1={EMOTION_ZONES.CALM.min} y2={EMOTION_ZONES.CALM.max} fill={EMOTION_ZONES.CALM.color} fillOpacity={0.1} />
              <ReferenceArea y1={EMOTION_ZONES.FOCUS.min} y2={EMOTION_ZONES.FOCUS.max} fill={EMOTION_ZONES.FOCUS.color} fillOpacity={0.1} />
              <ReferenceArea y1={EMOTION_ZONES.STRESS.min} y2={EMOTION_ZONES.STRESS.max} fill={EMOTION_ZONES.STRESS.color} fillOpacity={0.1} />
              <ReferenceArea y1={EMOTION_ZONES.ANXIETY.min} y2={EMOTION_ZONES.ANXIETY.max} fill={EMOTION_ZONES.ANXIETY.color} fillOpacity={0.1} />
              
              <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
              <XAxis 
                dataKey="time" 
                tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
                interval={selectedScene !== 'all' ? 0 : 'preserveStartEnd'}
                allowDataOverflow={selectedScene !== 'all'}
                minTickGap={15}
                tickCount={getTickCount()}
              />
              <YAxis 
                domain={['dataMin - 5', 'dataMax + 5']} 
                tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
                label={{ value: 'HRV', angle: -90, position: 'insideLeft', fill: theme.palette.text.secondary }}
              />
              <Tooltip content={<HrvTooltip />} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="heartRate" 
                name="Heart Rate" 
                stroke={theme.palette.primary.main}
                strokeWidth={2}
                dot={{ r: 2, fill: theme.palette.primary.main }}
                activeDot={{ r: 6 }}
                isAnimationActive={true}
              />
            </LineChart>
          </ResponsiveContainer>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%'}}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Emotion Analysis
              </Typography>
              
              {emotionAnalysis && emotionAnalysis.dominantZone && (
                <>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <Box sx={{ 
                      p: 1, 
                      borderRadius: '50%', 
                      backgroundColor: `${EMOTION_ZONES[emotionAnalysis.dominantZone].color}20`,
                      display: 'flex'
                    }}>
                      {getEmotionIcon(emotionAnalysis.dominantZone)}
                    </Box>
                    <Box>
                      <Typography variant="subtitle1">
                        Dominant Emotion: <strong>{EMOTION_ZONES[emotionAnalysis.dominantZone].label}</strong>
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {EMOTION_ZONES[emotionAnalysis.dominantZone].description}
                      </Typography>
                    </Box>
                  </Box>
                
                  <Typography variant="subtitle2" gutterBottom>
                    Emotional Profile
                  </Typography>
                  
                  <Box sx={{ mb: 3 }}>
                    {Object.entries(emotionAnalysis.percentages)
                      .sort(([, percentA], [, percentB]) => percentB - percentA)
                      .map(([zone, percent]) => (
                        <Box key={zone} sx={{ mb: 1 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                            <Typography variant="body2">{EMOTION_ZONES[zone].label}</Typography>
                            <Typography variant="body2">{percent}%</Typography>
                          </Box>
                          <Box 
                            sx={{ 
                              height: 6, 
                              backgroundColor: theme.palette.grey[300],
                              borderRadius: 1,
                              overflow: 'hidden'
                            }}
                          >
                            <Box 
                              sx={{ 
                                height: '100%', 
                                width: `${percent}%`, 
                                backgroundColor: EMOTION_ZONES[zone].color,
                                borderRadius: 1
                              }}
                            />
                          </Box>
                        </Box>
                    ))}
                  </Box>
                  
                  {/* <Box sx={{ mt: 2 }}>
                    <Typography variant="body2" gutterBottom>
                      Heart Rate Zone Legend:
                    </Typography>
                    {Object.entries(EMOTION_ZONES).map(([zone, info]) => (
                      <Chip 
                        key={zone}
                        label={`${info.label} (${info.min}-${info.max} BPM)`}
                        size="small"
                        sx={{ 
                          m: 0.5, 
                          backgroundColor: `${info.color}20`,
                          color: info.color,
                          border: `1px solid ${info.color}`
                        }} 
                      />
                    ))}
                  </Box> */}
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </ChartContainer>
  );
};

export default HrvChart;