import { addressIssues, type AddressFile, type AddressRecord } from './address';
import { categoriesFor, type PayloadConfig } from './payload';

function duplicateKey({ NAME, KONTAKT }: AddressRecord) {
  const parts = [NAME.NACHNAME, NAME.VORNAME, KONTAKT.FIRMA, KONTAKT.STRASSE,
    KONTAKT.HAUSNUMMER, KONTAKT.POSTLEITZAHL, KONTAKT.ORT];
  return JSON.stringify(parts.map(part => part.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase()));
}

export type Group = { id: string; label: string; files: AddressFile[] };

export function dashboardData(files: AddressFile[], config?: PayloadConfig) {
  const groups = new Map<string, Group>();
  function group(id: string, label: string): Group {
    const item = { id, label, files: [] };
    groups.set(id, item);
    return item;
  }

  const total = group('all', 'Adressen');
  total.files = files;
  const complete = group('complete', 'Vollständig');
  const review = group('review', 'Zu prüfen');
  const checks = [
    group('street', 'Straße fehlt'), group('place', 'PLZ oder Ort fehlt'),
    group('number', 'Hausnummer fehlt'), group('duplicate', 'Mögliche Dubletten')
  ];
  const recipient = group('recipient', 'Anrede oder Vorname fehlt');
  const format = group('format', 'Angaben prüfen');
  const categories = categoriesFor(config, files.map(f => f.record.PAYLOAD.KATEGORIE))
    .sort((a, b) => Number(a.value === 0) - Number(b.value === 0))
    .map(option => group('category-' + option.value, option.label));

  const matches = new Map<string, AddressFile[]>();
  for (const file of files) {
    const { record } = file;
    const hints = addressIssues(record);
    (hints.length ? review : complete).files.push(file);
    for (const reason of new Set(hints.map(hint => hint.reason))) groups.get(reason)!.files.push(file);
    groups.get('category-' + record.PAYLOAD.KATEGORIE)!.files.push(file);
    const key = duplicateKey(record);
    if (!matches.has(key)) matches.set(key, []);
    matches.get(key)!.push(file);
  }
  for (const duplicates of matches.values()) {
    if (duplicates.length > 1) checks[3].files.push(...duplicates);
  }
  if (recipient.files.length) checks.push(recipient);
  if (format.files.length) checks.push(format);
  const recent = files.filter(f => f.modifiedAt).sort((a, b) => b.modifiedAt! - a.modifiedAt!).slice(0, 5);
  return { groups, stats: [total, complete, review], checks, categories, recent };
}
