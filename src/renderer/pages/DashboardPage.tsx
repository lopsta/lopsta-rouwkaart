import { activeSwitches, categoriesFor } from '../../shared/payload';
import { Box, Paper, Stack, Typography } from '@mui/material';
import { useAppSelector } from '../app/hooks';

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
  const { addresses, errors, source, settings } = useAppSelector((state) => state.addresses);
  const records = addresses.map((item) => item.record);
  const categoryCounts = categoriesFor(settings.payloadConfig, records.map(r => r.PAYLOAD.KATEGORIE)).map((option) => ({
    ...option,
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
        {activeSwitches(settings.payloadConfig).map(({ value, label }) => (
          <Stat key={value} label={label} value={records.filter(record => record.PAYLOAD[value] === true).length} />
        ))}
      </Stack>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          Kategorien
        </Typography>
        <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 2 }}>
          {categoryCounts.map((item) => (
            <Stat key={item.value} label={item.label} value={item.count} />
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
