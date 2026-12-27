import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#7EFF00',
      light: '#A3FF47',
      dark: '#5CC400',
      contrastText: '#070907',
    },
    secondary: {
      main: '#E2E8DF',
      light: '#F4F7F2',
      dark: '#B5C0B1',
      contrastText: '#070907',
    },
    warning: {
      main: '#FACC15',
    },
    error: {
      main: '#FF4D4D',
    },
    background: {
      default: '#070907',
      paper: '#0E120D',
    },
    text: {
      primary: '#F4F7F2',
      secondary: '#8E9B89',
    },
    divider: '#1F261D',
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    h1: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, letterSpacing: '-0.03em' },
    h2: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, letterSpacing: '-0.025em' },
    h3: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, letterSpacing: '-0.02em' },
    h4: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, letterSpacing: '-0.015em' },
    h6: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, letterSpacing: '-0.01em' },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: '-0.005em' },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: '#0E120D',
          border: '1px solid #1F261D',
          boxShadow: 'none',
          transition: 'border-color 0.2s ease, background-color 0.2s ease',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          paddingInline: 18,
          boxShadow: 'none',
        },
        containedPrimary: {
          backgroundColor: '#7EFF00',
          color: '#070907',
          fontWeight: 700,
          '&:hover': {
            backgroundColor: '#9AFF33',
            boxShadow: '0 0 22px rgba(126, 255, 0, 0.28)',
          },
        },
        outlined: {
          borderColor: '#293326',
          color: '#F4F7F2',
          '&:hover': {
            borderColor: '#7EFF00',
            backgroundColor: 'rgba(126, 255, 0, 0.06)',
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: '1px solid #1A2118',
          paddingTop: 14,
          paddingBottom: 14,
        },
        head: {
          backgroundColor: '#0A0D09',
          color: '#768471',
          fontSize: 11,
          letterSpacing: '0.07em',
          fontWeight: 700,
          textTransform: 'uppercase',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 2,
          backgroundColor: '#7EFF00',
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          minHeight: 44,
          color: '#8E9B89',
          '&.Mui-selected': {
            color: '#7EFF00',
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: '#0A0D09',
          borderRadius: 8,
          '& fieldset': {
            borderColor: '#232C20',
          },
          '&:hover fieldset': {
            borderColor: '#3B4A36',
          },
          '&.Mui-focused fieldset': {
            borderColor: '#7EFF00',
          },
        },
      },
    },
    MuiRadio: {
      styleOverrides: {
        root: {
          color: '#4B5946',
          '&.Mui-checked': {
            color: '#7EFF00',
          },
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: '#1F261D',
        },
      },
    },
  },
});

export default theme;
