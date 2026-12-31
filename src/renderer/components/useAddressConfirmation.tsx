import { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

type Confirmation = {
  run: () => void;
  deletePath?: string;
};

export function useAddressConfirmation(dirty: boolean) {
  const [pending, setPending] = useState<Confirmation | null>(null);
  const cancel = () => setPending(null);

  function confirmLeave(run: () => void) {
    if (dirty) setPending({ run });
    else run();
  }

  const dialog = (
    <Dialog open={Boolean(pending)} onClose={cancel} aria-label="Aktion bestätigen">
      <DialogTitle>{pending?.deletePath ? 'Datei endgültig löschen?' : 'Ungespeicherte Änderungen verwerfen?'}</DialogTitle>
      {pending?.deletePath && (
        <DialogContent>
          <DialogContentText sx={{ overflowWrap: 'anywhere' }}>{pending.deletePath}</DialogContentText>
        </DialogContent>
      )}
      <DialogActions>
        <Button autoFocus onClick={cancel}>Abbrechen</Button>
        <Button color="error" onClick={() => {
          cancel();
          pending?.run();
        }}>
          {pending?.deletePath ? 'Löschen' : 'Verwerfen'}
        </Button>
      </DialogActions>
    </Dialog>
  );

  return { confirmLeave, confirmDelete: (deletePath: string, run: () => void) => setPending({ deletePath, run }), dialog };
}
