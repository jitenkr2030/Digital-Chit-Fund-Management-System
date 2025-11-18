import { createTheme } from '@mui/material/styles';

// Color system based on design specification
const colors = {
  primary: {
    50: '#E6EFFF',
    100: '#E6EFFF',
    500: '#0057FF',
    700: '#0043C9',
  },
  neutral: {
    0: '#FFFFFF',
    50: '#F9FAFB',
    100: '#F3F4F6',
    300: '#D1D5DB',
    600: '#4B5563',
    900: '#111827',
  },
  semantic: {
    success: {
      500: '#10B981',
    },
    warning: {
      500: '#F59E0B',
    },
    error: {
      500: '#EF4444',
    },
  },
};

// Typography scale based on design specification
const typography = {
  fontFamily: [
    'Inter',
    '-apple-system',
    'BlinkMacSystemFont',
    '"Segoe UI"',
    'Roboto',
    '"Helvetica Neue"',
    'Arial',
    'sans-serif',
  ].join(','),
  h1: {
    fontSize: '30px',
    fontWeight: 700,
    lineHeight: 1.2,
    fontFamily: 'Inter, sans-serif',
  },
  h2: {
    fontSize: '24px',
    fontWeight: 600,
    lineHeight: 1.3,
    fontFamily: 'Inter, sans-serif',
  },
  h3: {
    fontSize: '20px',
    fontWeight: 600,
    lineHeight: 1.4,
    fontFamily: 'Inter, sans-serif',
  },
  body1: {
    fontSize: '16px',
    fontWeight: 400,
    lineHeight: 1.5,
    fontFamily: 'Inter, sans-serif',
  },
  body2: {
    fontSize: '16px',
    fontWeight: 500,
    lineHeight: 1.5,
    fontFamily: 'Inter, sans-serif',
  },
  small: {
    fontSize: '14px',
    fontWeight: 400,
    lineHeight: 1.4,
    fontFamily: 'Inter, sans-serif',
  },
  caption: {
    fontSize: '12px',
    fontWeight: 500,
    lineHeight: 1.3,
    fontFamily: 'Inter, sans-serif',
  },
};

// Component overrides
const components = {
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: '12px',
        textTransform: 'none',
        fontSize: '16px',
        fontWeight: 500,
        padding: '12px 24px',
        minHeight: '48px',
        boxShadow: 'none',
        '&:hover': {
          boxShadow: 'none',
        },
      },
      containedPrimary: {
        backgroundColor: colors.primary[500],
        color: colors.neutral[0],
        '&:hover': {
          backgroundColor: colors.primary[700],
        },
        '&:active': {
          transform: 'scale(0.98)',
        },
      },
      containedSecondary: {
        backgroundColor: colors.neutral[100],
        color: colors.neutral[900],
        '&:hover': {
          backgroundColor: colors.neutral[300],
        },
      },
    },
  },
  MuiTextField: {
    styleOverrides: {
      root: {
        '& .MuiOutlinedInput-root': {
          borderRadius: '12px',
          minHeight: '52px',
          fontSize: '16px',
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: colors.neutral[300],
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: colors.primary[500],
            boxShadow: '0 0 0 3px rgba(0, 87, 255, 0.1)',
          },
        },
        '& .MuiInputLabel-root': {
          fontSize: '14px',
          fontWeight: 400,
          color: colors.neutral[600],
          '&.Mui-focused': {
            color: colors.primary[500],
          },
        },
        '& .MuiFormHelperText-root': {
          fontSize: '12px',
          fontWeight: 500,
          marginLeft: 0,
          marginRight: 0,
        },
      },
    },
  },
  MuiCard: {
    styleOverrides: {
      root: {
        borderRadius: '16px',
        border: `1px solid ${colors.neutral[300]}`,
        boxShadow: '0px 4px 12px rgba(0, 87, 255, 0.06)',
        '&:hover': {
          boxShadow: '0px 8px 24px rgba(0, 87, 255, 0.1)',
          transform: 'translateY(-1px)',
          transition: 'all 300ms ease-out',
        },
      },
    },
  },
  MuiChip: {
    styleOverrides: {
      root: {
        borderRadius: '24px',
        fontSize: '12px',
        fontWeight: 500,
        height: '32px',
      },
      colorSuccess: {
        backgroundColor: 'rgba(16, 185, 129, 0.15)',
        color: colors.semantic.success[500],
        '&:hover': {
          backgroundColor: 'rgba(16, 185, 129, 0.25)',
        },
      },
      colorWarning: {
        backgroundColor: 'rgba(245, 158, 11, 0.15)',
        color: colors.semantic.warning[500],
        '&:hover': {
          backgroundColor: 'rgba(245, 158, 11, 0.25)',
        },
      },
      colorError: {
        backgroundColor: 'rgba(239, 68, 68, 0.15)',
        color: colors.semantic.error[500],
        '&:hover': {
          backgroundColor: 'rgba(239, 68, 68, 0.25)',
        },
      },
    },
  },
  MuiAppBar: {
    styleOverrides: {
      root: {
        backgroundColor: colors.neutral[0],
        color: colors.neutral[900],
        boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.1)',
        borderBottom: `1px solid ${colors.neutral[100]}`,
      },
    },
  },
  MuiDrawer: {
    styleOverrides: {
      paper: {
        backgroundColor: colors.neutral[0],
        borderRight: `1px solid ${colors.neutral[100]}`,
      },
    },
  },
  MuiListItemButton: {
    styleOverrides: {
      root: {
        borderRadius: '12px',
        margin: '4px 16px',
        '&:hover': {
          backgroundColor: colors.primary[50],
          '& .MuiListItemIcon-root': {
            color: colors.primary[500],
          },
        },
        '&.Mui-selected': {
          backgroundColor: colors.primary[100],
          '& .MuiListItemIcon-root': {
            color: colors.primary[500],
          },
          '& .MuiListItemText-primary': {
            fontWeight: 600,
          },
        },
      },
    },
  },
  MuiPaper: {
    styleOverrides: {
      root: {
        backgroundColor: colors.neutral[0],
      },
      elevation1: {
        boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.1)',
      },
    },
  },
};

// Create theme
export const theme = createTheme({
  palette: {
    primary: {
      main: colors.primary[500],
      light: colors.primary[100],
      dark: colors.primary[700],
      contrastText: colors.neutral[0],
    },
    success: {
      main: colors.semantic.success[500],
    },
    warning: {
      main: colors.semantic.warning[500],
    },
    error: {
      main: colors.semantic.error[500],
    },
    background: {
      default: colors.neutral[50],
      paper: colors.neutral[0],
    },
    text: {
      primary: colors.neutral[900],
      secondary: colors.neutral[600],
    },
    divider: colors.neutral[300],
  },
  typography,
  components,
  spacing: 8, // 4px base grid
  shape: {
    borderRadius: 16,
  },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 768,
      lg: 1024,
      xl: 1280,
    },
  },
});

// Export color tokens for use in components
export { colors };