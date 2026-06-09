import { useState, useEffect } from 'react';
import {
  Grid, Paper, Typography, Box, FormControl, InputLabel,
  Select, MenuItem, Alert, Switch, FormControlLabel,
  TextField, Stack, Card, CardContent, useTheme,
  LinearProgress, Divider
} from '@mui/material';
import {
  PieChart, Pie, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, Cell, AreaChart, Area
} from 'recharts';
import api from '../config/api';
import { format, subDays, subHours, startOfDay, endOfDay } from 'date-fns';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import PeopleIcon from '@mui/icons-material/People';
import TimerIcon from '@mui/icons-material/Timer';
import SensorsIcon from '@mui/icons-material/Sensors';
import MoodIcon from '@mui/icons-material/Mood';
import ChartContainer from '../components/charts/ChartContainer';
import CustomTooltip from '../components/charts/CustomTooltip';
import StatsCard from '../components/common/StatsCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import HrvChart from '../components/charts/HrvChart';
import QuestionnaireScoreChart from '../components/charts/QuestionnaireScoreChart';
import ClinicalSummary from '../components/ai/ClinicalSummary';

const MOOD_COLORS = {
  BORING: '#FFB6C1',
  ANGRY: '#FF6B6B',
  'NEGATIVE THOUGHTS': '#4A90E2',
  LONELY: '#9B59B6',
  ANXIOUS: '#F39C12',
  POSITIVE: '#2ECC71'
};

const TIME_RANGES = {
  'last-hour': 'Last Hour',
  'last-3-hours': 'Last 3 Hours',
  'last-6-hours': 'Last 6 Hours',
  'last-12-hours': 'Last 12 Hours',
  'today': 'Today',
  'yesterday': 'Yesterday',
  'last-24-hours': 'Last 24 Hours',
  'last-2-days': 'Last 2 Days',
  'last-3-days': 'Last 3 Days',
  'last-week': 'Last 7 Days',
  'last-2-weeks': 'Last 14 Days',
  'last-month': 'Last 30 Days',
  'custom': 'Custom Range'
};

const StatCard = ({ title, value, change, icon, color }) => {
  const theme = useTheme();
  const isPositive = change >= 0;

  return (
    <Card sx={{ 
      height: '100%',
      backgroundColor: theme.palette.background.paper,
      border: `1px solid ${theme.palette.divider}`,
      transition: 'transform 0.2s',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: theme.shadows[4]
      }
    }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography color="textSecondary" variant="h6" sx={{ fontSize: '1rem' }}>
            {title}
          </Typography>
          <Box sx={{ 
            backgroundColor: `${color}15`,
            p: 1,
            borderRadius: 1,
            display: 'flex',
            alignItems: 'center'
          }}>
            {icon}
          </Box>
        </Box>
        <Typography variant="h4" sx={{ mb: 1, fontWeight: 'bold' }}>
          {value}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {isPositive ? (
            <TrendingUpIcon color="success" fontSize="small" />
          ) : (
            <TrendingDownIcon color="error" fontSize="small" />
          )}
          <Typography
            variant="body2"
            color={isPositive ? 'success.main' : 'error.main'}
          >
            {Math.abs(change)}% from last period
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default function Dashboard() {
  const theme = useTheme();
  const [timeRange, setTimeRange] = useState('today');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [customStartTime, setCustomStartTime] = useState('00:00');
  const [customEndTime, setCustomEndTime] = useState('23:59');
  const [moodData, setMoodData] = useState([]);
  const [usageData, setUsageData] = useState([]);
  const [selectedEmotion, setSelectedEmotion] = useState('');
  const [emotionSceneData, setEmotionSceneData] = useState([]);
  const [timeBasedData, setTimeBasedData] = useState([]);
  const [hrvData, setHrvData] = useState(null);
  const [questionnaireData, setQuestionnaireData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingHrv, setLoadingHrv] = useState(true);
  const [loadingQuestionnaire, setLoadingQuestionnaire] = useState(true);
  const [error, setError] = useState(null);
  const [hrvError, setHrvError] = useState(null);
  const [questionnaireError, setQuestionnaireError] = useState(null);
  const [showAllData, setShowAllData] = useState(false);

  const getTimeRange = () => {
    const now = new Date();
    let startDate, endDate;

    if (showAllData) {
      return { startDate: null, endDate: null };
    }

    switch (timeRange) {
      case 'last-hour':
        startDate = subHours(now, 1);
        endDate = now;
        break;
      case 'last-3-hours':
        startDate = subHours(now, 3);
        endDate = now;
        break;
      case 'last-6-hours':
        startDate = subHours(now, 6);
        endDate = now;
        break;
      case 'last-12-hours':
        startDate = subHours(now, 12);
        endDate = now;
        break;
      case 'today':
        startDate = startOfDay(now);
        endDate = endOfDay(now);
        break;
      case 'yesterday':
        startDate = startOfDay(subDays(now, 1));
        endDate = endOfDay(subDays(now, 1));
        break;
      case 'last-24-hours':
        startDate = subDays(now, 1);
        endDate = now;
        break;
      case 'last-2-days':
        startDate = subDays(now, 2);
        endDate = now;
        break;
      case 'last-3-days':
        startDate = subDays(now, 3);
        endDate = now;
        break;
      case 'last-week':
        startDate = subDays(now, 7);
        endDate = now;
        break;
      case 'last-2-weeks':
        startDate = subDays(now, 14);
        endDate = now;
        break;
      case 'last-month':
        startDate = subDays(now, 30);
        endDate = now;
        break;
      case 'custom':
        if (customStartDate && customEndDate) {
          startDate = new Date(`${customStartDate}T${customStartTime}`);
          endDate = new Date(`${customEndDate}T${customEndTime}`);
        } else {
          startDate = startOfDay(now);
          endDate = endOfDay(now);
        }
        break;
      default:
        startDate = startOfDay(now);
        endDate = endOfDay(now);
    }

    return { startDate, endDate };
  };

  const processTimeBasedData = (data) => {
    if (!data || !Array.isArray(data)) return [];

    // Group data by emotion and timestamp
    const emotionGroups = data.reduce((acc, item) => {
      if (!acc[item.emotion]) {
        acc[item.emotion] = [];
      }
      acc[item.emotion].push({
        timestamp: new Date(item.timestamp),
        count: item.count,
        emotion: item.emotion,
        game_scene: item.game_scene
      });
      return acc;
    }, {});

    // Transform data for the chart
    const transformedData = [];
    Object.entries(emotionGroups).forEach(([emotion, events], emotionIndex) => {
      events.forEach(event => {
        const timeFormat = timeRange.includes('hour') ? 'HH:mm:ss' : 'MM/dd HH:mm';
        transformedData.push({
          timestamp: format(event.timestamp, timeFormat),
          rawTimestamp: event.timestamp,
          [emotion]: event.count,
          emotion,
          game_scene: event.game_scene,
          yOffset: emotionIndex * 2
        });
      });
    });

    return transformedData.sort((a, b) => {
      const timeA = new Date(a.rawTimestamp);
      const timeB = new Date(b.rawTimestamp);
      return timeA - timeB;
    });
  };

  const fetchAnalytics = async () => {
    try {
      setError(null);
      const { startDate, endDate } = getTimeRange();

      const response = await api.get('/api/analytics/events', {
        params: showAllData ? {} : {
          startDate: startDate?.toISOString(),
          endDate: endDate?.toISOString(),
        },
      });

      const { 
        emotion_distribution, 
        scene_distribution, 
        emotion_scene_mapping,
        time_based_emotion_data 
      } = response.data.overallStats;

      // Transform mood data for pie chart
      const moodPieData = Object.entries(emotion_distribution || {}).map(([mood, count]) => ({
        name: mood,
        value: count,
      }));

      // Transform game scene data for bar chart
      const gameSceneData = Object.entries(scene_distribution || {}).map(([scene, count]) => ({
        name: scene,
        visits: count,
      })).sort((a, b) => b.visits - a.visits);

      // Process time-based emotion data
      const processedTimeData = processTimeBasedData(time_based_emotion_data);

      setMoodData(moodPieData);
      setUsageData(gameSceneData);
      setTimeBasedData(processedTimeData);

      // Update emotion scene data if an emotion is selected
      if (selectedEmotion && emotion_scene_mapping) {
        const sceneData = Object.entries(emotion_scene_mapping[selectedEmotion] || {})
          .map(([scene, count]) => ({
            name: scene,
            visits: count,
          }))
          .sort((a, b) => b.visits - a.visits);
        setEmotionSceneData(sceneData);
      }

      setLoading(false);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      let errorMessage = 'Failed to fetch analytics data';
      
      if (error.code === 'ERR_NETWORK') {
        errorMessage = 'Network error: Please check your internet connection or try disabling ad blockers';
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }
      
      setError(errorMessage);
      setLoading(false);
    }
  };

  const fetchHrvData = async () => {
    try {
      setHrvError(null);
      setLoadingHrv(true);
      const { startDate, endDate } = getTimeRange();

      const response = await api.get('/api/analytics/hrv', {
        params: showAllData ? {} : {
          startDate: startDate?.toISOString(),
          endDate: endDate?.toISOString(),
        },
      });

      setHrvData(response.data);
      setLoadingHrv(false);
    } catch (error) {
      console.error('Error fetching HRV data:', error);
      let errorMessage = 'Failed to fetch heart rate data';
      
      if (error.code === 'ERR_NETWORK') {
        errorMessage = 'Network error: Please check your internet connection';
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }
      
      setHrvError(errorMessage);
      setLoadingHrv(false);
    }
  };

  const fetchQuestionnaireData = async () => {
    try {
      setQuestionnaireError(null);
      setLoadingQuestionnaire(true);
      const { startDate, endDate } = getTimeRange();

      const response = await api.get('/api/analytics/questionnaire-score', {
        params: showAllData ? {} : {
          startDate: startDate?.toISOString(),
          endDate: endDate?.toISOString(),
        },
      });

      setQuestionnaireData(response.data);
      setLoadingQuestionnaire(false);
    } catch (error) {
      console.error('Error fetching questionnaire data:', error);
      let errorMessage = 'Failed to fetch questionnaire score data';
      
      if (error.code === 'ERR_NETWORK') {
        errorMessage = 'Network error: Please check your internet connection';
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }
      
      setQuestionnaireError(errorMessage);
      setLoadingQuestionnaire(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
    fetchHrvData();
    fetchQuestionnaireData();
  }, [timeRange, selectedEmotion, showAllData, customStartDate, customEndDate, customStartTime, customEndTime]);

  // Custom tooltip component for the timeline
  const CustomTimelineTooltip = ({ active, payload, label }) => {
    const theme = useTheme();
    
    if (active && payload && payload.length) {
      return (
        <Paper sx={{ 
          p: 1, 
          backgroundColor: theme.palette.background.paper,
          border: `1px solid ${theme.palette.divider}`,
          boxShadow: theme.shadows[2]
        }}>
          <Typography variant="subtitle2" gutterBottom>
            Time: {label}
          </Typography>
          {payload.map((entry, index) => (
            entry.value > 0 && (
              <Box key={index} sx={{ color: entry.color }}>
                <Typography variant="body2">
                  {entry.name}: {entry.value}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                  Scene: {entry.payload.game_scene || 'N/A'}
                </Typography>
              </Box>
            )
          ))}
        </Paper>
      );
    }
    return null;
  };

  if (loading) {
    return <LoadingSpinner message="Loading dashboard data..." />;
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      {/* Controls Section */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          mb: 3, 
          border: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
          borderRadius: 2
        }}
      >
        <Stack spacing={2}>
          <Typography variant="h4" gutterBottom>
            Analytics Dashboard
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel>Time Range</InputLabel>
              <Select
                value={timeRange}
                label="Time Range"
                onChange={(e) => setTimeRange(e.target.value)}
                disabled={showAllData}
              >
                {Object.entries(TIME_RANGES).map(([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel>Select Emotion</InputLabel>
              <Select
                value={selectedEmotion}
                label="Select Emotion"
                onChange={(e) => setSelectedEmotion(e.target.value)}
              >
                <MenuItem value="">
                  <em>None</em>
                </MenuItem>
                {Object.keys(MOOD_COLORS).map((emotion) => (
                  <MenuItem key={emotion} value={emotion}>
                    {emotion}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControlLabel
              control={
                <Switch
                  checked={showAllData}
                  onChange={(e) => setShowAllData(e.target.checked)}
                />
              }
              label="Show All Data"
            />
          </Box>

          {/* Custom Date Range Controls */}
          {timeRange === 'custom' && !showAllData && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <TextField
                label="Start Date"
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="Start Time"
                type="time"
                value={customStartTime}
                onChange={(e) => setCustomStartTime(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="End Date"
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="End Time"
                type="time"
                value={customEndTime}
                onChange={(e) => setCustomEndTime(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Box>
          )}
        </Stack>
      </Paper>

     

      {/* AI Clinical Summary Section */}
      <Box sx={{ mb: 3 }}>
        <ClinicalSummary
          startDate={showAllData ? null : getTimeRange().startDate?.toISOString()}
          endDate={showAllData ? null : getTimeRange().endDate?.toISOString()}
          autoGenerate={true}
        />
      </Box>

      {/* Charts Section */}
      <Grid container spacing={3}>
        {/* Questionnaire Score Chart */}
        <Grid item xs={12}>
          {questionnaireError ? (
            <Alert severity="error" sx={{ mt: 2 }}>
              {questionnaireError}
            </Alert>
          ) : (
            <QuestionnaireScoreChart
              data={questionnaireData}
              loading={loadingQuestionnaire}
              title="Questionnaire Scores"
              subtitle="Score progression over time"
            />
          )}
        </Grid>

        {/* HRV Chart */}
        <Grid item xs={12}>
          {hrvError ? (
            <Alert severity="error" sx={{ mt: 2 }}>
              {hrvError}
            </Alert>
          ) : (
            <HrvChart 
              data={hrvData} 
              loading={loadingHrv} 
              title="Heart Rate Variability"
              subtitle="Heart rate measurements over time"
            />
          )}
        </Grid>

        <Grid item xs={12}>
          <ChartContainer 
            title="Emotion Timeline" 
            subtitle="Distribution of emotions over time"
            height={400}
            loading={loading}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={timeBasedData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                <XAxis 
                  dataKey="timestamp"
                  interval={Math.floor(timeBasedData.length / 10)}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                  tick={{ fill: theme.palette.text.secondary }}
                />
                <YAxis tick={{ fill: theme.palette.text.secondary }} />
                <Tooltip content={<CustomTimelineTooltip />} />
                <Legend />
                {Object.keys(MOOD_COLORS).map((emotion) => (
                  <Area
                    key={emotion}
                    type="monotone"
                    dataKey={emotion}
                    stackId="1"
                    fill={MOOD_COLORS[emotion]}
                    stroke={MOOD_COLORS[emotion]}
                    fillOpacity={0.6}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </Grid>

        {/* Mood Distribution Chart */}
        <Grid item xs={12} md={6}>
          <ChartContainer 
            title="Mood Distribution" 
            subtitle="Percentage of emotions"
            height={400}
            loading={loading}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={moodData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {moodData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={MOOD_COLORS[entry.name]}
                      stroke={theme.palette.background.paper}
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </Grid>

        {/* Game Scene Usage Statistics */}
        <Grid item xs={12} md={6}>
          <ChartContainer 
            title="Game Scene Usage" 
            subtitle="Total visits to each game scene"
            height={400}
            loading={loading}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={usageData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                <XAxis 
                  type="number"
                  tick={{ fill: theme.palette.text.secondary }}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={90}
                  tick={{ 
                    fill: theme.palette.text.secondary,
                    fontSize: 12 
                  }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: theme.palette.background.paper,
                    border: `1px solid ${theme.palette.divider}`
                  }}
                />
                <Bar
                  dataKey="visits"
                  fill={theme.palette.primary.main}
                  name="Total Visits"
                  barSize={20}
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </Grid>

        {/* Emotion Scene Distribution */}
        {/* <Grid item xs={12}>
          <ChartContainer 
            title="Game Scenes for Selected Emotion" 
            subtitle="Distribution of game scenes"
            height={400}
            loading={loading}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={emotionSceneData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                <XAxis 
                  type="number"
                  tick={{ fill: theme.palette.text.secondary }}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={90}
                  tick={{ 
                    fill: theme.palette.text.secondary,
                    fontSize: 12 
                  }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: theme.palette.background.paper,
                    border: `1px solid ${theme.palette.divider}`
                  }}
                />
                <Bar
                  dataKey="visits"
                  fill={MOOD_COLORS[selectedEmotion]}
                  name="Visits"
                  barSize={20}
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </Grid> */}
      </Grid>
    </Box>
  );
} 