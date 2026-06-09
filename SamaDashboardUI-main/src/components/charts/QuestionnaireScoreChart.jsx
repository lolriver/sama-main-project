import React, { useState, useEffect, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, BarChart, Bar
} from 'recharts';
import {
  Box, Paper, Typography, useTheme, 
  FormControl, InputLabel, Select, MenuItem,
  TextField, Stack, Grid
} from '@mui/material';
import ChartContainer from './ChartContainer';

/**
 * Questionnaire Score Chart component for displaying scores over time
 */
const QuestionnaireScoreChart = ({ 
  data, 
  loading, 
  title = "Questionnaire Scores",
  subtitle = "Score progression over time"
}) => {
  const theme = useTheme();
  const [dateRange, setDateRange] = useState('all');
  
  // Log received props for debugging
  console.log('QuestionnaireScoreChart props:', { data, loading, title, subtitle });
  
  // Process data to have only one entry per day (keeping the latest entry)
  const processedData = useMemo(() => {
    if (!data || !data.scores || data.scores.length === 0) return null;
    
    // Group by date and keep the latest entry based on timestamp
    const dataByDate = {};
    data.scores.forEach(entry => {
      const date = entry.date;
      if (!dataByDate[date] || new Date(entry.timestamp) > new Date(dataByDate[date].timestamp)) {
        dataByDate[date] = entry;
      }
    });
    
    // Convert to array and sort by date
    return Object.values(dataByDate).sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [data]);
  
  // Apply date filters
  const filteredData = useMemo(() => {
    if (!processedData) return null;
    
    let filtered = [...processedData];
    
    // Apply predefined date range filter
    if (dateRange !== 'all') {
      const today = new Date();
      let filterDate = new Date();
      
      switch (dateRange) {
        case 'week':
          filterDate.setDate(today.getDate() - 7);
          break;
        case 'month':
          filterDate.setMonth(today.getMonth() - 1);
          break;
        case 'quarter':
          filterDate.setMonth(today.getMonth() - 3);
          break;
        case 'year':
          filterDate.setFullYear(today.getFullYear() - 1);
          break;
        default:
          break;
      }
      
      filtered = filtered.filter(entry => new Date(entry.date) >= filterDate);
    }
    
    return filtered;
  }, [processedData, dateRange]);
  
  // Handle date range change
  const handleDateRangeChange = (event) => {
    const value = event.target.value;
    setDateRange(value);
  };
  
  // If no data or loading, show appropriate message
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
  
  if (!filteredData || filteredData.length === 0) {
    console.log('No data available or scores array is empty after filtering:', filteredData);
    return (
      <ChartContainer 
        title={title} 
        subtitle={subtitle}
        height={400}
      >
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
          <Typography variant="body1" color="text.secondary">
            No questionnaire score data available for the selected date range
          </Typography>
        </Box>
      </ChartContainer>
    );
  }
  
  // Log data structure before rendering chart
  console.log('Rendering chart with filtered data:', filteredData);
  
  // Updated custom tooltip to show all three metrics
  const ScoreTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <Paper sx={{ p: 1, border: `1px solid ${theme.palette.divider}` }}>
          <Typography variant="subtitle2">Date: {label}</Typography>
          {payload.map((entry, index) => (
            <Typography 
              key={index}
              variant="body2" 
              sx={{ color: entry.color }}
            >
              {entry.name}: {entry.value}
            </Typography>
          ))}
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
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} md={4}>
          <FormControl fullWidth size="small">
            <InputLabel id="date-range-label">Date Range</InputLabel>
            <Select
              labelId="date-range-label"
              value={dateRange}
              label="Date Range"
              onChange={handleDateRangeChange}
            >
              <MenuItem value="all">All Time</MenuItem>
              <MenuItem value="week">Last Week</MenuItem>
              <MenuItem value="month">Last Month</MenuItem>
              <MenuItem value="quarter">Last Quarter</MenuItem>
              <MenuItem value="year">Last Year</MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>
      
      <ResponsiveContainer width="100%" height="70%">
        <BarChart
          data={filteredData}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
          <XAxis 
            dataKey="date" 
            tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
            interval="preserveStartEnd"
          />
          <YAxis 
            domain={[0, 50]} 
            tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
            label={{ value: 'Score', angle: -90, position: 'insideLeft', fill: theme.palette.text.secondary }}
          />
          <Tooltip content={<ScoreTooltip />} />
          <Legend />
          <Bar 
            dataKey="stress" 
            name="Stress" 
            fill={theme.palette.error.main}
            barSize={20}
          />
          <Bar 
            dataKey="anxiety" 
            name="Anxiety" 
            fill={theme.palette.warning.main}
            barSize={20}
          />
          <Bar 
            dataKey="depression" 
            name="Depression" 
            fill={theme.palette.info.main}
            barSize={20}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
};

export default QuestionnaireScoreChart; 