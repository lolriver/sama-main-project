import { Paper, Typography, Box } from '@mui/material';
import LoadingSpinner from '../common/LoadingSpinner';

export default function ChartContainer({ 
  title, 
  subtitle, 
  children, 
  loading = false, 
  height = 400,
  action
}) {
  return (
    <Paper 
      sx={{ 
        p: 3, 
        height,
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: 'background.paper',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'flex-start',
        mb: 2
      }}>
        <Box>
          <Typography variant="h6" gutterBottom>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
        {action && (
          <Box>
            {action}
          </Box>
        )}
      </Box>
      <Box sx={{ flexGrow: 1, position: 'relative' }}>
        {loading ? <LoadingSpinner /> : children}
      </Box>
    </Paper>
  );
} 