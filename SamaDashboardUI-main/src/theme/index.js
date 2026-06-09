import { alpha } from '@mui/material/styles';
import { keyframes } from '@emotion/react';

const shimmer = keyframes`
  0% {
    background-position: -1000px 0;
  }
  100% {
    background-position: 1000px 0;
  }
`;

const float = keyframes`
  0% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
  100% {
    transform: translateY(0px);
  }
`;

const pulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(59, 130, 246, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
  }
`;

const generateShadow = (dark) => {
  const color = dark ? '0, 0, 0' : '100, 116, 139';
  return [
    'none',
    `0px 2px 4px rgba(${color}, 0.06), 0px 4px 6px -1px rgba(${color}, 0.1)`,
    `0px 4px 6px -2px rgba(${color}, 0.05), 0px 10px 15px -3px rgba(${color}, 0.1)`,
    `0px 10px 40px -10px rgba(${color}, ${dark ? 0.5 : 0.2})`,
    `0px 20px 60px -20px rgba(${color}, ${dark ? 0.6 : 0.3})`,
  ];
};

export const getThemeConfig = (darkMode) => ({
  palette: {
    mode: darkMode ? 'dark' : 'light',
    primary: {
      main: '#3b82f6',
      light: '#60a5fa',
      dark: '#2563eb',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#8b5cf6',
      light: '#a78bfa',
      dark: '#7c3aed',
      contrastText: '#ffffff',
    },
    background: {
      default: darkMode ? '#0B1121' : '#f1f5f9',
      paper: darkMode ? 'rgba(30, 41, 59, 0.8)' : 'rgba(255, 255, 255, 0.8)',
      subtle: darkMode ? 'rgba(30, 41, 59, 0.5)' : 'rgba(255, 255, 255, 0.5)',
    },
    text: {
      primary: darkMode ? '#f1f5f9' : '#1e293b',
      secondary: darkMode ? '#94a3b8' : '#64748b',
    },
    divider: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)',
    action: {
      hover: darkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
      selected: darkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
    },
  },
  shadows: generateShadow(darkMode),
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '*': {
          boxSizing: 'border-box',
          margin: 0,
          padding: 0,
        },
        html: {
          MozOsxFontSmoothing: 'grayscale',
          WebkitFontSmoothing: 'antialiased',
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100%',
          width: '100%',
        },
        body: {
          display: 'flex',
          flex: '1 1 auto',
          flexDirection: 'column',
          minHeight: '100%',
          width: '100%',
          backgroundColor: darkMode ? '#0B1121' : '#f1f5f9',
          backgroundImage: darkMode 
            ? `
              radial-gradient(at 100% 0%, rgb(59 130 246 / 0.15) 0px, transparent 50%),
              radial-gradient(at 0% 100%, rgb(139 92 246 / 0.15) 0px, transparent 50%),
              linear-gradient(to right bottom, rgba(59, 130, 246, 0.05), rgba(139, 92, 246, 0.05))
            `
            : `
              radial-gradient(at 100% 0%, rgb(59 130 246 / 0.1) 0px, transparent 50%),
              radial-gradient(at 0% 100%, rgb(139 92 246 / 0.1) 0px, transparent 50%),
              linear-gradient(to right bottom, rgba(59, 130, 246, 0.02), rgba(139, 92, 246, 0.02))
            `,
          transition: 'all 0.3s ease',
          '&::before': {
            content: '""',
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backdropFilter: 'blur(100px)',
            pointerEvents: 'none',
            zIndex: -1,
          },
        },
        '#root': {
          display: 'flex',
          flex: '1 1 auto',
          flexDirection: 'column',
          height: '100%',
          width: '100%',
        },
        '::-webkit-scrollbar': {
          width: '8px',
          height: '8px',
        },
        '::-webkit-scrollbar-track': {
          background: darkMode ? '#1e293b' : '#f1f5f9',
        },
        '::-webkit-scrollbar-thumb': {
          background: darkMode ? '#334155' : '#cbd5e1',
          borderRadius: '4px',
        },
        '::-webkit-scrollbar-thumb:hover': {
          background: darkMode ? '#475569' : '#94a3b8',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          position: 'relative',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          backdropFilter: 'blur(12px)',
          backgroundColor: darkMode ? 'rgba(30, 41, 59, 0.7)' : 'rgba(255, 255, 255, 0.7)',
          border: `1px solid ${darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)'}`,
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: `linear-gradient(90deg, transparent, ${darkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.2)'}, transparent)`,
            backgroundSize: '200% 100%',
            animation: `${shimmer} 3s infinite`,
            pointerEvents: 'none',
            zIndex: 1,
          },
          '&:hover': {
            transform: 'translateY(-8px) scale(1.02)',
            boxShadow: darkMode 
              ? '0 20px 40px -20px rgba(0, 0, 0, 0.7), 0 0 20px rgba(59, 130, 246, 0.2)'
              : '0 20px 40px -20px rgba(0, 0, 0, 0.2), 0 0 20px rgba(59, 130, 246, 0.1)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backdropFilter: 'blur(12px)',
          backgroundColor: darkMode ? 'rgba(30, 41, 59, 0.7)' : 'rgba(255, 255, 255, 0.7)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            boxShadow: darkMode 
              ? '0 8px 32px rgba(0, 0, 0, 0.3), 0 0 16px rgba(59, 130, 246, 0.1)'
              : '0 8px 32px rgba(0, 0, 0, 0.1), 0 0 16px rgba(59, 130, 246, 0.05)',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          padding: '10px 24px',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          backdropFilter: 'blur(12px)',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: -100,
            width: '100%',
            height: '100%',
            background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)',
            transition: 'all 0.5s ease',
          },
          '&:hover::before': {
            left: 100,
          },
        },
        contained: {
          background: `linear-gradient(135deg, ${darkMode ? '#3b82f6, #8b5cf6' : '#2563eb, #7c3aed'})`,
          boxShadow: 'none',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: `0 8px 16px ${alpha('#3b82f6', darkMode ? 0.4 : 0.2)}`,
            animation: `${pulse} 1.5s infinite`,
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            backgroundColor: darkMode ? 'rgba(30, 41, 59, 0.4)' : 'rgba(255, 255, 255, 0.4)',
            backdropFilter: 'blur(12px)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover': {
              backgroundColor: darkMode ? 'rgba(30, 41, 59, 0.6)' : 'rgba(255, 255, 255, 0.6)',
              transform: 'translateY(-2px)',
            },
            '&.Mui-focused': {
              backgroundColor: darkMode ? 'rgba(30, 41, 59, 0.8)' : 'rgba(255, 255, 255, 0.8)',
              transform: 'translateY(-2px)',
              boxShadow: `0 0 0 2px ${alpha(darkMode ? '#3b82f6' : '#2563eb', 0.2)}, 0 8px 16px ${alpha('#3b82f6', 0.1)}`,
            },
          },
        },
      },
    },
  },
}); 