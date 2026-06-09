import { Card, CardContent, Typography, Box, useTheme } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

export default function StatsCard({ 
  title, 
  value, 
  change, 
  icon, 
  color,
  subtitle,
  loading = false 
}) {
  const theme = useTheme();
  const isPositive = change >= 0;

  return (
    <Card sx={{ 
      height: '100%',
      backgroundColor: theme.palette.background.paper,
      border: `1px solid ${theme.palette.divider}`,
      transition: 'all 0.2s ease',
      position: 'relative',
      overflow: 'hidden',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: theme.shadows[4]
      },
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        right: 0,
        width: '100px',
        height: '100px',
        background: `radial-gradient(circle at top right, ${color}08, transparent 70%)`,
        borderRadius: '0 0 0 100%'
      }
    }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Box>
            <Typography color="textSecondary" variant="h6" sx={{ fontSize: '1rem' }}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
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
        
        {loading ? (
          <Box sx={{ height: 52, display: 'flex', alignItems: 'center' }}>
            <LoadingSpinner />
          </Box>
        ) : (
          <>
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
          </>
        )}
      </CardContent>
    </Card>
  );
} 