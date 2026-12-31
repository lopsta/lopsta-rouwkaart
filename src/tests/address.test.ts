import { describe, expect, it } from 'vitest';
import {
  addressToClipboardText,
  buildJsonFilename,
  emptyAddress,
  normalizeFilenamePart,
  addressHints,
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
  it('blocks only blank surnames', () => {
    const record = emptyAddress();
    record.NAME.NACHNAME = '   ';
    expect(validateAddress(record)).toHaveLength(1);
    record.NAME.NACHNAME = 'Müller';
    expect(validateAddress(record)).toEqual([]);
    expect(buildJsonFilename(record)).toBe('mueller.json');
    expect(addressHints(record)).toEqual([
      'Anrede fehlt', 'Vorname fehlt', 'Straße fehlt', 'Hausnummer fehlt', 'Postleitzahl fehlt', 'Ort fehlt'
    ]);
  });

  it('reports questionable entries without preventing a save', () => {
    const record = emptyAddress();
    Object.assign(record.NAME, { NACHNAME: 'Li', ANREDE: 'Eheleute', VORNAME: '123' });
    Object.assign(record.KONTAKT, { STRASSE: '???', HAUSNUMMER: 'abc', POSTLEITZAHL: '12', ORT: '123' });
    expect(addressHints(record)).toHaveLength(6);
    expect(validateAddress(record)).toEqual([]);
  });

  it('clears hints after corrections', () => {
    const record = emptyAddress();
    record.NAME.VORNAME = 'Anna-Luise';
    Object.assign(record.KONTAKT, { STRASSE: 'Am Markt', HAUSNUMMER: '12 a', POSTLEITZAHL: '01067', ORT: 'Dresden' });
    for (const option of SALUTATION_OPTIONS) {
      record.NAME.ANREDE = option;
      expect(addressHints(record)).toEqual([]);
    }
  });

  it('keeps company addresses without a given name savable', () => {
    const record = emptyAddress();
    record.NAME.NACHNAME = 'Muster';
    record.KONTAKT.FIRMA = 'Firma';
    expect(validateAddress(record)).toEqual([]);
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
