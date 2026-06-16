import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { chooseInitialDirectory, clearError } from '../features/addressesSlice';

export function FirstRunDialog() {
  const dispatch = useAppDispatch();
  const { currentError, settings } = useAppSelector((state) => state.addresses);
  const hasDirectory = Boolean(settings.addressDirectory);
  const invalidDirectory =
    hasDirectory &&
    Boolean(
      currentError &&
        (currentError.code === 'ADDRESS_DIRECTORY_NOT_FOUND' || currentError.code === 'ADDRESS_DIRECTORY_READ_FAILED')
    );
  const setupError = (!hasDirectory || invalidDirectory) && currentError ? currentError : null;
  const chooseDirectory = () => {
    dispatch(clearError());
    void dispatch(chooseInitialDirectory());
  };

  return (
    <Dialog open={!hasDirectory || invalidDirectory} maxWidth="sm" fullWidth>
      <DialogTitle>{invalidDirectory ? 'Adressordner nicht verfuegbar' : 'Adressordner festlegen'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          {setupError && (
            <Alert severity={setupError.severity === 'warning' ? 'warning' : 'error'}>
              {setupError.message || 'Der Adressordner konnte nicht festgelegt werden.'}
            </Alert>
          )}
          <Typography>
            {invalidDirectory
              ? 'Bitte waehlen Sie einen gueltigen Adressordner, damit Adressdatensaetze geladen und gespeichert werden koennen.'
              : 'Beim ersten Start muss ein Standard-Adressordner fuer die JSON-Adressdateien festgelegt werden.'}
          </Typography>
          {setupError?.code && (
            <Typography variant="body2" color="text.secondary">
              Fehlercode: {setupError.code}
            </Typography>
          )}
          {(invalidDirectory || setupError?.path) && (
            <Typography variant="body2" color="text.secondary">
              Bisheriger Ordner: {setupError?.path || settings.addressDirectory}
            </Typography>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button variant="contained" onClick={chooseDirectory}>
          Ordner waehlen
        </Button>
      </DialogActions>
    </Dialog>
  );
}
