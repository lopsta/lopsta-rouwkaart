import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Snackbar, Stack, Typography } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { LopstaMenu } from './LopstaMenu';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { clearError, clearMessage } from '../features/addressesSlice';

export function AppShell() {
  const dispatch = useAppDispatch();
  const message = useAppSelector((state) => state.addresses.message);
  const currentError = useAppSelector((state) => state.addresses.currentError);
  const addressDirectory = useAppSelector((state) => state.addresses.settings.addressDirectory);
  const directorySetupError =
    currentError &&
    (!addressDirectory ||
      currentError.code === 'ADDRESS_DIRECTORY_NOT_FOUND' ||
      currentError.code === 'ADDRESS_DIRECTORY_READ_FAILED');
  const blockingError =
    currentError && !directorySetupError && (currentError.severity === 'critical' || currentError.severity === 'error');
  const closeCurrentError = () => {
    dispatch(clearError());
    dispatch(clearMessage());
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', bgcolor: 'background.default' }}>
      <LopstaMenu />
      <Box component="main" sx={{ flex: 1, minWidth: 0, height: '100%', overflow: 'hidden', p: 2 }}>
        <Outlet />
      </Box>
      <Snackbar open={Boolean(message) && !blockingError} autoHideDuration={3500} onClose={() => dispatch(clearMessage())}>
        <Alert severity={currentError?.severity === 'warning' ? 'warning' : 'info'} variant="filled" onClose={() => dispatch(clearMessage())}>
          {message}
        </Alert>
      </Snackbar>
      <Dialog open={Boolean(blockingError)} onClose={closeCurrentError} maxWidth="sm" fullWidth>
        <DialogTitle>Fehler</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <Alert severity={currentError?.severity === 'critical' ? 'error' : 'warning'}>
              {currentError?.message || 'Ein Fehler ist aufgetreten.'}
            </Alert>
            {(currentError?.code || currentError?.path || currentError?.details) && (
              <DialogContentText component="div">
                <Stack spacing={0.5}>
                  {currentError?.code && <Typography variant="body2">Fehlercode: {currentError.code}</Typography>}
                  {currentError?.path && <Typography variant="body2">Pfad: {currentError.path}</Typography>}
                  {currentError?.details && <Typography variant="body2">Detail: {currentError.details}</Typography>}
                </Stack>
              </DialogContentText>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={closeCurrentError}>
            Schliessen
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
