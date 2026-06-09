import { useState } from 'react';
import {
  Paper, Typography, Box, Card, CardContent, Grid, Switch,
  FormControlLabel, Button, LinearProgress, Chip, IconButton,
  Menu, MenuItem, Tooltip
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AddIcon from '@mui/icons-material/Add';
import SignalCellularAltIcon from '@mui/icons-material/SignalCellularAlt';
import BatteryFullIcon from '@mui/icons-material/BatteryFull';
import WifiIcon from '@mui/icons-material/Wifi';

const SENSORS = [
  { 
    id: 1, 
    name: 'Temperature Sensor', 
    location: 'Room 101', 
    active: true,
    batteryLevel: 85,
    signalStrength: 92,
    lastReading: '24.5°C',
    status: 'online',
    type: 'temperature'
  },
  { 
    id: 2, 
    name: 'Humidity Sensor', 
    location: 'Room 102', 
    active: true,
    batteryLevel: 65,
    signalStrength: 78,
    lastReading: '45%',
    status: 'online',
    type: 'humidity'
  },
  { 
    id: 3, 
    name: 'Motion Sensor', 
    location: 'Hallway', 
    active: false,
    batteryLevel: 32,
    signalStrength: 45,
    lastReading: 'No motion',
    status: 'offline',
    type: 'motion'
  },
  { 
    id: 4, 
    name: 'Light Sensor', 
    location: 'Outside', 
    active: true,
    batteryLevel: 90,
    signalStrength: 88,
    lastReading: '1200 lux',
    status: 'online',
    type: 'light'
  },
];

export default function SensorConfig() {
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedSensor, setSelectedSensor] = useState(null);

  const handleMenuOpen = (event, sensor) => {
    setAnchorEl(event.currentTarget);
    setSelectedSensor(sensor);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedSensor(null);
  };

  const getStatusColor = (status) => {
    return status === 'online' ? 'success' : 'error';
  };

  const getBatteryColor = (level) => {
    if (level > 60) return 'success';
    if (level > 20) return 'warning';
    return 'error';
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h4">Sensor Configuration</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
        >
          Add New Sensor
        </Button>
      </Box>

      <Grid container spacing={3}>
        {SENSORS.map((sensor) => (
          <Grid item xs={12} sm={6} md={4} key={sensor.id}>
            <Card sx={{ 
              height: '100%',
              transition: 'transform 0.2s',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: 3
              }
            }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    {sensor.name}
                  </Typography>
                  <IconButton 
                    size="small"
                    onClick={(e) => handleMenuOpen(e, sensor)}
                  >
                    <MoreVertIcon />
                  </IconButton>
                </Box>

                <Typography color="textSecondary" gutterBottom>
                  Location: {sensor.location}
                </Typography>

                <Box sx={{ mt: 2, mb: 3 }}>
                  <Chip
                    label={sensor.status}
                    color={getStatusColor(sensor.status)}
                    size="small"
                    sx={{ mr: 1 }}
                  />
                  <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                    Last Reading: {sensor.lastReading}
                  </Typography>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    Battery Level
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <BatteryFullIcon color={getBatteryColor(sensor.batteryLevel)} />
                    <LinearProgress
                      variant="determinate"
                      value={sensor.batteryLevel}
                      color={getBatteryColor(sensor.batteryLevel)}
                      sx={{ flexGrow: 1 }}
                    />
                    <Typography variant="body2">
                      {sensor.batteryLevel}%
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Tooltip title="Signal Strength">
                      <SignalCellularAltIcon color={sensor.signalStrength > 70 ? 'success' : 'warning'} />
                    </Tooltip>
                    <Tooltip title="WiFi Connection">
                      <WifiIcon color={sensor.status === 'online' ? 'success' : 'error'} />
                    </Tooltip>
                  </Box>
                  <FormControlLabel
                    control={
                      <Switch 
                        size="small"
                        checked={sensor.active}
                      />
                    }
                    label="Active"
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleMenuClose}>Edit Sensor</MenuItem>
        <MenuItem onClick={handleMenuClose}>View History</MenuItem>
        <MenuItem onClick={handleMenuClose}>Calibrate</MenuItem>
        <MenuItem onClick={handleMenuClose} sx={{ color: 'error.main' }}>
          Remove Sensor
        </MenuItem>
      </Menu>
    </Box>
  );
} 