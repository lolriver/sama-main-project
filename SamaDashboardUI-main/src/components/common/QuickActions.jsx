import { useState } from 'react';
import {
  SpeedDial, SpeedDialAction, SpeedDialIcon,
  Dialog, DialogTitle, DialogContent,
  DialogActions, Button, TextField, Box,
  Typography, Select, MenuItem, FormControl,
  InputLabel
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import DevicesIcon from '@mui/icons-material/Devices';
import SensorsIcon from '@mui/icons-material/Sensors';
import ApiIcon from '@mui/icons-material/Api';

const ACTIONS = [
  { icon: <DevicesIcon />, name: 'Add Device', dialog: 'device' },
  { icon: <SensorsIcon />, name: 'Add Sensor', dialog: 'sensor' },
  { icon: <ApiIcon />, name: 'Generate API Key', dialog: 'api' },
];

export default function QuickActions() {
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState(null);

  const handleActionClick = (dialogType) => {
    setDialog(dialogType);
    setOpen(false);
  };

  const handleCloseDialog = () => {
    setDialog(null);
  };

  const renderDialog = () => {
    switch (dialog) {
      case 'device':
        return (
          <Dialog open={!!dialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
            <DialogTitle>Add New Device</DialogTitle>
            <DialogContent>
              <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField label="Device Name" fullWidth />
                <TextField label="Serial Number" fullWidth />
                <TextField label="Location" fullWidth />
                <FormControl fullWidth>
                  <InputLabel>Device Type</InputLabel>
                  <Select label="Device Type" defaultValue="">
                    <MenuItem value="quest-pro">Meta Quest Pro</MenuItem>
                    <MenuItem value="quest-2">Meta Quest 2</MenuItem>
                    <MenuItem value="vive">HTC Vive</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>Cancel</Button>
              <Button variant="contained" onClick={handleCloseDialog}>Add Device</Button>
            </DialogActions>
          </Dialog>
        );

      case 'sensor':
        return (
          <Dialog open={!!dialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
            <DialogTitle>Add New Sensor</DialogTitle>
            <DialogContent>
              <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField label="Sensor Name" fullWidth />
                <TextField label="Sensor ID" fullWidth />
                <FormControl fullWidth>
                  <InputLabel>Sensor Type</InputLabel>
                  <Select label="Sensor Type" defaultValue="">
                    <MenuItem value="temperature">Temperature</MenuItem>
                    <MenuItem value="humidity">Humidity</MenuItem>
                    <MenuItem value="motion">Motion</MenuItem>
                    <MenuItem value="pressure">Pressure</MenuItem>
                  </Select>
                </FormControl>
                <TextField label="Location" fullWidth />
                <TextField 
                  label="Update Interval (seconds)" 
                  type="number" 
                  fullWidth
                  defaultValue={30}
                />
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>Cancel</Button>
              <Button variant="contained" onClick={handleCloseDialog}>Add Sensor</Button>
            </DialogActions>
          </Dialog>
        );

      case 'api':
        return (
          <Dialog open={!!dialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
            <DialogTitle>Generate New API Key</DialogTitle>
            <DialogContent>
              <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField label="Key Name" fullWidth />
                <FormControl fullWidth>
                  <InputLabel>Environment</InputLabel>
                  <Select label="Environment" defaultValue="development">
                    <MenuItem value="development">Development</MenuItem>
                    <MenuItem value="staging">Staging</MenuItem>
                    <MenuItem value="production">Production</MenuItem>
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>Access Level</InputLabel>
                  <Select label="Access Level" defaultValue="read">
                    <MenuItem value="read">Read Only</MenuItem>
                    <MenuItem value="write">Read & Write</MenuItem>
                    <MenuItem value="admin">Admin</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  label="Expiration (days)"
                  type="number"
                  fullWidth
                  defaultValue={30}
                  helperText="Leave empty for no expiration"
                />
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>Cancel</Button>
              <Button variant="contained" onClick={handleCloseDialog}>Generate Key</Button>
            </DialogActions>
          </Dialog>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <SpeedDial
        ariaLabel="Quick Actions"
        sx={{ 
          position: 'fixed', 
          bottom: 24, 
          right: 24,
          '& .MuiFab-primary': {
            width: 56,
            height: 56,
            '& .MuiSpeedDialIcon-icon': { fontSize: 24 },
          },
        }}
        icon={<SpeedDialIcon openIcon={<CloseIcon />} />}
        onClose={() => setOpen(false)}
        onOpen={() => setOpen(true)}
        open={open}
      >
        {ACTIONS.map((action) => (
          <SpeedDialAction
            key={action.name}
            icon={action.icon}
            tooltipTitle={action.name}
            onClick={() => handleActionClick(action.dialog)}
            sx={{
              width: 40,
              height: 40,
              '& .MuiSpeedDialAction-staticTooltipLabel': {
                fontSize: '0.875rem',
                padding: '4px 8px',
              },
            }}
          />
        ))}
      </SpeedDial>
      {renderDialog()}
    </>
  );
} 