import { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Card, 
  CardContent, 
  CardActions, 
  Button, 
  Grid,
  Divider,
  Paper,
  Stack,
  Fade,
  Zoom,
  LinearProgress,
  Avatar,
  Chip,
  Container,
  Tooltip,
  IconButton,
  useTheme
} from '@mui/material';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import SchoolIcon from '@mui/icons-material/School';
import MilitaryTechIcon from '@mui/icons-material/MilitaryTech';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import ShareIcon from '@mui/icons-material/Share';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

const charityOrganizations = [
  {
    id: 1,
    name: 'Akshaya Patra',
    description: 'Providing nutritious meals to school children across India',
    icon: <RestaurantIcon sx={{ fontSize: 40 }} />,
    color: '#FF6B6B',
    impact: '21 million meals served annually',
    bannerImage: 'https://images.unsplash.com/photo-1627765403579-5fecbca49cb8?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: 2,
    name: 'Help the Child',
    description: 'Supporting underprivileged children with education and healthcare',
    icon: <VolunteerActivismIcon sx={{ fontSize: 40 }} />,
    color: '#4ECDC4',
    impact: '50,000 children supported',
    bannerImage: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: 3,
    name: 'Veterans Fund',
    description: 'Supporting our brave veterans with rehabilitation and career assistance',
    icon: <MilitaryTechIcon sx={{ fontSize: 40 }} />,
    color: '#45B7D1',
    impact: '10,000 veterans assisted',
    bannerImage: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: 4,
    name: 'Educate the Needy',
    description: 'Providing quality education to underprivileged children worldwide',
    icon: <SchoolIcon sx={{ fontSize: 40 }} />,
    color: '#96CEB4',
    impact: '100,000 children educated',
    bannerImage: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=1000&auto=format&fit=crop'
  }
];

export default function JoyOfSharing() {
  const [selectedCharity, setSelectedCharity] = useState(null);
  const [timeSpent] = useState(150); // Hardcoded for demo
  const [reward] = useState(500); // Hardcoded for demo
  const [progress, setProgress] = useState(0);
  const theme = useTheme();

  useEffect(() => {
    const timer = setTimeout(() => {
      setProgress(75); // This represents 75% of goal reached
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleCharitySelect = (charity) => {
    setSelectedCharity(charity);
  };

  return (
    <Container maxWidth="xl">
      <Box sx={{ py: 4 }}>
        {/* Header with hero section */}
        <Paper
          elevation={0}
          sx={{
            position: 'relative',
            backgroundColor: 'transparent',
            color: 'white',
            mb: 6,
            backgroundSize: 'cover',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            backgroundImage: `linear-gradient(to right, ${theme.palette.primary.dark}DD, ${theme.palette.secondary.dark}DD)`,
            height: 200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 4,
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              right: 0,
              left: 0,
              backgroundColor: 'rgba(0,0,0,.3)',
            }}
          />
          <Zoom in={true} style={{ transitionDelay: '300ms' }}>
            <Box
              sx={{
                position: 'relative',
                textAlign: 'center',
                p: { xs: 3, md: 6 },
              }}
            >
              <Typography component="h1" variant="h3" color="inherit" gutterBottom fontWeight="bold">
                Joy of Sharing
              </Typography>
              <Typography variant="h6" color="inherit" paragraph>
                Your time translates to making a real difference in the world
              </Typography>
            </Box>
          </Zoom>
        </Paper>

        {/* Time Spent and Reward Stats */}
        <Grid container spacing={4} sx={{ mb: 6 }}>
          <Grid item xs={12} md={6}>
            <Fade in={true} style={{ transitionDelay: '500ms' }}>
              <Paper
                elevation={3}
                sx={{
                  p: 3,
                  height: '100%',
                  borderRadius: 3,
                  background: `linear-gradient(to right bottom, ${theme.palette.primary.light}, ${theme.palette.primary.main})`,
                  color: 'white',
                }}
              >
                <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'white', color: theme.palette.primary.main }}>
                    <AccessTimeIcon />
                  </Avatar>
                  <Typography variant="h5" fontWeight="bold">
                    Your Contribution
                  </Typography>
                </Stack>
                
                <Typography variant="h3" sx={{ mb: 1, fontWeight: 'bold' }}>
                  {timeSpent} hours
                </Typography>
                
                <Typography variant="body1" sx={{ mb: 3, opacity: 0.8 }}>
                  of your valuable time spent on our platform
                </Typography>
                
                <Box sx={{ width: '100%', mb: 1 }}>
                  <LinearProgress 
                    variant="determinate" 
                    value={progress} 
                    sx={{ 
                      height: 10, 
                      borderRadius: 5,
                      backgroundColor: 'rgba(255,255,255,0.3)',
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: 'white'
                      }
                    }} 
                  />
                </Box>
                <Typography variant="body2" sx={{ textAlign: 'right', opacity: 0.8 }}>
                  {progress}% towards next milestone
                </Typography>
              </Paper>
            </Fade>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Fade in={true} style={{ transitionDelay: '700ms' }}>
              <Paper
                elevation={3}
                sx={{
                  p: 3,
                  height: '100%',
                  borderRadius: 3,
                  background: `linear-gradient(to right bottom, ${theme.palette.secondary.light}, ${theme.palette.secondary.main})`,
                  color: 'white',
                }}
              >
                <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'white', color: theme.palette.secondary.main }}>
                    <CurrencyExchangeIcon />
                  </Avatar>
                  <Typography variant="h5" fontWeight="bold">
                    Your Impact
                  </Typography>
                </Stack>
                
                <Typography variant="h3" sx={{ mb: 1, fontWeight: 'bold' }}>
                  ${reward}
                </Typography>
                
                <Typography variant="body1" sx={{ mb: 3, opacity: 0.8 }}>
                  donation value available to share
                </Typography>
                
                <Button 
                  variant="contained" 
                  size="large" 
                  fullWidth
                  sx={{ 
                    mt: 1, 
                    backgroundColor: 'white', 
                    color: theme.palette.secondary.main,
                    fontWeight: 'bold',
                    ':hover': {
                      backgroundColor: 'rgba(255,255,255,0.9)',
                    }
                  }}
                >
                  View Your Impact History
                </Button>
              </Paper>
            </Fade>
          </Grid>
        </Grid>

        {/* Charity Selection Section */}
        <Typography variant="h4" gutterBottom sx={{ mb: 1, fontWeight: 'bold' }}>
          Choose a Charity to Support
        </Typography>
        
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Select an organization where you'd like to direct your donation
        </Typography>

        {/* Charity Cards */}
        <Grid container spacing={3} sx={{ mb: 6 }}>
          {charityOrganizations.map((charity, index) => (
            <Grid item xs={12} sm={6} md={3} key={charity.id}>
              <Zoom in={true} style={{ transitionDelay: `${(index + 1) * 200}ms` }}>
                <Card 
                  sx={{ 
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: 'pointer',
                    overflow: 'hidden',
                    borderRadius: 3,
                    boxShadow: selectedCharity?.id === charity.id 
                      ? `0 10px 25px ${charity.color}66` 
                      : '0 4px 12px rgba(0,0,0,0.05)',
                    border: selectedCharity?.id === charity.id ? `2px solid ${charity.color}` : 0,
                    transition: 'all 0.3s ease-in-out',
                    transform: selectedCharity?.id === charity.id ? 'scale(1.03)' : 'scale(1)',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: `0 12px 30px ${charity.color}33`
                    }
                  }}
                  onClick={() => handleCharitySelect(charity)}
                >
                  <Box
                    sx={{
                      height: 140,
                      position: 'relative',
                      backgroundImage: `url(${charity.bannerImage})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        background: `linear-gradient(to bottom, ${charity.color}88, ${charity.color}CC)`,
                      }
                    }}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        animation: 'fadeIn 0.5s ease-out forwards',
                        '@keyframes fadeIn': {
                          '0%': { opacity: 0, transform: 'scale(0.5)' },
                          '100%': { opacity: 1, transform: 'scale(1)' }
                        },
                        animationDelay: `${(index + 1) * 0.2}s`
                      }}
                    >
                      <Avatar
                        sx={{
                          width: 60,
                          height: 60,
                          backgroundColor: 'white',
                          color: charity.color,
                          boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                        }}
                      >
                        {charity.icon}
                      </Avatar>
                    </Box>
                  </Box>
                  
                  <CardContent sx={{ flexGrow: 1, p: 3 }}>
                    <Typography 
                      variant="h6" 
                      gutterBottom 
                      fontWeight="bold" 
                      sx={{ 
                        mb: 1, 
                        color: charity.color,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      {charity.name}
                      <Tooltip title="Learn more about this organization">
                        <IconButton size="small">
                          <InfoOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Typography>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {charity.description}
                    </Typography>
                    
                    <Chip 
                      label={charity.impact} 
                      size="small" 
                      sx={{ 
                        backgroundColor: `${charity.color}22`,
                        color: charity.color,
                        fontWeight: 500,
                        mb: 1
                      }}
                    />
                  </CardContent>
                  
                  <Divider />
                  
                  <CardActions sx={{ p: 2 }}>
                    <Button 
                      variant={selectedCharity?.id === charity.id ? "contained" : "outlined"}
                      color="primary"
                      fullWidth
                      sx={{ 
                        borderRadius: '50px',
                        backgroundColor: selectedCharity?.id === charity.id ? charity.color : 'transparent',
                        borderColor: charity.color,
                        color: selectedCharity?.id === charity.id ? 'white' : charity.color,
                        '&:hover': {
                          backgroundColor: selectedCharity?.id === charity.id ? charity.color : `${charity.color}22`,
                        }
                      }}
                      startIcon={selectedCharity?.id === charity.id ? <VolunteerActivismIcon /> : null}
                    >
                      {selectedCharity?.id === charity.id ? "Selected" : "Select"}
                    </Button>
                  </CardActions>
                </Card>
              </Zoom>
            </Grid>
          ))}
        </Grid>

        {/* Next Steps */}
        {selectedCharity && (
          <Fade in={true}>
            <Paper
              elevation={3}
              sx={{ 
                mt: 4, 
                p: 4, 
                textAlign: 'center',
                borderRadius: 3,
                background: `linear-gradient(135deg, ${selectedCharity.color}22, ${selectedCharity.color}33)`,
                border: `1px solid ${selectedCharity.color}44`
              }}
            >
              <Typography variant="h5" gutterBottom fontWeight="bold" sx={{ color: selectedCharity.color }}>
                Ready to support {selectedCharity.name}?
              </Typography>
              
              <Typography variant="body1" sx={{ mb: 3 }}>
                Your donation of ${reward} will make a significant impact through {selectedCharity.name}
              </Typography>
              
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
                <Button 
                  variant="contained" 
                  size="large"
                  sx={{ 
                    px: 4,
                    py: 1.5,
                    borderRadius: '50px',
                    backgroundColor: selectedCharity.color,
                    '&:hover': {
                      backgroundColor: selectedCharity.color,
                      filter: 'brightness(0.9)'
                    }
                  }}
                >
                  Confirm Donation
                </Button>
                
                <Button 
                  variant="outlined" 
                  size="large"
                  startIcon={<ShareIcon />}
                  sx={{ 
                    px: 4,
                    py: 1.5,
                    borderRadius: '50px',
                    borderColor: selectedCharity.color,
                    color: selectedCharity.color,
                    '&:hover': {
                      borderColor: selectedCharity.color,
                      backgroundColor: `${selectedCharity.color}11`
                    }
                  }}
                >
                  Share Your Impact
                </Button>
              </Stack>
            </Paper>
          </Fade>
        )}
      </Box>
    </Container>
  );
} 