import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#ba020e'
    },
    background: {
      default: '#d0d0d0',
      paper: '#f7f7f7'
    },
    grey: {
      100: '#f1f1f1',
      300: '#d0d0d0',
      700: '#555555'
    }
  },
  shape: {
    borderRadius: 6
  },
  typography: {
    fontFamily: '"Segoe UI", Arial, sans-serif',
    button: {
      textTransform: 'none'
    }
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 6
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 6
        }
      }
    }
  }
});
