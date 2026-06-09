import { useState } from 'react';
import {
  Drawer, Box, Typography, IconButton, Badge, List, ListItem,
  ListItemText, ListItemIcon, Divider, Button, Avatar
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';

const DUMMY_NOTIFICATIONS = [
  {
    id: 1,
    type: 'success',
    title: 'New Device Connected',
    message: 'Meta Quest Pro (SN: MQP1234567) has been connected successfully.',
    time: '2 minutes ago',
  },
  {
    id: 2,
    type: 'warning',
    title: 'Battery Low',
    message: 'Device "Room 101 Sensor" battery is below 20%.',
    time: '15 minutes ago',
  },
  {
    id: 3,
    type: 'info',
    title: 'System Update',
    message: 'New firmware update v35.0.1 is available for your devices.',
    time: '1 hour ago',
  },
];

export default function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState(DUMMY_NOTIFICATIONS);
  const unreadCount = notifications.length;

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircleIcon color="success" />;
      case 'warning': return <WarningIcon color="warning" />;
      case 'info': return <InfoIcon color="info" />;
      default: return <InfoIcon />;
    }
  };

  const clearAll = () => {
    setNotifications([]);
  };

  return (
    <>
      <IconButton color="inherit" onClick={() => setOpen(true)}>
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>

      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        PaperProps={{
          sx: {
            width: 380,
            p: 2,
            backgroundImage: 'none',
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6">Notifications</Typography>
          <Box>
            <Button size="small" onClick={clearAll} sx={{ mr: 1 }}>
              Clear All
            </Button>
            <IconButton size="small" onClick={() => setOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>

        <List>
          {notifications.map((notification, index) => (
            <Box key={notification.id}>
              {index > 0 && <Divider sx={{ my: 1 }} />}
              <ListItem 
                sx={{ 
                  p: 1,
                  borderRadius: 2,
                  '&:hover': {
                    backgroundColor: 'action.hover',
                  }
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  {getIcon(notification.type)}
                </ListItemIcon>
                <ListItemText
                  primary={notification.title}
                  secondary={
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        {notification.message}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {notification.time}
                      </Typography>
                    </Box>
                  }
                />
              </ListItem>
            </Box>
          ))}
          {notifications.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography color="text.secondary">
                No notifications
              </Typography>
            </Box>
          )}
        </List>
      </Drawer>
    </>
  );
} 