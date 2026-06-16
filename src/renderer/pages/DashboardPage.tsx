import { Box, Paper, Stack, Typography } from '@mui/material';
import { useAppSelector } from '../app/hooks';
import { CATEGORY_OPTIONS } from '../../shared/address';

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, minWidth: 170 }}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h5">{value}</Typography>
    </Paper>
  );
}

export function DashboardPage() {
  const { addresses, errors, source } = useAppSelector((state) => state.addresses);
  const records = addresses.map((item) => item.record);
  const categoryCounts = CATEGORY_OPTIONS.map((option) => ({
    label: option.label,
    count: records.filter((record) => record.PAYLOAD.KATEGORIE === option.value).length
  }));

  return (
    <Stack spacing={2} sx={{ height: '100%', overflow: 'auto' }}>
      <Box>
        <Typography variant="h5">Dashboard</Typography>
        <Typography variant="body2" color="text.secondary">
          Aktiver Bestand: {source.sourcePath || 'kein Adressbestand geladen'}
        </Typography>
      </Box>

      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 2 }}>
        <Stat label="Adressen" value={addresses.length} />
        <Stat label="Fehlerhafte Dateien" value={errors.length} />
        <Stat label="Info" value={records.filter((record) => record.PAYLOAD.INFO).length} />
        <Stat label="Beerdigung" value={records.filter((record) => record.PAYLOAD.BEERDIGUNG).length} />
        <Stat label="Trauerfeier" value={records.filter((record) => record.PAYLOAD.TRAUERFEIER).length} />
      </Stack>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          Kategorien
        </Typography>
        <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 2 }}>
          {categoryCounts.map((item) => (
            <Stat key={item.label} label={item.label} value={item.count} />
          ))}
        </Stack>
      </Paper>

      {errors.length > 0 && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Datenfehler
          </Typography>
          {errors.map((error) => (
            <Typography key={error.filePath} variant="body2" color="error">
              {error.fileName}: {error.message}
            </Typography>
          ))}
        </Paper>
      )}
    </Stack>
  );
}
