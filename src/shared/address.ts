import { newPayload, type Payload, type PayloadConfig } from './payload';

export const UID_CHARS = 'lopsta0123456789';
export const SEGMENT_LENGTHS = [8, 4, 4, 4, 12];
export const SALUTATION_OPTIONS = ['Herr', 'Frau', 'Familie', 'Eheleute', 'Firma', 'ohne'] as const;

export type AddressRecord = {
  ID: string;
  NAME: {
    ANREDE: string;
    NACHNAME: string;
    VORNAME: string;
    TITEL: string;
  };
  KONTAKT: {
    FIRMA: string;
    'FIRMA-ZUSATZ': string;
    STRASSE: string;
    HAUSNUMMER: string;
    POSTLEITZAHL: string;
    ORT: string;
    TELEFON: string;
    MOBILE: string;
    EMAIL: string;
  };
  PAYLOAD: Payload;
  NOTIZ: string;
};

export type AddressFile = {
  filePath: string;
  fileName: string;
  record: AddressRecord;
  modifiedAt?: number;
};

export type AddressError = {
  filePath: string;
  fileName: string;
  code?: string;
  message: string;
};

export type AddressSource = {
  mode: 'none' | 'directory' | 'file';
  sourcePath: string;
};

export const emptyAddress = (config?: PayloadConfig): AddressRecord => ({
  ID: '',
  NAME: {
    ANREDE: '',
    NACHNAME: '',
    VORNAME: '',
    TITEL: ''
  },
  KONTAKT: {
    FIRMA: '',
    'FIRMA-ZUSATZ': '',
    STRASSE: '',
    HAUSNUMMER: '',
    POSTLEITZAHL: '',
    ORT: '',
    TELEFON: '',
    MOBILE: '',
    EMAIL: ''
  },
  PAYLOAD: newPayload(config),
  NOTIZ: ''
});

export function generateUID(): string {
  const parts = SEGMENT_LENGTHS.map((len) => {
    let s = '';
    for (let i = 0; i < len; i += 1) {
      s += UID_CHARS.charAt(Math.floor(Math.random() * UID_CHARS.length));
    }
    return s;
  });
  return `X${parts.join('-')}X`;
}

export function normalizeFilenamePart(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function isCompanyAddress(record: AddressRecord): boolean {
  return Boolean(record.KONTAKT.FIRMA.trim());
}

export function buildFilenameBase(record: AddressRecord): string {
  const surname = record?.NAME?.NACHNAME?.trim();
  if (!surname) throw new Error('Nachname fehlt. Dateiname kann nicht gebildet werden.');
  const lastName = normalizeFilenamePart(surname) || 'adresse';
  const addition = normalizeFilenamePart(record.NAME.VORNAME || '') || normalizeFilenamePart(record.KONTAKT?.FIRMA || '');
  if (addition) return `${lastName}__${addition}`;
  // Windows reserves device names even with a .json extension.
  return /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(lastName) ? `_${lastName}` : lastName;
}

export function buildJsonFilename(record: AddressRecord): string {
  return `${buildFilenameBase(record)}.json`;
}

export function validateAddress(record: AddressRecord): string[] {
  return record.NAME.NACHNAME.trim() ? [] : ['Bitte einen Nachnamen eingeben.'];
}

export type HintMode = 'always' | 'auto' | 'never';

export type ReviewReason = 'street' | 'place' | 'number' | 'recipient' | 'format';

export function addressIssues({ NAME, KONTAKT }: AddressRecord) {
  const hints: { reason: ReviewReason; message: string }[] = [];
  function check(reason: ReviewReason, label: string, value: string, pattern: RegExp) {
    const text = value.trim();
    if (!text) hints.push({ reason, message: label + ' fehlt' });
    else if (!pattern.test(text)) hints.push({ reason: 'format', message: label + ' prüfen' });
  }

  if (!NAME.ANREDE.trim()) hints.push({ reason: 'recipient', message: 'Anrede fehlt' });
  else if (!SALUTATION_OPTIONS.some(option => option === NAME.ANREDE)) hints.push({ reason: 'format', message: 'Anrede prüfen' });
  if (NAME.ANREDE !== 'ohne') check('recipient', 'Vorname', NAME.VORNAME, /^(?=.*\p{L})[\p{L}\p{M} .’'–-]+$/u);
  check('street', 'Straße', KONTAKT.STRASSE, /\p{L}/u);
  check('number', 'Hausnummer', KONTAKT.HAUSNUMMER, /^\d[\d\p{L} ./–-]*$/u);
  check('place', 'Postleitzahl', KONTAKT.POSTLEITZAHL, /^\d{5}$/);
  check('place', 'Ort', KONTAKT.ORT, /\p{L}/u);
  return hints;
}

export function addressHints(record: AddressRecord): string[] {
  return addressIssues(record).map(issue => issue.message);
}

function cleanLine(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

export function addressToLabelLines(record: AddressRecord): string[] {
  const title = record.NAME.TITEL.trim();
  const firstName = record.NAME.VORNAME.trim();
  const lastName = record.NAME.NACHNAME.trim();
  const company = record.KONTAKT.FIRMA.trim();
  const companyExtra = record.KONTAKT['FIRMA-ZUSATZ'].trim();
  const street = cleanLine(`${record.KONTAKT.STRASSE} ${record.KONTAKT.HAUSNUMMER}`);
  const city = cleanLine(`${record.KONTAKT.POSTLEITZAHL} ${record.KONTAKT.ORT}`);
  const prefix = record.NAME.ANREDE === 'Eheleute' ? 'Eheleute' : '';
  const person = cleanLine(`${prefix} ${title} ${firstName} ${lastName}`);

  if (company || companyExtra) {
    return [company, companyExtra, cleanLine(`z. Hd. ${person}`), street, city].filter(Boolean);
  }

  return [person, street, city].filter(Boolean);
}

export function addressToClipboardText(record: AddressRecord): string {
  const company = record.KONTAKT.FIRMA.trim();
  const companyExtra = record.KONTAKT['FIRMA-ZUSATZ'].trim();
  const salutation = record.NAME.ANREDE === 'ohne' ? '' : record.NAME.ANREDE;
  const person = cleanLine(`${salutation} ${record.NAME.TITEL} ${record.NAME.VORNAME} ${record.NAME.NACHNAME}`);
  const street = cleanLine(`${record.KONTAKT.STRASSE} ${record.KONTAKT.HAUSNUMMER}`);
  const city = cleanLine(`${record.KONTAKT.POSTLEITZAHL} ${record.KONTAKT.ORT}`);

  return [company, companyExtra, person, street, city].filter(Boolean).join('\n');
}
