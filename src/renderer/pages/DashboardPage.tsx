import { Icon } from '@iconify/react';
import { Button, Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Paper } from '@mui/material';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardData, type Group } from '../../shared/dashboard';
import { activeSwitches, matchesPayload } from '../../shared/payload';
import type { AddressFile } from '../../shared/address';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { useAddressConfirmation } from '../components/useAddressConfirmation';
import { createAddress, refreshSource, selectAddressFile, selectHasUnsavedChanges, setSearch } from '../features/addressesSlice';
import { icons } from '../icons/iconifyIcons';
import { layoutProbeHtml, loadLabelCss } from '../services/labelGenerator';
import '../styles/dashboard.css';

function Sheets({ count, path }: { count: number; path: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [capacity, setCapacity] = useState(0);
  useEffect(() => {
    const target = frame.current!;
    let active = true;
    function receive(event: MessageEvent) {
      const n = event.data?.capacity;
      if (event.source === target.contentWindow && Number.isSafeInteger(n) && n > 0) setCapacity(n);
    }
    window.addEventListener('message', receive);
    void loadLabelCss(path).then(css => {
      if (active) target.srcdoc = layoutProbeHtml(css);
    });
    return () => {
      active = false;
      window.removeEventListener('message', receive);
    };
  }, [path]);
  const pages = Math.ceil(count / capacity);
  return <>
    <iframe ref={frame} title="Layoutmessung" sandbox="allow-scripts" tabIndex={-1} aria-hidden="true" className="measure" />
    <small title={capacity ? capacity + ' Etiketten pro Bogen' : undefined}>
      {capacity ? pages + (pages === 1 ? ' Bogen' : ' Bögen') : '…'}
    </small>
  </>;
}

function timeLabel(value: number) {
  const date = new Date(value);
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return date.toLocaleTimeString('de-DE', { timeStyle: 'short' });
  today.setDate(today.getDate() - 1);
  return date.toDateString() === today.toDateString() ? 'Gestern' : date.toLocaleDateString('de-DE');
}

function MetricIcon({ index }: { index: number }) {
  return <span aria-hidden="true" className={'metric-icon metric-' + index}>
    {index === 0 ? <Icon icon={icons.users} width={30} /> :
      <svg width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={index === 1 ? 'M4 15l7 7 15-15' : 'M15 2L29 27H1Z M15 11v7 M15 22v.1'} />
      </svg>}
  </span>;
}

export function DashboardPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { addresses, errors, source, settings } = useAppSelector(state => state.addresses);
  const { dialog, confirmLeave } = useAddressConfirmation(useAppSelector(selectHasUnsavedChanges));
  const [showErrors, setShowErrors] = useState(false);
  const [filters, setFilters] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [revision, setRevision] = useState(0);
  const { stats, checks, categories, recent } = useMemo(
    () => dashboardData(addresses, settings.payloadConfig), [addresses, settings.payloadConfig]);
  const switches = activeSwitches(settings.payloadConfig);
  const selected = addresses.filter(f => matchesPayload(f.record.PAYLOAD, '', filters));
  const valid = stats[1].files.filter(f => matchesPayload(f.record.PAYLOAD, '', filters)).length;
  const max = Math.max(1, ...categories.map(c => c.files.length));
  const path = source.sourcePath;

  function edit(file?: AddressFile, group?: Group) {
    confirmLeave(() => {
      dispatch(setSearch(''));
      if (file) dispatch(selectAddressFile(file));
      else dispatch(createAddress());
      navigate('/edit', { state: { group: group?.id, source: path } });
    });
  }

  function reload() {
    confirmLeave(async () => {
      setLoading(true);
      await dispatch(refreshSource());
      setRevision(n => n + 1);
      setLoading(false);
    });
  }

  return (
    <div className="dashboard">
      {dialog}
      <header>
        <div>
          <h1>Dashboard</h1>
          <div className="source" title={path}>
            <Icon icon={source.mode === 'file' ? icons.file : icons.folder} width={18} />
            <span>{path.split(/[\\/]/).filter(Boolean).pop() || 'Kein Adressbestand'}</span>
            <IconButton size="small" aria-label="Bestand aktualisieren" disabled={loading || !path} onClick={reload}>
              <Icon icon={icons.refresh} width={20} />
            </IconButton>
          </div>
        </div>
        <Button variant="contained" disableElevation startIcon={<Icon icon={icons.plus} />} onClick={() => edit()}>
          Neue Adresse
        </Button>
      </header>
      <div className="metrics">
        {stats.map((group, i) => (
          <button key={group.id} disabled={!group.files.length} onClick={() => edit(group.files[0], i ? group : undefined)}>
            <span>{group.label}<strong>{group.files.length}</strong></span>
            <MetricIcon index={i} />
          </button>
        ))}
      </div>
      <Paper variant="outlined" component="section">
        <h2>Prüfliste</h2>
        <div className="rows checks">
          {!!errors.length && <button className="row" onClick={() => setShowErrors(true)}>
            Fehlerhafte Dateien <b>{errors.length}</b>
          </button>}
          {checks.map(group => <button key={group.id} className="row" disabled={!group.files.length}
            onClick={() => edit(group.files[0], group)}>
            {group.label}<b>{group.files.length}</b>
          </button>)}
        </div>
      </Paper>
      <Paper variant="outlined" component="section">
        <h2>Etiketten vorbereiten</h2>
        <div className="shipping">
          <div className="switches">
            <button aria-pressed={!filters.length} onClick={() => setFilters([])}>Alle</button>
            {switches.map(({ value, label }) => (
              <button key={value} aria-pressed={filters.includes(value)}
                title={addresses.filter(f => f.record.PAYLOAD[value] === true).length + ' Adressen'}
                onClick={() => setFilters(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value])}>
                {label}
              </button>
            ))}
          </div>
          <div className="count"><strong>{selected.length}</strong>
            {selected.length === 1 ? 'Adresse ausgewählt' : 'Adressen ausgewählt'}
            <Sheets key={revision + settings.labelCssPath} count={selected.length} path={settings.labelCssPath} />
          </div>
          <div className="track" style={{ background: selected.length ? '#e5ac50' : undefined }}>
            <div style={{ width: (100 * valid / (selected.length || 1)) + '%', background: '#61926d' }} />
          </div>
          <div className="legend"><b>{valid} vollständig</b><b>{selected.length - valid} zu prüfen</b></div>
          <Button variant="contained" disableElevation disabled={!selected.length} startIcon={<Icon icon={icons.labels} />}
            onClick={() => navigate('/labels', { state: { filters } })}>Zur Etikettenvorschau</Button>
        </div>
      </Paper>
      <Paper variant="outlined" component="section">
        <h2>Kategorien</h2>
        <div className="rows categories">
          {categories.map((group, i) => (
            <button className="row" key={group.id} disabled={!group.files.length} onClick={() => edit(group.files[0], group)}>
              <span title={group.label}>{group.label}</span>
              <span className="track"><span style={{ width: (100 * group.files.length / max) + '%', opacity: Math.max(.45, 1 - i * .13) }} /></span>
              <b>{group.files.length}</b>
            </button>
          ))}
        </div>
      </Paper>
      <Paper variant="outlined" component="section">
        <h2>Zuletzt bearbeitet</h2>
        <div className="rows recent">
          {!recent.length && <p>Noch keine Adressen vorhanden.</p>}
          {recent.map(file => {
            const { VORNAME, NACHNAME } = file.record.NAME;
            const name = [VORNAME, NACHNAME].filter(Boolean).join(' ');
            return <button className="row" key={file.filePath} onClick={() => edit(file)} title={name}>
              <span aria-hidden="true">{(VORNAME.charAt(0) + NACHNAME.charAt(0)).toUpperCase()}</span>
              <span>{name}</span><time>{timeLabel(file.modifiedAt!)}</time><Icon icon={icons.edit} width={20} />
            </button>;
          })}
        </div>
      </Paper>
      <Dialog open={showErrors} onClose={() => setShowErrors(false)}>
        <DialogTitle>Fehlerhafte Dateien</DialogTitle>
        <DialogContent sx={{ overflowWrap: 'anywhere' }}>
          {errors.map(error => <p key={error.filePath}><b>{error.fileName}</b><br />{error.message}</p>)}
        </DialogContent>
        <DialogActions><Button onClick={() => setShowErrors(false)}>Schließen</Button></DialogActions>
      </Dialog>
    </div>
  );
}
