import { Box, AppBar, Toolbar, Typography, IconButton, Tooltip, Avatar, Menu, MenuItem } from '@mui/material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import SettingsIcon from '@mui/icons-material/Settings';
import ApiIcon from '@mui/icons-material/Api';
import SensorsIcon from '@mui/icons-material/Sensors';
import VrIcon from '@mui/icons-material/ViewInAr';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import LogoutIcon from '@mui/icons-material/Logout';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import Logo from '../assets/Logo.png';
import { useThemeMode } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';
import NotificationCenter from './common/NotificationCenter';
import QuickActions from './common/QuickActions';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: <DashboardIcon /> },
  { path: '/joy-of-sharing', label: 'Joy of Sharing', icon: <VolunteerActivismIcon /> },
  { path: '/settings', label: 'Settings', icon: <SettingsIcon /> },
];

export default function Layout({ children }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { darkMode, toggleDarkMode } = useThemeMode();
  const { logout, user } = useAuth();

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <Box sx={{ 
      display: 'flex', 
      minHeight: '100vh',
      backgroundColor: 'background.default',
      gap: 2,
      p: 2
    }}>
      {/* Side Navigation */}
      <Box
        sx={{
          width: 280,
          position: 'fixed',
          height: 'calc(100vh - 32px)',
          backgroundColor: 'background.paper',
          borderRadius: 4,
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: darkMode 
            ? '0 4px 20px rgba(0, 0, 0, 0.4)'
            : '0 4px 20px rgba(0, 0, 0, 0.1)',
        }}
      >
        {/* Logo Section */}
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
          <img 
            src={Logo} 
            alt="Logo" 
            style={{ 
              height: '40px',
              filter: darkMode ? 'brightness(0) invert(1)' : 'none'
            }} 
          />
          <Typography variant="h6" fontWeight="bold">
            Analytics
          </Typography>
        </Box>

        {/* Navigation Items */}
        <Box sx={{ mt: 4, flex: 1 }}>
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Box
                key={item.path}
                component={Link}
                to={item.path}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  p: 2,
                  borderRadius: 2,
                  color: isActive ? 'primary.main' : 'text.secondary',
                  backgroundColor: isActive ? 'action.selected' : 'transparent',
                  textDecoration: 'none',
                  transition: 'all 0.2s ease-in-out',
                  position: 'relative',
                  overflow: 'hidden',
                  '&:hover': {
                    backgroundColor: 'action.hover',
                    transform: 'translateX(4px)',
                    '& .arrow': {
                      opacity: 1,
                      transform: 'translateX(0)',
                    }
                  },
                }}
              >
                {item.icon}
                <Typography 
                  sx={{ 
                    flex: 1,
                    fontWeight: isActive ? 600 : 400
                  }}
                >
                  {item.label}
                </Typography>
                <KeyboardArrowRightIcon 
                  className="arrow"
                  sx={{ 
                    opacity: isActive ? 1 : 0,
                    transform: 'translateX(-10px)',
                    transition: 'all 0.2s ease-in-out',
                    color: 'primary.main'
                  }} 
                />
              </Box>
            );
          })}
        </Box>

        {/* User Section */}
        <Box sx={{ 
          p: 2, 
          borderTop: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}>
          <Avatar 
            src={user?.photoURL}
            onClick={handleMenuOpen}
            sx={{ cursor: 'pointer' }}
          />
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle2">
              {user?.displayName || 'User'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {user?.email}
            </Typography>
          </Box>
          <NotificationCenter />
          <IconButton onClick={toggleDarkMode}>
            {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>
        </Box>
      </Box>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          ml: '300px',
          width: 'calc(100% - 300px)',
          minHeight: '100%',
          borderRadius: 4,
          backgroundColor: 'background.paper',
          p: 3,
          boxShadow: darkMode 
            ? '0 4px 20px rgba(0, 0, 0, 0.4)'
            : '0 4px 20px rgba(0, 0, 0, 0.1)',
        }}
      >
        <Toolbar />
        {children}
        <QuickActions />
      </Box>

      {/* User Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            mt: 1,
            minWidth: 200,
            borderRadius: 2,
          }
        }}
      >
        <MenuItem onClick={handleMenuClose}>Profile</MenuItem>
        <MenuItem onClick={handleMenuClose}>Account Settings</MenuItem>
        <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
          <LogoutIcon sx={{ mr: 1, fontSize: 20 }} />
          Logout
        </MenuItem>
      </Menu>
    </Box>
  );
} 