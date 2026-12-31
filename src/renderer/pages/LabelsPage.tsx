import { useLocation } from 'react-router-dom';
import { Icon } from '@iconify/react';
import {
  Alert, Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel,
  MenuItem, Paper, Stack, TextField, Typography
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { activeSwitches, categoriesFor, matchesPayload } from '../../shared/payload';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { buildLabelsHtml, defaultCss } from '../services/labelGenerator';
import { buildCsv, buildListHtml, largeLabels, type PrintStyle } from '../services/printFormats';
import { icons } from '../icons/iconifyIcons';
import { setMessage, updateSettings } from '../features/addressesSlice';
import { getLopstaApi } from '../services/lopstaApi';

type Template = PrintStyle & { id: string; css?: string };

const builtins: Template[] = [
  { id: 'standard', name: 'Etiketten · 50 × 30 mm', kind: 'labels', path: '', css: defaultCss },
  { id: 'large', name: 'Etiketten · 90 × 34 mm', kind: 'labels', path: '', css: largeLabels },
  { id: 'list', name: 'Adressliste · A4', kind: 'list', path: '', css: '' }
];

const baseName = (path: string) => path.split(/[\\/]/).pop() || path;
const styleId = (style: PrintStyle) => style.kind + ':' + style.path;

function useTemplate(template: Template): { css?: string; error?: string } {
  const [loaded, setLoaded] = useState<{ path: string; css?: string; error?: string }>();
  const { path } = template;
  useEffect(() => {
    if (!path) return;
    let active = true;
    setLoaded(undefined);
    getLopstaApi().readFileText(path).then(result => {
      if (!active) return;
      if (result.ok && result.data.trim()) setLoaded({ path, css: result.data });
      else setLoaded({ path, error: 'CSS-Datei ist leer oder nicht lesbar.' });
    }).catch(() => {
      if (active) setLoaded({ path, error: 'CSS-Datei konnte nicht geladen werden.' });
    });
    return () => { active = false; };
  }, [path]);
  if (!path) return { css: template.css };
  return loaded?.path === path ? loaded : {};
}

export function LabelsPage() {
  const dispatch = useAppDispatch();
  const { addresses, settings } = useAppSelector(state => state.addresses);
  const [category, setCategory] = useState('');
  const { state } = useLocation();
  const [filters, setFilters] = useState<string[]>(() => activeSwitches(settings.payloadConfig)
    .map(field => field.value).filter(value => state?.filters?.includes(value)));
  const styles = settings.printStyles ?? [];
  const templates = [...builtins];
  if (settings.labelCssPath) templates.unshift({
    id: 'preferred', name: 'Vorgabe · ' + baseName(settings.labelCssPath), kind: 'labels', path: settings.labelCssPath
  });
  for (const style of styles) templates.push({ ...style, id: styleId(style) });

  const [id, setId] = useState(templates[0].id);
  const [adding, setAdding] = useState<PrintStyle>();
  const [busy, setBusy] = useState(false);
  const template = templates.find(t => t.id === id) ?? templates[0];
  const { css, error } = useTemplate(template);
  const selected = useMemo(() => addresses.map(item => item.record)
    .filter(record => matchesPayload(record.PAYLOAD, category, filters)), [addresses, category, filters]);
  const html = useMemo(() => {
    if (css === undefined || !selected.length) return '';
    return template.kind === 'list' ? buildListHtml(selected, settings.payloadConfig, css) : buildLabelsHtml(selected, css);
  }, [selected, settings.payloadConfig, template.kind, css]);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
    } catch {
      dispatch(setMessage('Aktion fehlgeschlagen. Bitte erneut versuchen.'));
    } finally {
      setBusy(false);
    }
  }

  async function choose() {
    const file = await getLopstaApi().chooseLabelCss();
    if (file.ok) setAdding({ path: file.data, name: baseName(file.data).replace(/\.css$/i, ''), kind: template.kind });
    else if (!file.canceled) dispatch(setMessage(file.error.message));
  }

  async function changeStyles(printStyles: PrintStyle[], next: string) {
    const result = await dispatch(updateSettings({ printStyles }));
    if (updateSettings.fulfilled.match(result)) {
      setId(next);
      setAdding(undefined);
    }
  }

  async function output(format: 'csv' | 'html' | 'print') {
    const api = getLopstaApi();
    const prefix = format === 'csv' ? 'adressen' : template.kind === 'list' ? 'adressliste' : 'etiketten';
    const defaultFileName = `lopsta-rouwkaart-${prefix}-${new Date().toISOString().slice(0, 10)}.${format}`;
    if (format === 'print') {
      const result = await api.printHtml(html);
      if (!result.canceled) dispatch(setMessage(result.ok ? 'Druckauftrag wurde gestartet.' : result.error.message));
      return;
    }
    const result = format === 'csv'
      ? await api.saveCsvFile({ csv: buildCsv(selected, settings.payloadConfig), defaultFileName })
      : await api.saveHtmlFile({ html, defaultFileName });
    if (!result.canceled) dispatch(setMessage(result.ok ? 'Gespeichert: ' + result.data.filePath : result.error.message));
  }

  const duplicate = adding && templates.some(t => t.id === styleId(adding) ||
    t.name.toLowerCase() === adding.name.trim().toLowerCase());

  return (
    <Box sx={{ height: '100%', display: 'grid', gridTemplateRows: 'auto minmax(0, 1fr)', gap: 2 }}>
      <Paper variant="outlined" sx={{ p: 2, maxHeight: '45vh', overflow: 'auto' }}>
        <Stack spacing={2}>
          <Stack direction="row" useFlexGap spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <Typography variant="h5" sx={{ mr: 1 }}>Drucken</Typography>
            <TextField select size="small" label="Druckvorlage" value={template.id} disabled={busy}
              sx={{ flex: 1, minWidth: 250 }} onChange={event => setId(event.target.value)}>
              {templates.map(t => <MenuItem key={t.id} value={t.id} title={t.path}>{t.name}</MenuItem>)}
            </TextField>
            <Button disabled={busy} startIcon={<Icon icon={icons.plus} />} onClick={() => run(choose)}>CSS hinzufügen</Button>
            {styles.some(t => styleId(t) === id) && (
              <Button disabled={busy} title="Nur aus der Auswahl entfernen. Die CSS-Datei bleibt erhalten."
                onClick={() => run(() => changeStyles(styles.filter(t => styleId(t) !== id), templates[0].id))}>
                Vorlage entfernen
              </Button>
            )}
          </Stack>
          <Stack direction="row" useFlexGap spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <TextField select size="small" label="Kategorie" value={category} sx={{ minWidth: 210 }}
              slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
              onChange={event => setCategory(event.target.value)}>
              <MenuItem value="">Alle Kategorien</MenuItem>
              {categoriesFor(settings.payloadConfig, addresses.map(a => a.record.PAYLOAD.KATEGORIE)).map(option => (
                <MenuItem key={option.value} value={String(option.value)}>{option.label}</MenuItem>
              ))}
            </TextField>
            {activeSwitches(settings.payloadConfig).map(({ value, label }) => (
              <FormControlLabel key={value} label={label} control={
                <Checkbox checked={filters.includes(value)}
                  onChange={(_, checked) => setFilters(prev => checked ? [...prev, value] : prev.filter(key => key !== value))} />
              } />
            ))}
          </Stack>
          <Stack direction="row" useFlexGap spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <Typography sx={{ mr: 'auto' }}>{selected.length} von {addresses.length} ausgewählt</Typography>
            <Button disabled={busy || !selected.length} variant="outlined" startIcon={<Icon icon={icons.download} />}
              onClick={() => run(() => output('csv'))}>CSV speichern</Button>
            <Button disabled={busy || !html} variant="outlined" startIcon={<Icon icon={icons.download} />}
              onClick={() => run(() => output('html'))}>HTML speichern</Button>
            <Button disabled={busy || !html} variant="contained" startIcon={<Icon icon={icons.print} />}
              onClick={() => run(() => output('print'))}>Drucken</Button>
          </Stack>
          {error && <Alert severity="warning" sx={{ overflowWrap: 'anywhere' }}>
            {error} Bitte eine andere Vorlage wählen. {template.path}
          </Alert>}
        </Stack>
      </Paper>
      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        {html ? <iframe title="Druckvorschau" sandbox="allow-scripts" srcDoc={html}
          style={{ width: '100%', height: '100%', border: 0, background: '#fff' }} />
          : <Typography sx={{ p: 3 }}>{!selected.length ? 'Keine passenden Adressen.' : error || 'Vorlage wird geladen …'}</Typography>}
      </Paper>
      <Dialog open={!!adding} onClose={() => !busy && setAdding(undefined)} fullWidth maxWidth="sm">
        <DialogTitle>CSS als Druckvorlage hinzufügen</DialogTitle>
        {adding && <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Name" value={adding.name} error={!!duplicate}
              helperText={duplicate ? 'Name oder Datei für diese Ausgabe bereits vorhanden.' : adding.path}
              onChange={e => setAdding({ ...adding, name: e.target.value })} />
            <TextField select label="Ausgabe" value={adding.kind}
              onChange={e => setAdding({ ...adding, kind: e.target.value === 'list' ? 'list' : 'labels' })}
              helperText={adding.kind === 'list' ? 'Ergänzt das Tabellenlayout der Adressliste.' : 'Verwendet die Etikettenklassen .blatt, .zeile, .etikett und .feld.'}>
              <MenuItem value="labels">Etiketten</MenuItem>
              <MenuItem value="list">Adressliste</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>}
        <DialogActions>
          <Button disabled={busy} onClick={() => setAdding(undefined)}>Abbrechen</Button>
          <Button variant="contained" disabled={busy || !adding?.name.trim() || !!duplicate}
            onClick={() => adding && run(() => changeStyles([...styles, { ...adding, name: adding.name.trim() }], styleId(adding)))}>
            Hinzufügen
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
