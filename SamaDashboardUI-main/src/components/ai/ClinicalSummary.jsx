import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Paper,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Chip,
  Divider,
  Card,
  CardContent,
  Grid,
  Collapse,
  IconButton,
  useTheme,
  Skeleton
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import RefreshIcon from '@mui/icons-material/Refresh';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import PsychologyIcon from '@mui/icons-material/Psychology';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import TimelineIcon from '@mui/icons-material/Timeline';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import api from '../../config/api';

/**
 * AI Clinical Summary Component
 * Displays AI-generated clinical narratives for psychologist dashboard
 */
const ClinicalSummary = ({ startDate, endDate, autoGenerate = true }) => {
  const theme = useTheme();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(true);
  const [quickInsights, setQuickInsights] = useState(null);

  // Fetch quick insights (no external API needed)
  const fetchQuickInsights = useCallback(async (signal) => {
    try {
      console.log('[ClinicalSummary] Fetching quick insights...');
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get('/api/ai/quick-insights', { params, signal });
      console.log('[ClinicalSummary] Quick insights received:', response.data);
      setQuickInsights(response.data);
    } catch (err) {
      if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') {
        console.log('[ClinicalSummary] Quick insights request cancelled');
        return;
      }
      console.error('[ClinicalSummary] Error fetching quick insights:', err);
    }
  }, [startDate, endDate]);

  // Fetch full AI clinical summary
  const fetchSummary = useCallback(async (signal) => {
    try {
      console.log('[ClinicalSummary] Fetching AI summary...');
      setLoading(true);
      setError(null);

      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      // AI summary generation can take 30+ seconds, override default timeout
      const response = await api.get('/api/ai/session-summary', { params, signal, timeout: 60000 });
      console.log('[ClinicalSummary] AI summary received:', response.data);
      setSummary(response.data);
    } catch (err) {
      if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') {
        console.log('[ClinicalSummary] AI summary request cancelled');
        return;
      }
      console.error('[ClinicalSummary] Error fetching AI summary:', err);
      setError(err.response?.data?.message || err.response?.data?.error || 'Failed to generate summary');
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  // Auto-generate on mount or when date range changes
  useEffect(() => {
    const abortController = new AbortController();

    console.log('[ClinicalSummary] useEffect triggered, autoGenerate:', autoGenerate);

    fetchQuickInsights(abortController.signal);
    if (autoGenerate) {
      fetchSummary(abortController.signal);
    }

    return () => {
      console.log('[ClinicalSummary] Cleanup - aborting pending requests');
      abortController.abort();
    };
  }, [startDate, endDate, autoGenerate]); // Remove fetchQuickInsights, fetchSummary from deps

  // Parse the AI summary into sections
  const parseSummary = (text) => {
    if (!text) return [];

    const sections = [];
    const lines = text.split('\n');
    let currentSection = null;

    lines.forEach(line => {
      const trimmedLine = line.trim();

      // Check for section headers (markdown style or numbered)
      if (trimmedLine.match(/^#{1,3}\s+/) || trimmedLine.match(/^\d+\.\s+\*\*.*\*\*/) || trimmedLine.match(/^\*\*.*\*\*$/)) {
        if (currentSection) {
          sections.push(currentSection);
        }
        currentSection = {
          title: trimmedLine.replace(/^#{1,3}\s+/, '').replace(/^\d+\.\s+/, '').replace(/\*\*/g, ''),
          content: []
        };
      } else if (currentSection && trimmedLine) {
        currentSection.content.push(trimmedLine);
      } else if (!currentSection && trimmedLine) {
        // Content before first section
        if (!sections.find(s => s.title === 'Overview')) {
          currentSection = { title: 'Overview', content: [trimmedLine] };
        }
      }
    });

    if (currentSection) {
      sections.push(currentSection);
    }

    return sections;
  };

  // Get icon for section
  const getSectionIcon = (title) => {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('overview') || lowerTitle.includes('session')) {
      return <PsychologyIcon />;
    }
    if (lowerTitle.includes('physiological') || lowerTitle.includes('hrv') || lowerTitle.includes('heart')) {
      return <MonitorHeartIcon />;
    }
    if (lowerTitle.includes('scene') || lowerTitle.includes('environment')) {
      return <TimelineIcon />;
    }
    if (lowerTitle.includes('recommend') || lowerTitle.includes('suggestion')) {
      return <TipsAndUpdatesIcon />;
    }
    if (lowerTitle.includes('concern') || lowerTitle.includes('warning') || lowerTitle.includes('notable')) {
      return <WarningAmberIcon />;
    }
    return <CheckCircleIcon />;
  };

  // Get insight icon
  const getInsightIcon = (type) => {
    switch (type) {
      case 'positive':
        return <CheckCircleIcon sx={{ color: theme.palette.success.main }} />;
      case 'warning':
        return <WarningAmberIcon sx={{ color: theme.palette.warning.main }} />;
      case 'recommendation':
        return <TipsAndUpdatesIcon sx={{ color: theme.palette.info.main }} />;
      default:
        return <PsychologyIcon sx={{ color: theme.palette.primary.main }} />;
    }
  };

  const sections = summary ? parseSummary(summary.summary) : [];

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${theme.palette.mode === 'dark' ? 'rgba(99, 102, 241, 0.05)' : 'rgba(99, 102, 241, 0.02)'} 100%)`
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AutoAwesomeIcon sx={{ color: theme.palette.primary.main }} />
          <Typography variant="h6" fontWeight="bold">
            AI Clinical Summary
          </Typography>
          <Chip
            label="Gemini"
            size="small"
            sx={{
              ml: 1,
              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(66, 133, 244, 0.2)' : 'rgba(66, 133, 244, 0.1)',
              color: '#4285F4',
              fontWeight: 500
            }}
          />
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton onClick={() => setExpanded(!expanded)} size="small">
            {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
          <Button
            variant="outlined"
            size="small"
            startIcon={loading ? <CircularProgress size={16} /> : <RefreshIcon />}
            onClick={() => fetchSummary()}
            disabled={loading}
          >
            {loading ? 'Generating...' : 'Regenerate'}
          </Button>
        </Box>
      </Box>

      <Collapse in={expanded}>
        {/* Quick Insights Section */}
        {quickInsights && quickInsights.insights && quickInsights.insights.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Quick Insights
            </Typography>
            <Grid container spacing={2}>
              {quickInsights.insights.map((insight, index) => (
                <Grid item xs={12} md={4} key={index}>
                  <Card
                    variant="outlined"
                    sx={{
                      height: '100%',
                      borderColor: insight.type === 'warning'
                        ? theme.palette.warning.main
                        : insight.type === 'positive'
                          ? theme.palette.success.main
                          : theme.palette.divider,
                      backgroundColor: insight.type === 'warning'
                        ? theme.palette.mode === 'dark' ? 'rgba(237, 108, 2, 0.08)' : 'rgba(237, 108, 2, 0.04)'
                        : insight.type === 'positive'
                          ? theme.palette.mode === 'dark' ? 'rgba(46, 125, 50, 0.08)' : 'rgba(46, 125, 50, 0.04)'
                          : 'transparent'
                    }}
                  >
                    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                        {getInsightIcon(insight.type)}
                        <Box>
                          <Typography variant="subtitle2" fontWeight="bold">
                            {insight.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {insight.description}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        <Divider sx={{ my: 2 }} />

        {/* Error State */}
        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            action={
              <Button color="inherit" size="small" onClick={() => fetchSummary()}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {/* Loading State */}
        {loading && !summary && (
          <Box sx={{ py: 4 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, mb: 4 }}>
              <CircularProgress size={40} />
              <Typography color="text.secondary">
                Analyzing session data with AI...
              </Typography>
            </Box>
            <Grid container spacing={2}>
              {[1, 2, 3].map((i) => (
                <Grid item xs={12} key={i}>
                  <Skeleton variant="rounded" height={100} />
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* Summary Content */}
        {summary && !loading && (
          <Box>
            {/* Metadata */}
            <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
              <Chip
                size="small"
                label={`${summary.metadata?.dataPoints?.hrvReadings || 0} HRV readings`}
                variant="outlined"
              />
              <Chip
                size="small"
                label={`${summary.metadata?.dataPoints?.emotionEvents || 0} emotion events`}
                variant="outlined"
              />
              <Chip
                size="small"
                label={`Generated: ${new Date(summary.metadata?.generatedAt).toLocaleString()}`}
                variant="outlined"
              />
            </Box>

            {/* Parsed Sections */}
            <Grid container spacing={2}>
              {sections.map((section, index) => (
                <Grid item xs={12} key={index}>
                  <Card variant="outlined" sx={{ backgroundColor: 'transparent' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        {getSectionIcon(section.title)}
                        <Typography variant="subtitle1" fontWeight="bold">
                          {section.title}
                        </Typography>
                      </Box>
                      <Box sx={{ pl: 4 }}>
                        {section.content.map((line, lineIndex) => (
                          <Typography
                            key={lineIndex}
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              mb: 0.5,
                              '& strong': { color: 'text.primary' },
                              lineHeight: 1.7
                            }}
                            dangerouslySetInnerHTML={{
                              __html: line
                                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                .replace(/`(.*?)`/g, '<code style="background: rgba(0,0,0,0.1); padding: 2px 6px; border-radius: 4px;">$1</code>')
                            }}
                          />
                        ))}
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Raw Stats */}
            {summary.rawStats && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Session Statistics
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <Chip
                    icon={<MonitorHeartIcon />}
                    label={`Avg HR: ${summary.rawStats.avgHeartRate} BPM`}
                    variant="outlined"
                    color="primary"
                  />
                  <Chip
                    label={`Min: ${summary.rawStats.minHeartRate} BPM`}
                    variant="outlined"
                    size="small"
                  />
                  <Chip
                    label={`Max: ${summary.rawStats.maxHeartRate} BPM`}
                    variant="outlined"
                    size="small"
                  />
                  {summary.rawStats.significantSpikes > 0 && (
                    <Chip
                      icon={<WarningAmberIcon />}
                      label={`${summary.rawStats.significantSpikes} significant HR changes`}
                      variant="outlined"
                      color="warning"
                      size="small"
                    />
                  )}
                </Box>
              </Box>
            )}
          </Box>
        )}

        {/* No Data State */}
        {!loading && !error && !summary && (
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <PsychologyIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
            <Typography color="text.secondary" gutterBottom>
              No clinical summary generated yet
            </Typography>
            <Button
              variant="contained"
              startIcon={<AutoAwesomeIcon />}
              onClick={() => fetchSummary()}
              sx={{ mt: 2 }}
            >
              Generate AI Summary
            </Button>
          </Box>
        )}
      </Collapse>
    </Paper>
  );
};

ClinicalSummary.propTypes = {
  startDate: PropTypes.string,
  endDate: PropTypes.string,
  autoGenerate: PropTypes.bool
};

export default ClinicalSummary;
