import { useLocation, useNavigate } from 'react-router-dom';
import { dashboardData } from '../../shared/dashboard';
import { activeSwitches, categoriesFor } from '../../shared/payload';
import { useAddressConfirmation } from '../components/useAddressConfirmation';
import { useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import {
  Alert,
  Box,
  Button,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  InputAdornment,
  InputLabel,
  List,
  ListItemButton,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import {
  createAddress,
  deleteSelected,
  refreshSource,
  saveDraft,
  selectAddressFile,
  selectFilteredAddresses,
  selectHasUnsavedChanges,
  setMessage,
  setSearch,
  updateDraftValue
} from '../features/addressesSlice';
import { AddressFile, addressToClipboardText, SALUTATION_OPTIONS, addressHints, validateAddress } from '../../shared/address';
import { icons } from '../icons/iconifyIcons';

function ToolButton({ label, icon, onClick, disabled = false }: { label: string; icon: typeof icons.save; onClick: () => void; disabled?: boolean }) {
  return (
    <Tooltip title={label}>
      <span>
        <IconButton aria-label={label} onClick={onClick} disabled={disabled} size="small">
          <Icon icon={icon} width={24} height={24} />
        </IconButton>
      </span>
    </Tooltip>
  );
}

async function writeClipboardText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
}

export function EditPage() {
  const dispatch = useAppDispatch();
  const { draft, selectedFilePath, search, errors, settings } = useAppSelector((state) => state.addresses);
  const list = useAppSelector(selectFilteredAddresses);
  const all = useAppSelector(state => state.addresses.addresses);
  const source = useAppSelector(state => state.addresses.source.sourcePath);
  const { state } = useLocation();
  const navigate = useNavigate();
  const groupId = state?.source === source ? state.group : undefined;
  const group = useMemo(() => groupId ? dashboardData(all, settings.payloadConfig).groups.get(groupId) : undefined,
    [all, settings.payloadConfig, groupId]);
  const addresses = useMemo(() => {
    if (!group) return list;
    const visible = new Set(list);
    return group.files.filter(file => visible.has(file));
  }, [group, list]);
  const dirty = useAppSelector(selectHasUnsavedChanges);
  const validationErrors = validateAddress(draft);
  const [invalidDraft, setInvalidDraft] = useState<string | null>(null);
  const draftKey = selectedFilePath || draft.ID;
  const freeRecipient = draft.NAME.ANREDE === 'ohne';
  const salutationValid = SALUTATION_OPTIONS.includes(draft.NAME.ANREDE as (typeof SALUTATION_OPTIONS)[number]);
  const hints = addressHints(draft);
  const showHints = settings.hintMode === 'always' || (settings.hintMode !== 'never' && hints.length > 0);

  const update = (path: string[], value: string | number | boolean) => dispatch(updateDraftValue({ path, value }));

  const { confirmLeave, confirmDelete, dialog } = useAddressConfirmation(dirty);
  const selectAddress = (address: AddressFile) => confirmLeave(() => dispatch(selectAddressFile(address)));

  const save = async () => {
    if (validationErrors.length > 0) {
      setInvalidDraft(draftKey);
      return;
    }
    setInvalidDraft(null);
    await dispatch(saveDraft());
  };

  const remove = () => {
    if (selectedFilePath) confirmDelete(selectedFilePath, () => dispatch(deleteSelected()));
  };

  const copyAddressToClipboard = async () => {
    const clipboardText = addressToClipboardText(draft);
    if (!clipboardText) {
      dispatch(setMessage('Keine Adressdaten zum Kopieren vorhanden.'));
      return;
    }

    try {
      await writeClipboardText(clipboardText);
      dispatch(setMessage('Adressdaten in die Zwischenablage kopiert.'));
    } catch {
      dispatch(setMessage('Adressdaten konnten nicht kopiert werden.'));
    }
  };

  return (
    <Box sx={{ height: '100%', display: 'grid', gridTemplateColumns: 'minmax(280px, 1fr) minmax(520px, 2fr)', gap: 2 }}>
      {dialog}
      <Paper variant="outlined" sx={{ minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <Stack direction="row" spacing={0.5} sx={{ p: 1, alignItems: 'center' }}>
          <ToolButton label="Refresh" icon={icons.refresh} onClick={() => confirmLeave(() => dispatch(refreshSource()))} />
          <ToolButton label="Neue Adresse" icon={icons.plus} onClick={() => confirmLeave(() => dispatch(createAddress()))} />
          <ToolButton label="Kopieren" icon={icons.copy} onClick={() => void copyAddressToClipboard()} disabled={!draft} />
          <Box sx={{ flex: 1 }} />
          {dirty && <Typography variant="caption">Ungespeichert</Typography>}
        </Stack>
        <Divider />
        {group && (
          <Alert severity="info" icon={false} closeText="Filter aufheben" onClose={() => navigate('/edit', { replace: true })}>
            {group.label} · {addresses.length}
          </Alert>
        )}
        <List sx={{ flex: 1, overflow: 'auto', py: 0 }}>
          {!addresses.length && <Typography sx={{ p: 2 }} color="text.secondary">Keine Treffer</Typography>}
          {addresses.map((item) => (
            <ListItemButton
              key={item.filePath}
              selected={item.filePath === selectedFilePath}
              onClick={() => selectAddress(item)}
            >
              <ListItemText
                primary={
                  <Typography noWrap>
                    {[item.record.NAME.NACHNAME, item.record.NAME.VORNAME || item.record.KONTAKT.FIRMA].filter(Boolean).join(', ')}
                  </Typography>
                }
                secondary={
                  <Typography noWrap variant="body2" color="text.secondary">
                    {`${item.record.KONTAKT.FIRMA || item.record.KONTAKT.ORT || ''} ${item.fileName}`}
                  </Typography>
                }
              />
            </ListItemButton>
          ))}
        </List>
        {errors.length > 0 && (
          <Alert severity="warning" sx={{ borderRadius: 0 }}>
            {errors.length} fehlerhafte Datei(en)
          </Alert>
        )}
        <Divider />
        <Stack direction="row" spacing={1} sx={{ p: 1 }}>
          <TextField
            value={search}
            onChange={(event) => dispatch(setSearch(event.target.value))}
            size="small"
            placeholder="Suchen"
            fullWidth
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <Icon icon={icons.search} aria-hidden />
                  </InputAdornment>
                )
              }
            }}
          />
        </Stack>
      </Paper>

      <Paper variant="outlined" sx={{ minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <Stack direction="row" spacing={0.5} sx={{ p: 1, alignItems: 'center' }}>
          <ToolButton label="Speichern" icon={icons.save} onClick={() => void save()} />
          <ToolButton label="Loeschen" icon={icons.delete} onClick={remove} disabled={!selectedFilePath} />
          <ToolButton label="Kopieren" icon={icons.copy} onClick={() => void copyAddressToClipboard()} />
          <Box sx={{ flex: 1 }} />
          <Typography variant="caption" color={validationErrors.length ? 'error' : dirty ? 'primary' : 'text.secondary'}>
            {validationErrors.length ? 'Nachname fehlt' : dirty ? 'Ungespeicherte Aenderungen' : 'Gespeichert'}
          </Typography>
        </Stack>
        <Divider />
        {invalidDraft === draftKey && validationErrors.length > 0 && (
          <Alert severity="error" onClose={() => setInvalidDraft(null)}>
            {validationErrors.join(' ')}
          </Alert>
        )}

        {showHints && (
          <Paper component="aside" aria-label="Adresshinweise" square variant="outlined"
            sx={{ px: 2, py: 1, bgcolor: 'action.hover', borderWidth: '0 0 1px' }}>
            <Typography variant="subtitle2">Adresshinweise</Typography>
            <Typography variant="body2" aria-live="polite">
              {hints.length ? hints.join(' · ') : 'Keine Hinweise.'}
            </Typography>
          </Paper>
        )}

        <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto', p: 2 }}>
          <Stack spacing={2} sx={{ minHeight: '100%' }}>
            <Typography variant="h6">Name</Typography>
            <Stack direction="row" spacing={2}>
              <FormControl fullWidth>
                <InputLabel>Anrede</InputLabel>
                <Select
                  label="Anrede"
                  value={draft.NAME.ANREDE}
                  onChange={(e) => update(['NAME', 'ANREDE'], e.target.value)}
                >
                  <MenuItem value=""><em>Noch offen</em></MenuItem>
                  {!salutationValid && draft.NAME.ANREDE && (
                    <MenuItem value={draft.NAME.ANREDE} disabled>{draft.NAME.ANREDE}</MenuItem>
                  )}
                  {SALUTATION_OPTIONS.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField label="Titel" value={draft.NAME.TITEL} onChange={(e) => update(['NAME', 'TITEL'], e.target.value)} fullWidth />
            </Stack>
            <Stack direction="row" spacing={2}>
              {(!freeRecipient || draft.NAME.VORNAME) && (
                <TextField label="Vorname" value={draft.NAME.VORNAME} onChange={(e) => update(['NAME', 'VORNAME'], e.target.value)} fullWidth />
              )}
              <TextField
                required fullWidth label="Nachname" value={draft.NAME.NACHNAME}
                onChange={(e) => update(['NAME', 'NACHNAME'], e.target.value)}
                helperText={freeRecipient ? 'Vollständige Empfängerangabe mit Anreden hier eintragen. Vorname und Titel können leer bleiben.' : undefined}
              />
            </Stack>

            <Typography variant="h6">Kontakt</Typography>
            <TextField label="Firma" value={draft.KONTAKT.FIRMA} onChange={(e) => update(['KONTAKT', 'FIRMA'], e.target.value)} fullWidth />
            <TextField label="Firma-Zusatz" value={draft.KONTAKT['FIRMA-ZUSATZ']} onChange={(e) => update(['KONTAKT', 'FIRMA-ZUSATZ'], e.target.value)} fullWidth />
            <Stack direction="row" spacing={2}>
              <TextField label="Straße" value={draft.KONTAKT.STRASSE} onChange={(e) => update(['KONTAKT', 'STRASSE'], e.target.value)} fullWidth />
              <TextField label="Hausnummer" value={draft.KONTAKT.HAUSNUMMER} onChange={(e) => update(['KONTAKT', 'HAUSNUMMER'], e.target.value)} sx={{ width: 150 }} />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField label="Postleitzahl" value={draft.KONTAKT.POSTLEITZAHL} onChange={(e) => update(['KONTAKT', 'POSTLEITZAHL'], e.target.value)} sx={{ width: 180 }} />
              <TextField label="Ort" value={draft.KONTAKT.ORT} onChange={(e) => update(['KONTAKT', 'ORT'], e.target.value)} fullWidth />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField label="Telefon" value={draft.KONTAKT.TELEFON} onChange={(e) => update(['KONTAKT', 'TELEFON'], e.target.value)} fullWidth />
              <TextField label="Mobile" value={draft.KONTAKT.MOBILE} onChange={(e) => update(['KONTAKT', 'MOBILE'], e.target.value)} fullWidth />
              <TextField label="E-Mail" value={draft.KONTAKT.EMAIL} onChange={(e) => update(['KONTAKT', 'EMAIL'], e.target.value)} fullWidth />
            </Stack>

            <Typography variant="h6">Kategorie und Markierungen</Typography>
            <Stack direction="row" useFlexGap spacing={2} sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
              <FormControl sx={{ minWidth: 260 }}>
                <InputLabel>Kategorie</InputLabel>
                <Select
                  label="Kategorie"
                  value={draft.PAYLOAD.KATEGORIE}
                  onChange={(e) => update(['PAYLOAD', 'KATEGORIE'], Number(e.target.value))}
                >
                  {categoriesFor(settings.payloadConfig, [draft.PAYLOAD.KATEGORIE]).map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {activeSwitches(settings.payloadConfig).map(({ value, label }) => (
                <FormControlLabel key={value} label={label} control={
                  <Switch checked={draft.PAYLOAD[value] === true}
                    onChange={(e) => update(['PAYLOAD', value], e.target.checked)} />
                } />
              ))}
            </Stack>

            <Typography variant="h6">Notiz</Typography>
            <TextField
              value={draft.NOTIZ}
              onChange={(e) => update(['NOTIZ'], e.target.value)}
              multiline
              minRows={6}
              sx={{ flex: 1 }}
              fullWidth
            />
          </Stack>
        </Box>
        <Box sx={{ p: 2, pt: 0 }}>
          <Button variant="contained" size="large" fullWidth onClick={() => void save()}>
            Speichern
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}
