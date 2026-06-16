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
import { CATEGORY_OPTIONS } from '../../shared/address';
import { buildLabelsHtml, loadLabelCss } from '../services/labelGenerator';
import { icons } from '../icons/iconifyIcons';
import { setMessage } from '../features/addressesSlice';
import { getLopstaApi } from '../services/lopstaApi';

type BoolFilters = {
  info: boolean;
  beerdigung: boolean;
  trauerfeier: boolean;
};

export function LabelsPage() {
  const dispatch = useAppDispatch();
  const { addresses, settings } = useAppSelector((state) => state.addresses);
  const [category, setCategory] = useState('');
  const [filters, setFilters] = useState<BoolFilters>({ info: false, beerdigung: false, trauerfeier: false });
  const [html, setHtml] = useState('');

  const selectedRecords = useMemo(() => {
    return addresses
      .map((item) => item.record)
      .filter((record) => category === '' || record.PAYLOAD.KATEGORIE === Number(category))
      .filter((record) => !filters.info || record.PAYLOAD.INFO)
      .filter((record) => !filters.beerdigung || record.PAYLOAD.BEERDIGUNG)
      .filter((record) => !filters.trauerfeier || record.PAYLOAD.TRAUERFEIER);
  }, [addresses, category, filters]);

  useEffect(() => {
    let active = true;
    void loadLabelCss(settings.labelCssPath).then((css) => {
      if (active) setHtml(buildLabelsHtml(selectedRecords, css));
    });
    return () => {
      active = false;
    };
  }, [selectedRecords, settings.labelCssPath]);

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
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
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
              {CATEGORY_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={String(option.value)}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControlLabel
            control={<Checkbox checked={filters.info} onChange={(e) => setFilters((f) => ({ ...f, info: e.target.checked }))} />}
            label="Info"
          />
          <FormControlLabel
            control={<Checkbox checked={filters.beerdigung} onChange={(e) => setFilters((f) => ({ ...f, beerdigung: e.target.checked }))} />}
            label="Beerdigung"
          />
          <FormControlLabel
            control={<Checkbox checked={filters.trauerfeier} onChange={(e) => setFilters((f) => ({ ...f, trauerfeier: e.target.checked }))} />}
            label="Trauerfeier"
          />
          <Box sx={{ flex: 1 }} />
          <Typography variant="body2">{selectedRecords.length} Adresse(n)</Typography>
          <Button
            variant="outlined"
            startIcon={<Icon icon={icons.download} />}
            onClick={() => void saveHtml()}
          >
            HTML speichern
          </Button>
          <Button variant="contained" startIcon={<Icon icon={icons.print} />} onClick={() => void printHtml()}>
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
