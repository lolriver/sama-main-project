import { useState } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, 
  LinearProgress, Chip, IconButton, Menu, MenuItem,
  Button, Tooltip
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import BatteryFullIcon from '@mui/icons-material/BatteryFull';
import WifiIcon from '@mui/icons-material/Wifi';
import BluetoothConnectedIcon from '@mui/icons-material/BluetoothConnected';
import AddIcon from '@mui/icons-material/Add';
import VrIcon from '@mui/icons-material/ViewInAr';
import { useTheme } from '@mui/material/styles';

const VR_DEVICES = [
  {
    id: 1,
    name: 'Meta Quest Pro',
    serialNumber: 'MQP1234567',
    status: 'connected',
    batteryLevel: 85,
    wifiStrength: 92,
    lastSync: '2 minutes ago',
    firmwareVersion: 'v35.0.0',
    controllersBattery: [90, 85],
    ipAddress: '192.168.1.100',
  },
  {
    id: 2,
    name: 'Meta Quest 2',
    serialNumber: 'MQ2987654',
    status: 'charging',
    batteryLevel: 45,
    wifiStrength: 78,
    lastSync: '15 minutes ago',
    firmwareVersion: 'v34.0.0',
    controllersBattery: [65, 70],
    ipAddress: '192.168.1.101',
  },
  {
    id: 3,
    name: 'Meta Quest Pro',
    serialNumber: 'MQP7654321',
    status: 'offline',
    batteryLevel: 20,
    wifiStrength: 0,
    lastSync: '2 hours ago',
    firmwareVersion: 'v35.0.0',
    controllersBattery: [30, 25],
    ipAddress: '192.168.1.102',
  },
];

export default function VrDevices() {
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const theme = useTheme();

  const handleMenuOpen = (event, device) => {
    setAnchorEl(event.currentTarget);
    setSelectedDevice(device);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedDevice(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected': return 'success';
      case 'charging': return 'warning';
      case 'offline': return 'error';
      default: return 'default';
    }
  };

  const getBatteryColor = (level) => {
    if (level > 60) return 'success';
    if (level > 20) return 'warning';
    return 'error';
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h4">XR Devices</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
        >
          Add New Device
        </Button>
      </Box>

      <Grid container spacing={3}>
        {VR_DEVICES.map((device) => (
          <Grid item xs={12} md={6} key={device.id}>
            <Card sx={{ 
              height: '100%',
              transition: 'all 0.2s ease',
              backgroundColor: theme.palette.background.paper,
              border: `1px solid ${theme.palette.divider}`,
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: theme.palette.mode === 'dark'
                  ? '0 8px 16px rgba(0, 0, 0, 0.4)'
                  : '0 8px 16px rgba(0, 0, 0, 0.1)',
              }
            }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <VrIcon color="primary" />
                    <Typography variant="h6">
                      {device.name}
                    </Typography>
                  </Box>
                  <IconButton 
                    size="small"
                    onClick={(e) => handleMenuOpen(e, device)}
                  >
                    <MoreVertIcon />
                  </IconButton>
                </Box>

                <Box sx={{ mb: 3 }}>
                  <Chip
                    label={device.status}
                    color={getStatusColor(device.status)}
                    size="small"
                    sx={{ mr: 1 }}
                  />
                  <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                    S/N: {device.serialNumber}
                  </Typography>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    Headset Battery
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <BatteryFullIcon color={getBatteryColor(device.batteryLevel)} />
                    <LinearProgress
                      variant="determinate"
                      value={device.batteryLevel}
                      color={getBatteryColor(device.batteryLevel)}
                      sx={{ flexGrow: 1 }}
                    />
                    <Typography variant="body2">
                      {device.batteryLevel}%
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    Controllers Battery
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    {device.controllersBattery.map((level, index) => (
                      <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
                        <Typography variant="caption" color="textSecondary">
                          {index === 0 ? 'L' : 'R'}
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={level}
                          color={getBatteryColor(level)}
                          sx={{ flexGrow: 1 }}
                        />
                        <Typography variant="caption">
                          {level}%
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Tooltip title="WiFi Connection">
                      <WifiIcon color={device.status !== 'offline' ? 'success' : 'error'} />
                    </Tooltip>
                    <Tooltip title="Bluetooth Connection">
                      <BluetoothConnectedIcon color={device.status !== 'offline' ? 'success' : 'error'} />
                    </Tooltip>
                  </Box>
                  <Typography variant="caption" color="textSecondary">
                    Last Sync: {device.lastSync}
                  </Typography>
                </Box>

                <Typography variant="caption" color="textSecondary" display="block" sx={{ mt: 1 }}>
                  Firmware: {device.firmwareVersion}
                </Typography>
                <Typography variant="caption" color="textSecondary" display="block">
                  IP: {device.ipAddress}
                </Typography>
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
        <MenuItem onClick={handleMenuClose}>Update Firmware</MenuItem>
        <MenuItem onClick={handleMenuClose}>View Details</MenuItem>
        <MenuItem onClick={handleMenuClose}>Reset Device</MenuItem>
        <MenuItem onClick={handleMenuClose} sx={{ color: 'error.main' }}>
          Unpair Device
        </MenuItem>
      </Menu>
    </Box>
  );
} 