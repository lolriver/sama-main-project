import { useState } from 'react';
import {
  Paper, Typography, Box, Switch, FormControlLabel, Divider, 
  Grid, TextField, Button, Alert, Chip, Select, MenuItem,
  InputLabel, FormControl
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SecurityIcon from '@mui/icons-material/Security';
import DataUsageIcon from '@mui/icons-material/DataUsage';
import PersonIcon from '@mui/icons-material/Person';

export default function Settings() {
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h4">Settings</Typography>
        <Button variant="contained" color="primary" onClick={handleSave}>
          Save All Changes
        </Button>
      </Box>

      {saveSuccess && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Settings saved successfully!
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Profile Section */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <PersonIcon sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6">Profile Settings</Typography>
            </Box>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField fullWidth label="Display Name" defaultValue="John Doe" />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Email" defaultValue="john@example.com" />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Time Zone</InputLabel>
                  <Select defaultValue="UTC" label="Time Zone">
                    <MenuItem value="UTC">UTC</MenuItem>
                    <MenuItem value="EST">EST</MenuItem>
                    <MenuItem value="PST">PST</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Notifications Section */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <NotificationsIcon sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6">Notifications</Typography>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <FormControlLabel
                control={<Switch defaultChecked />}
                label={
                  <Box>
                    <Typography>Email Notifications</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Receive email updates about your account activity
                    </Typography>
                  </Box>
                }
              />
              <FormControlLabel
                control={<Switch defaultChecked />}
                label={
                  <Box>
                    <Typography>Push Notifications</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Receive push notifications in real-time
                    </Typography>
                  </Box>
                }
              />
              <FormControlLabel
                control={<Switch />}
                label={
                  <Box>
                    <Typography>SMS Notifications</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Get important alerts via SMS
                    </Typography>
                  </Box>
                }
              />
            </Box>
          </Paper>
        </Grid>

        {/* Security Section */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <SecurityIcon sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6">Security</Typography>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <FormControlLabel
                control={<Switch defaultChecked />}
                label="Two-Factor Authentication"
              />
              <FormControlLabel
                control={<Switch defaultChecked />}
                label="Login Notifications"
              />
              <Button variant="outlined" color="primary" sx={{ mt: 2 }}>
                Change Password
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Data Display Section */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <DataUsageIcon sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6">Data Display</Typography>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <FormControlLabel
                control={<Switch defaultChecked />}
                label="Real-time Updates"
              />
              <FormControlLabel
                control={<Switch defaultChecked />}
                label="Dark Mode Charts"
              />
              <FormControl fullWidth sx={{ mt: 2 }}>
                <InputLabel>Default Chart Type</InputLabel>
                <Select defaultValue="bar" label="Default Chart Type">
                  <MenuItem value="bar">Bar Chart</MenuItem>
                  <MenuItem value="line">Line Chart</MenuItem>
                  <MenuItem value="pie">Pie Chart</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
} 