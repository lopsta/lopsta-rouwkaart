import { useLocation } from 'react-router-dom';
import { activeSwitches, categoriesFor, matchesPayload } from '../../shared/payload';
import { Icon } from '@iconify/react';
import {
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Typography
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { buildLabelsHtml, loadLabelCss } from '../services/labelGenerator';
import { icons } from '../icons/iconifyIcons';
import { setMessage } from '../features/addressesSlice';
import { getLopstaApi } from '../services/lopstaApi';

export function LabelsPage() {
  const dispatch = useAppDispatch();
  const { addresses, settings } = useAppSelector((state) => state.addresses);
  const [category, setCategory] = useState('');
  const { state } = useLocation();
  const [filters, setFilters] = useState<string[]>(() => activeSwitches(settings.payloadConfig)
    .map(field => field.value).filter(value => state?.filters?.includes(value)));
  const [css, setCss] = useState<string>();

  const selectedRecords = useMemo(() => {
    return addresses
      .map((item) => item.record)
      .filter(record => matchesPayload(record.PAYLOAD, category, filters));
  }, [addresses, category, filters]);

  useEffect(() => {
    let active = true;
    setCss(undefined);
    void loadLabelCss(settings.labelCssPath).then((css) => {
      if (active) setCss(css);
    });
    return () => {
      active = false;
    };
  }, [settings.labelCssPath]);

  const html = useMemo(() => css === undefined ? '' : buildLabelsHtml(selectedRecords, css), [selectedRecords, css]);

  const defaultExportName = `lopsta-rouwkaart-etiketten-${new Date().toISOString().slice(0, 10)}.html`;

  const saveHtml = async () => {
    const result = await getLopstaApi().saveHtmlFile({ html, defaultFileName: defaultExportName });
    if (result.canceled) return;
    if (result.ok) {
      dispatch(setMessage(`Etiketten-HTML gespeichert: ${result.data.filePath}`));
      return;
    }
    dispatch(setMessage(result.error.message || 'Etiketten-HTML konnte nicht gespeichert werden.'));
  };

  const printHtml = async () => {
    const result = await getLopstaApi().printHtml(html);
    if (result.canceled) {
      dispatch(setMessage(result.error.message || 'Druckdialog wurde abgebrochen.'));
      return;
    }
    dispatch(setMessage(result.ok ? 'Druckauftrag wurde gestartet.' : result.error.message || 'Drucken fehlgeschlagen.'));
  };

  return (
    <Box sx={{ height: '100%', display: 'grid', gridTemplateRows: 'auto 1fr', gap: 2 }}>
      <Paper variant="outlined" sx={{ p: 2, maxHeight: '40vh', overflow: 'auto' }}>
        <Stack direction="row" useFlexGap spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
          <Typography variant="h5" sx={{ mr: 1 }}>
            Etiketten
          </Typography>
          <FormControl size="small" sx={{ minWidth: 230 }}>
            <InputLabel>Kategorie</InputLabel>
            <Select
              label="Kategorie"
              value={category}
              onChange={(event) => setCategory(String(event.target.value))}
            >
              <MenuItem value="">Alle Kategorien</MenuItem>
              {categoriesFor(settings.payloadConfig, addresses.map(a => a.record.PAYLOAD.KATEGORIE)).map((option) => (
                <MenuItem key={option.value} value={String(option.value)}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {activeSwitches(settings.payloadConfig).map(({ value, label }) => (
            <FormControlLabel key={value} label={label} control={
              <Checkbox checked={filters.includes(value)}
                onChange={(_, checked) => setFilters(prev => checked ? [...prev, value] : prev.filter(key => key !== value))} />
            } />
          ))}
          <Box sx={{ flex: 1 }} />
          <Typography variant="body2">{selectedRecords.length} Adresse(n)</Typography>
          <Button
            disabled={!html || !selectedRecords.length}
            variant="outlined"
            startIcon={<Icon icon={icons.download} />}
            onClick={() => void saveHtml()}
          >
            HTML speichern
          </Button>
          <Button disabled={!html || !selectedRecords.length} variant="contained" startIcon={<Icon icon={icons.print} />} onClick={() => void printHtml()}>
            Drucken
          </Button>
        </Stack>
      </Paper>

      <Paper variant="outlined" sx={{ minHeight: 0, overflow: 'hidden' }}>
        <iframe title="Etikettenvorschau" srcDoc={html} style={{ width: '100%', height: '100%', border: 0, background: '#ffffff' }} />
      </Paper>
    </Box>
  );
}
