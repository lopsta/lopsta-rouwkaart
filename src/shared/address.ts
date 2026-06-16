export const UID_CHARS = 'lopsta0123456789';
export const SEGMENT_LENGTHS = [8, 4, 4, 4, 12];
export const SALUTATION_OPTIONS = ['Herr', 'Frau', 'Familie', 'Firma'] as const;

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
  PAYLOAD: {
    KATEGORIE: number;
    INFO: boolean;
    BEERDIGUNG: boolean;
    TRAUERFEIER: boolean;
  };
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

export const emptyAddress = (): AddressRecord => ({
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
  PAYLOAD: {
    KATEGORIE: 0,
    INFO: true,
    BEERDIGUNG: false,
    TRAUERFEIER: false
  },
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
  const lastName = normalizeFilenamePart(record.NAME.NACHNAME);
  const firstName = normalizeFilenamePart(record.NAME.VORNAME);
  const company = normalizeFilenamePart(record.KONTAKT.FIRMA);

  if (!lastName) {
    throw new Error('Nachname fehlt. Dateiname kann nicht gebildet werden.');
  }
  if (isCompanyAddress(record) && !firstName) {
    if (!company) {
      throw new Error('Firma fehlt. Dateiname kann nicht gebildet werden.');
    }
    return `${lastName}__${company}`;
  }
  if (!firstName) {
    throw new Error('Vorname fehlt. Dateiname kann nicht gebildet werden.');
  }
  return `${lastName}__${firstName}`;
}

export function buildJsonFilename(record: AddressRecord): string {
  return `${buildFilenameBase(record)}.json`;
}

export function validateAddress(record: AddressRecord): string[] {
  const errors: string[] = [];
  const company = isCompanyAddress(record);

  if (!record.NAME.ANREDE.trim()) {
    errors.push('Anrede ist Pflichtfeld.');
  } else if (!SALUTATION_OPTIONS.includes(record.NAME.ANREDE as (typeof SALUTATION_OPTIONS)[number])) {
    errors.push('Anrede muss Herr, Frau, Familie oder Firma sein.');
  }
  if (!record.NAME.NACHNAME.trim()) errors.push('Nachname ist Pflichtfeld.');
  if (!company && !record.NAME.VORNAME.trim()) errors.push('Vorname ist Pflichtfeld.');
  if (company && !record.KONTAKT.FIRMA.trim()) errors.push('Firma ist Pflichtfeld.');
  if (!record.KONTAKT.STRASSE.trim()) errors.push('Strasse ist Pflichtfeld.');
  if (!record.KONTAKT.POSTLEITZAHL.trim()) errors.push('Postleitzahl ist Pflichtfeld.');
  if (!record.KONTAKT.ORT.trim()) errors.push('Ort ist Pflichtfeld.');

  return errors;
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
  const person = cleanLine(`${title} ${firstName} ${lastName}`);

  if (company || companyExtra) {
    return [company, companyExtra, cleanLine(`z. Hd. ${person}`), street, city].filter(Boolean);
  }

  return [person, street, city].filter(Boolean);
}

export function addressToClipboardText(record: AddressRecord): string {
  const company = record.KONTAKT.FIRMA.trim();
  const companyExtra = record.KONTAKT['FIRMA-ZUSATZ'].trim();
  const person = cleanLine(`${record.NAME.ANREDE} ${record.NAME.TITEL} ${record.NAME.VORNAME} ${record.NAME.NACHNAME}`);
  const street = cleanLine(`${record.KONTAKT.STRASSE} ${record.KONTAKT.HAUSNUMMER}`);
  const city = cleanLine(`${record.KONTAKT.POSTLEITZAHL} ${record.KONTAKT.ORT}`);

  return [company, companyExtra, person, street, city].filter(Boolean).join('\n');
}

export const CATEGORY_OPTIONS = [
  { value: 0, label: '0 Nicht zugeordnet' },
  { value: 1, label: '1 Familie' },
  { value: 2, label: '2 Freund:in' },
  { value: 3, label: '3 Bekannte:r' },
  { value: 4, label: '4 Beruflicher Kontakt' },
  { value: 5, label: '5 Sonstige:r' }
];
