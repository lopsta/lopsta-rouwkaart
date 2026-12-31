import { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Paper, Stack, TextField, Typography } from '@mui/material';
import { defaults, validLabels, type PayloadConfig } from '../../shared/payload';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { setMessage, updateSettings } from '../features/addressesSlice';

export function PayloadSettings() {
  const dispatch = useAppDispatch();
  const { settings, addresses } = useAppSelector(state => state.addresses);
  const config = settings.payloadConfig ?? defaults;
  const [draft, setDraft] = useState<PayloadConfig | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!draft || !validLabels(draft)) return;
    const trim = <T extends { label: string },>(field: T) => ({ ...field, label: field.label.trim() });
    setSaving(true);
    const result = await dispatch(updateSettings({ payloadConfig: {
      categories: draft.categories.map(trim),
      switches: draft.switches.map(trim)
    } }));
    setSaving(false);
    if (updateSettings.fulfilled.match(result)) {
      setDraft(null);
      dispatch(setMessage('Kategorien und Schalter gespeichert.'));
    }
  }

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Typography variant="h6">Kategorien und Schalter</Typography>
      <Typography variant="body2" sx={{ mb: 2 }}>
        {config.categories.filter(f => !f.hidden).length} Kategorien · {config.switches.filter(f => !f.hidden).length} Schalter
      </Typography>
      <Button variant="outlined" onClick={() => setDraft(structuredClone(config))}>Auswahl bearbeiten</Button>
      <Dialog fullWidth maxWidth="md" open={Boolean(draft)} onClose={() => !saving && setDraft(null)}>
        <DialogTitle>Kategorien und Schalter</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ mb: 3 }}>
            Änderungen gelten für alle Ordner. Ausgeblendete Einträge behalten ihre gespeicherten Werte.
            Die erste Kategorie gilt für neue Adressen und bleibt aktiv.
          </Typography>
          {draft && <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
            {(['categories', 'switches'] as const).map(group => {
              const category = group === 'categories';
              const name = category ? 'Kategorie' : 'Schalter';
              function add() {
                if (!draft) return;
                const next = structuredClone(draft);
                if (category) {
                  const used = new Set(addresses.map(a => a.record.PAYLOAD.KATEGORIE));
                  let value = next.categories.reduce((max, f) => Math.max(max, f.value), 0) + 1;
                  while (used.has(value)) value++;
                  next.categories.push({ value, label: '' });
                } else {
                  next.switches.push({ value: 'FLAG_' + crypto.randomUUID(), label: '' });
                }
                setDraft(next);
              }
              return (
                <Stack key={group} spacing={2} sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="subtitle1">{category ? 'Kategorien' : 'Schalter'}</Typography>
                  {draft[group].map((field, index) => {
                    const change = (patch: { label?: string; hidden?: boolean }) => {
                      const next = structuredClone(draft);
                      Object.assign(next[group][index], patch);
                      setDraft(next);
                    };
                    const normalized = field.label.trim().toLocaleLowerCase('de');
                    const duplicate = draft[group].some((other, i) =>
                      i !== index && other.label.trim().toLocaleLowerCase('de') === normalized);
                    return (
                      <Stack key={field.value} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        <TextField fullWidth size="small" disabled={saving} value={field.label}
                          label={name + ' ' + (category ? field.value : index + 1)}
                          error={!normalized || duplicate}
                          helperText={!normalized ? 'Name fehlt' : duplicate ? 'Name bereits vergeben' : undefined}
                          onChange={event => change({ label: event.target.value })} />
                        {field.value !== 0 && (
                          <Button disabled={saving} onClick={() => change({ hidden: !field.hidden })}>
                            {field.hidden ? 'Einblenden' : 'Ausblenden'}
                          </Button>
                        )}
                      </Stack>
                    );
                  })}
                  <Button disabled={saving} variant="outlined" onClick={add}>{name} hinzufügen</Button>
                </Stack>
              );
            })}
          </Stack>}
        </DialogContent>
        <DialogActions>
          <Button disabled={saving} onClick={() => setDraft(null)}>Abbrechen</Button>
          <Button variant="contained" disabled={saving || !draft || !validLabels(draft)} onClick={save}>Speichern</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
