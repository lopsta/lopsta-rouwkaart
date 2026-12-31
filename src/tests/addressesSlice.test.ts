import { configureStore } from '@reduxjs/toolkit';
import { createRequire } from 'node:module';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  addressesReducer,
  chooseInitialDirectory,
  deleteSelected,
  loadInitialData,
  saveDraft
} from '../renderer/features/addressesSlice';

const require = createRequire(import.meta.url);
const { cancel, fail, ok } = require('../../electron/ipcResults.cjs');

function createStore() {
  return configureStore({
    reducer: {
      addresses: addressesReducer
    }
  });
}

function stubLopsta(overrides: Record<string, unknown>) {
  vi.stubGlobal('window', {
    lopsta: {
      getSettings: vi.fn(async () => ok({ addressDirectory: '', labelCssPath: '' })),
      updateSettings: vi.fn(async (settings: Record<string, string>) => ok({ addressDirectory: '', labelCssPath: '', ...settings })),
      chooseAddressDirectory: vi.fn(async () => cancel('Adressordner-Auswahl abgebrochen.')),
      chooseAddressFile: vi.fn(async () => cancel('Adressdatei-Auswahl abgebrochen.')),
      chooseLabelCss: vi.fn(async () => cancel('Etiketten-CSS-Auswahl abgebrochen.')),
      loadAddressDirectory: vi.fn(async () => ok({ mode: 'directory', sourcePath: '', addresses: [], errors: [] })),
      loadAddressFile: vi.fn(async () => ok({ mode: 'file', sourcePath: '', addresses: [], errors: [] })),
      saveAddress: vi.fn(async () => ok({ ok: true, address: null })),
      deleteAddress: vi.fn(async () => ok({ ok: true })),
      readFileText: vi.fn(async () => ok('')),
      saveHtmlFile: vi.fn(async () => ok({ ok: true, filePath: '' })),
      saveCsvFile: vi.fn(async () => ok({ ok: true, filePath: '' })),
      printHtml: vi.fn(async () => ok({ ok: true, message: '' })),
      generateLabelCss: vi.fn(async () => ok({ ok: true, filePath: '', settings: { addressDirectory: '', labelCssPath: '' } })),
      closeApp: vi.fn(async () => ok(null)),
      ...overrides
    }
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('addresses slice ipc result handling', () => {
  it('stores a structured error when initial directory loading fails', async () => {
    stubLopsta({
      getSettings: vi.fn(async () => ok({ addressDirectory: 'D:/nicht-vorhanden', labelCssPath: '' })),
      loadAddressDirectory: vi.fn(async () =>
        fail({
          code: 'ADDRESS_DIRECTORY_READ_FAILED',
          message: 'Adressordner konnte nicht gelesen werden.',
          path: 'D:/nicht-vorhanden',
          severity: 'critical'
        })
      )
    });
    const store = createStore();

    await store.dispatch(loadInitialData());

    expect(store.getState().addresses.currentError).toMatchObject({
      code: 'ADDRESS_DIRECTORY_READ_FAILED',
      message: 'Adressordner konnte nicht gelesen werden.',
      path: 'D:/nicht-vorhanden',
      severity: 'critical'
    });
    expect(store.getState().addresses.source).toEqual({ mode: 'none', sourcePath: '' });
  });

  it('treats directory read errors inside loaded data as critical standard-folder errors', async () => {
    stubLopsta({
      getSettings: vi.fn(async () => ok({ addressDirectory: 'D:/nicht-vorhanden', labelCssPath: '' })),
      loadAddressDirectory: vi.fn(async () =>
        ok({
          mode: 'directory',
          sourcePath: 'D:/nicht-vorhanden',
          addresses: [],
          errors: [
            {
              filePath: 'D:/nicht-vorhanden',
              fileName: 'nicht-vorhanden',
              code: 'ADDRESS_DIRECTORY_READ_FAILED',
              message: 'Adressordner konnte nicht gelesen werden.'
            }
          ]
        })
      )
    });
    const store = createStore();

    await store.dispatch(loadInitialData());

    expect(store.getState().addresses.currentError).toMatchObject({
      code: 'ADDRESS_DIRECTORY_READ_FAILED',
      path: 'D:/nicht-vorhanden',
      severity: 'critical'
    });
    expect(store.getState().addresses.source).toEqual({ mode: 'none', sourcePath: '' });
    expect(store.getState().addresses.settings.addressDirectory).toBe('D:/nicht-vorhanden');
  });

  it('keeps invalid address files as warnings without setting currentError', async () => {
    stubLopsta({
      getSettings: vi.fn(async () => ok({ addressDirectory: 'D:/adressen', labelCssPath: '' })),
      loadAddressDirectory: vi.fn(async () =>
        ok({
          mode: 'directory',
          sourcePath: 'D:/adressen',
          addresses: [],
          errors: [
            {
              filePath: 'D:/adressen/defekt.json',
              fileName: 'defekt.json',
              code: 'ADDRESS_FILE_INVALID',
              message: 'Datei entspricht nicht dem Adressschema.'
            }
          ]
        })
      )
    });
    const store = createStore();

    await store.dispatch(loadInitialData());

    expect(store.getState().addresses.currentError).toBeNull();
    expect(store.getState().addresses.source).toEqual({ mode: 'directory', sourcePath: 'D:/adressen' });
    expect(store.getState().addresses.errors).toHaveLength(1);
  });

  it('treats canceled directory selection as neutral', async () => {
    stubLopsta({
      chooseAddressDirectory: vi.fn(async () => cancel('Adressordner-Auswahl abgebrochen.'))
    });
    const store = createStore();

    await store.dispatch(chooseInitialDirectory());

    expect(store.getState().addresses.currentError).toBeNull();
    expect(store.getState().addresses.message).toBe('');
  });

  it('maps unexpected initial directory selection exceptions to a retryable directory error', async () => {
    stubLopsta({
      chooseAddressDirectory: vi.fn(async () => {
        throw new Error('Native Dialog konnte nicht geoeffnet werden.');
      })
    });
    const store = createStore();

    await store.dispatch(chooseInitialDirectory());

    expect(store.getState().addresses.currentError).toMatchObject({
      code: 'ADDRESS_DIRECTORY_READ_FAILED',
      message: 'Native Dialog konnte nicht geoeffnet werden.',
      severity: 'error'
    });
  });

  it('reports a missing electron bridge during initial loading as a structured critical error', async () => {
    vi.stubGlobal('window', {});
    const store = createStore();

    await store.dispatch(loadInitialData());

    expect(store.getState().addresses.currentError).toMatchObject({
      code: 'ELECTRON_BRIDGE_UNAVAILABLE',
      severity: 'critical'
    });
  });

  it('reports a missing electron bridge during first-run directory selection without throwing raw javascript errors', async () => {
    vi.stubGlobal('window', {});
    const store = createStore();

    await store.dispatch(chooseInitialDirectory());

    expect(store.getState().addresses.currentError).toMatchObject({
      code: 'ELECTRON_BRIDGE_UNAVAILABLE',
      severity: 'critical'
    });
    expect(store.getState().addresses.currentError?.message).not.toContain('Cannot read properties');
  });

  it('stores save errors returned by the ipc result contract', async () => {
    stubLopsta({
      saveAddress: vi.fn(async () =>
        fail({
          code: 'ADDRESS_SAVE_TARGET_MISSING',
          message: 'Kein Zielordner vorhanden.',
          severity: 'critical'
        })
      )
    });
    const store = createStore();

    await store.dispatch(saveDraft());

    expect(store.getState().addresses.currentError).toMatchObject({
      code: 'ADDRESS_SAVE_TARGET_MISSING',
      message: 'Kein Zielordner vorhanden.',
      severity: 'critical'
    });
  });

  it('blocks deleting without a selected record via structured error state', async () => {
    stubLopsta({});
    const store = createStore();

    await store.dispatch(deleteSelected());

    expect(store.getState().addresses.currentError).toMatchObject({
      code: 'ADDRESS_DELETE_FAILED',
      message: 'Kein Datensatz ausgewaehlt.',
      severity: 'warning'
    });
  });
});
