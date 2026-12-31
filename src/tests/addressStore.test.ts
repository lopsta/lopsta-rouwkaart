import { createRequire } from 'node:module';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { emptyAddress } from '../shared/address';

const require = createRequire(import.meta.url);
const { APP_ERROR_CODES } = require('../../electron/ipcResults.cjs');
const { deleteAddress, loadDirectory, saveAddress } = require('../../electron/addressStore.cjs');

let tempDir = '';

function createRecord() {
  const record = emptyAddress();
  record.NAME.NACHNAME = 'Muster';
  record.NAME.VORNAME = 'Anna';
  record.KONTAKT.STRASSE = 'Hauptstrasse';
  record.KONTAKT.HAUSNUMMER = '12';
  record.KONTAKT.POSTLEITZAHL = '12345';
  record.KONTAKT.ORT = 'Berlin';
  return record;
}

beforeEach(() => {
  tempDir = mkdtempSync(join(process.cwd(), '.tmp-address-store-'));
});

afterEach(() => {
  rmSync(tempDir, { recursive: true, force: true });
});

describe('address store directory loading', () => {
  it('loads valid address files and reports invalid json files as warnings', () => {
    writeFileSync(join(tempDir, 'muster__anna.json'), JSON.stringify(createRecord(), null, 2), 'utf8');
    writeFileSync(join(tempDir, 'ungueltig.json'), '{ kein gueltiges json', 'utf8');
    writeFileSync(join(tempDir, 'ignoriert.txt'), 'kein adressdatensatz', 'utf8');

    const result = loadDirectory(tempDir);

    expect(result).toMatchObject({
      mode: 'directory',
      sourcePath: tempDir
    });
    expect(result.addresses).toHaveLength(1);
    expect(result.addresses[0].fileName).toBe('muster__anna.json');
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toMatchObject({
      fileName: 'ungueltig.json',
      code: APP_ERROR_CODES.ADDRESS_FILE_INVALID
    });
  });

  it('returns a readable error result for missing directories instead of throwing', () => {
    const missingDirectory = join(tempDir, 'nicht-vorhanden');

    const result = loadDirectory(missingDirectory);

    expect(result).toMatchObject({
      mode: 'directory',
      sourcePath: missingDirectory,
      addresses: []
    });
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toMatchObject({
      filePath: missingDirectory,
      code: APP_ERROR_CODES.ADDRESS_DIRECTORY_READ_FAILED
    });
  });
});

describe('address store saving and deleting', () => {
  it('saves namesakes separately and completes an address after reloading', () => {
    const record = emptyAddress();
    expect(saveAddress({ record, targetDirectory: tempDir }).ok).toBe(false);
    record.NAME.NACHNAME = 'Muster';
    const first = saveAddress({ record, targetDirectory: tempDir }).address;
    const second = saveAddress({ record, targetDirectory: tempDir }).address;
    expect(first.fileName).toBe('muster.json');
    expect(second.fileName).toBe('muster__2.json');
    const loaded = JSON.parse(readFileSync(first.filePath, 'utf8'));
    loaded.NAME.VORNAME = 'Anna';
    const saved = saveAddress({ record: loaded, previousFilePath: first.filePath });
    expect(saved.address.fileName).toBe('muster__anna.json');
    expect(saved.address.record.ID).toBe(first.record.ID);
    expect(existsSync(first.filePath)).toBe(false);
    expect(loadDirectory(tempDir).addresses).toHaveLength(2);
  });

  it('saves a new address file and generates a missing id', () => {
    const record = createRecord();

    const result = saveAddress({ record, targetDirectory: tempDir });

    expect(result.ok).toBe(true);
    expect(result.address.fileName).toBe('muster__anna.json');
    expect(result.address.record.ID).toMatch(/^X[lopsta0-9]{8}-[lopsta0-9]{4}-[lopsta0-9]{4}-[lopsta0-9]{4}-[lopsta0-9]{12}X$/);
    expect(existsSync(result.address.filePath)).toBe(true);

    const saved = JSON.parse(readFileSync(result.address.filePath, 'utf8'));
    expect(saved.NAME.NACHNAME).toBe('Muster');
    expect(saved.ID).toBe(result.address.record.ID);
  });

  it('blocks saving when no target directory is available', () => {
    const result = saveAddress({ record: createRecord() });

    expect(result).toMatchObject({
      ok: false,
      code: APP_ERROR_CODES.ADDRESS_SAVE_TARGET_MISSING,
      message: 'Kein Zielordner vorhanden.'
    });
  });

  it('deletes existing files and reports missing files deterministically', () => {
    const filePath = join(tempDir, 'loeschen.json');
    writeFileSync(filePath, JSON.stringify(createRecord(), null, 2), 'utf8');

    expect(deleteAddress(filePath)).toEqual({ ok: true });
    expect(existsSync(filePath)).toBe(false);

    expect(deleteAddress(filePath)).toMatchObject({
      ok: false,
      code: APP_ERROR_CODES.ADDRESS_DELETE_FAILED
    });
  });
});

describe('payload validation', () => {
  it('round-trips custom switches without requiring the original switches', () => {
    const record = createRecord();
    record.PAYLOAD = { KATEGORIE: 14, FLAG_extra: true, Einladung: false };
    expect(saveAddress({ record, targetDirectory: tempDir }).ok).toBe(true);
    expect(loadDirectory(tempDir).addresses[0].record.PAYLOAD).toEqual(record.PAYLOAD);
  });

  it.each([{ KATEGORIE: -1 }, { KATEGORIE: 1.5 }, { KATEGORIE: 0, EXTRA: 'false' }, []])(
    'reports invalid payloads and preserves the original on failed save', (PAYLOAD) => {
      const file = saveAddress({ record: createRecord(), targetDirectory: tempDir }).address;
      const before = readFileSync(file.filePath, 'utf8');
      const record = { ...createRecord(), PAYLOAD };
      expect(saveAddress({ record, previousFilePath: file.filePath }).ok).toBe(false);
      expect(readFileSync(file.filePath, 'utf8')).toBe(before);
      writeFileSync(join(tempDir, 'bad.json'), JSON.stringify(record));
      expect(loadDirectory(tempDir).errors[0].code).toBe(APP_ERROR_CODES.ADDRESS_FILE_INVALID);
    }
  );
});
