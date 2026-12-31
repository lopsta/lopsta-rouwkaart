import { PayloadSettings } from '../components/PayloadSettings';
import { Box, Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { chooseInitialDirectory, chooseLabelCss, generateLabelCss, updateSettings } from '../features/addressesSlice';

export function SettingsPage() {
  const dispatch = useAppDispatch();
  const settings = useAppSelector((state) => state.addresses.settings);

  return (
    <Stack spacing={2} sx={{ height: '100%', overflow: 'auto' }}>
      <Box>
        <Typography variant="h5">Einstellungen</Typography>
        <Typography variant="body2" color="text.secondary">
          Zentrale Einstellungen für Adressordner, Adresshinweise und Etiketten-CSS.
        </Typography>
      </Box>

      <PayloadSettings />

      <Paper variant="outlined" sx={{ p: 2 }}>
        <TextField
          select fullWidth label="Hinweispanel im Adressformular"
          value={settings.hintMode ?? 'auto'}
          onChange={({ target }) => {
            const mode = target.value;
            if (mode === 'always' || mode === 'auto' || mode === 'never') {
              void dispatch(updateSettings({ hintMode: mode }));
            }
          }}
          helperText="Nur der Nachname ist zum Speichern erforderlich."
        >
          <MenuItem value="always">Immer anzeigen</MenuItem>
          <MenuItem value="auto">Nur bei Hinweisen</MenuItem>
          <MenuItem value="never">Nie anzeigen</MenuItem>
        </TextField>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack spacing={2}>
          <Typography variant="h6">Adressordner</Typography>
          <TextField label="Standard-Adressordner" value={settings.addressDirectory} fullWidth slotProps={{ input: { readOnly: true } }} />
          <Button variant="contained" onClick={() => void dispatch(chooseInitialDirectory())} sx={{ alignSelf: 'flex-start' }}>
            Ordner festlegen
          </Button>
        </Stack>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack spacing={2}>
          <Typography variant="h6">Etiketten-CSS</Typography>
          <TextField label="CSS-Datei" value={settings.labelCssPath} fullWidth slotProps={{ input: { readOnly: true } }} />
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" onClick={() => void dispatch(chooseLabelCss())}>
              CSS laden
            </Button>
            <Button variant="contained" onClick={() => void dispatch(generateLabelCss())}>
              CSS-Template erzeugen
            </Button>
          </Stack>
        </Stack>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6">App</Typography>
        <Typography variant="body2">Name: lopsta-rouwkaart</Typography>
        <Typography variant="body2">Fenstergröße: 1000px x 800px</Typography>
        <Typography variant="body2">Primary-Farbe: #ba020e</Typography>
        <Typography variant="body2">Installer-Ziel: Windows mit Squirrel</Typography>
      </Paper>
    </Stack>
  );
}
