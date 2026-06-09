import { Paper, Typography, Box, useTheme } from '@mui/material';

export default function CustomTooltip({ active, payload, label, valuePrefix = '', valueSuffix = '' }) {
  const theme = useTheme();
  
  if (active && payload && payload.length) {
    return (
      <Paper sx={{ 
        p: 1.5,
        backgroundColor: theme.palette.background.paper,
        border: `1px solid ${theme.palette.divider}`,
        boxShadow: theme.shadows[3]
      }}>
        <Typography variant="subtitle2" gutterBottom>
          {label}
        </Typography>
        {payload.map((entry, index) => (
          entry.value > 0 && (
            <Box key={index} sx={{ color: entry.color, py: 0.5 }}>
              <Typography variant="body2">
                {entry.name}: {valuePrefix}{entry.value}{valueSuffix}
              </Typography>
              {entry.payload.additionalInfo && (
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                  {entry.payload.additionalInfo}
                </Typography>
              )}
            </Box>
          )
        ))}
      </Paper>
    );
  }
  return null;
} 