import { describe, expect, it } from 'vitest';
import {
  addressToClipboardText,
  buildJsonFilename,
  emptyAddress,
  normalizeFilenamePart,
  SALUTATION_OPTIONS,
  validateAddress
} from '../shared/address';

describe('filename normalization', () => {
  it('normalizes case, umlauts, spaces and special characters', () => {
    expect(normalizeFilenamePart("Müller Jörg / O'Neil.")).toBe('mueller_joerg_oneil');
  });

  it('builds person filenames', () => {
    const record = emptyAddress();
    record.NAME.NACHNAME = 'Müller';
    record.NAME.VORNAME = 'Anna Maria';
    expect(buildJsonFilename(record)).toBe('mueller__anna_maria.json');
  });

  it('builds company filenames without first name', () => {
    const record = emptyAddress();
    record.NAME.NACHNAME = 'Müller';
    record.KONTAKT.FIRMA = 'Lopsta GmbH';
    expect(buildJsonFilename(record)).toBe('mueller__lopsta_gmbh.json');
  });
});

describe('address validation', () => {
  it('requires salutation', () => {
    const record = emptyAddress();

    expect(validateAddress(record)).toContain('Anrede ist Pflichtfeld.');
  });

  it('accepts only configured salutations', () => {
    SALUTATION_OPTIONS.forEach((salutation) => {
      const record = emptyAddress();
      record.NAME.ANREDE = salutation;

      expect(validateAddress(record)).not.toContain('Anrede muss Herr, Frau, Familie oder Firma sein.');
    });

    const record = emptyAddress();
    record.NAME.ANREDE = 'Eheleute';

    expect(validateAddress(record)).toContain('Anrede muss Herr, Frau, Familie oder Firma sein.');
  });

  it('requires first name for person addresses', () => {
    const record = emptyAddress();
    record.NAME.ANREDE = 'Herr';
    record.NAME.NACHNAME = 'Muster';
    record.KONTAKT.STRASSE = 'Hauptstrasse';
    record.KONTAKT.POSTLEITZAHL = '12345';
    record.KONTAKT.ORT = 'Berlin';
    expect(validateAddress(record)).toContain('Vorname ist Pflichtfeld.');
  });

  it('does not require first name for company addresses', () => {
    const record = emptyAddress();
    record.NAME.ANREDE = 'Firma';
    record.NAME.NACHNAME = 'Muster';
    record.KONTAKT.FIRMA = 'Lopsta GmbH';
    record.KONTAKT.STRASSE = 'Hauptstrasse';
    record.KONTAKT.POSTLEITZAHL = '12345';
    record.KONTAKT.ORT = 'Berlin';
    expect(validateAddress(record)).not.toContain('Vorname ist Pflichtfeld.');
  });
});

describe('clipboard formatting', () => {
  it('copies only ordered address fields without payload or notes', () => {
    const record = emptyAddress();
    record.NAME.ANREDE = 'Frau';
    record.NAME.TITEL = 'Dr.';
    record.NAME.VORNAME = 'Anna';
    record.NAME.NACHNAME = 'Muster';
    record.KONTAKT.FIRMA = 'Lopsta GmbH';
    record.KONTAKT['FIRMA-ZUSATZ'] = 'Abteilung Karten';
    record.KONTAKT.STRASSE = 'Hauptstrasse';
    record.KONTAKT.HAUSNUMMER = '12';
    record.KONTAKT.POSTLEITZAHL = '12345';
    record.KONTAKT.ORT = 'Berlin';
    record.PAYLOAD.KATEGORIE = 4;
    record.NOTIZ = 'Interne Notiz';

    expect(addressToClipboardText(record)).toBe(
      ['Lopsta GmbH', 'Abteilung Karten', 'Frau Dr. Anna Muster', 'Hauptstrasse 12', '12345 Berlin'].join('\n')
    );
  });
});
