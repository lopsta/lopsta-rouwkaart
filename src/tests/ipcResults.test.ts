import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const {
  APP_ERROR_CODES,
  APP_ERROR_SEVERITIES,
  cancel,
  createAppError,
  fail,
  failFromException,
  isIpcResult,
  ok
} = require('../../electron/ipcResults.cjs');

describe('ipc result contract', () => {
  it('wraps successful data consistently', () => {
    const data = { sourcePath: 'D:/Adressen', addresses: [] };

    expect(ok(data)).toEqual({
      ok: true,
      data,
      canceled: false
    });
  });

  it('normalizes app errors for failed results', () => {
    expect(
      fail({
        code: APP_ERROR_CODES.ADDRESS_DIRECTORY_READ_FAILED,
        message: 'Adressordner konnte nicht gelesen werden.',
        path: 'D:/Adressen',
        severity: APP_ERROR_SEVERITIES.CRITICAL
      })
    ).toEqual({
      ok: false,
      canceled: false,
      error: {
        code: 'ADDRESS_DIRECTORY_READ_FAILED',
        message: 'Adressordner konnte nicht gelesen werden.',
        path: 'D:/Adressen',
        severity: 'critical'
      }
    });
  });

  it('models user cancellation as non-critical failure', () => {
    expect(cancel()).toEqual({
      ok: false,
      canceled: true,
      error: {
        code: 'OPERATION_CANCELED',
        message: 'Vorgang abgebrochen.',
        severity: 'info'
      }
    });
  });

  it('converts exceptions without exposing stack traces', () => {
    const result = failFromException(Object.assign(new Error('Zugriff verweigert.'), { code: 'EACCES' }), {
      code: APP_ERROR_CODES.ADDRESS_SAVE_FAILED,
      message: 'Adressdatei konnte nicht gespeichert werden.',
      path: 'D:/Adressen/muster.json',
      severity: APP_ERROR_SEVERITIES.CRITICAL
    });

    expect(result).toEqual({
      ok: false,
      canceled: false,
      error: {
        code: 'ADDRESS_SAVE_FAILED',
        message: 'Zugriff verweigert.',
        details: 'EACCES',
        path: 'D:/Adressen/muster.json',
        severity: 'critical'
      }
    });
    expect(result.error).not.toHaveProperty('stack');
  });

  it('creates deterministic fallback errors', () => {
    expect(createAppError({})).toEqual({
      code: 'UNKNOWN_ERROR',
      message: 'Ein unbekannter Fehler ist aufgetreten.',
      severity: 'error'
    });
  });

  it('falls back to error severity for invalid severity values', () => {
    expect(createAppError({ code: 'X', message: 'Fehler', severity: 'fatal' })).toEqual({
      code: 'X',
      message: 'Fehler',
      severity: 'error'
    });
  });

  it('recognizes valid result shapes', () => {
    expect(isIpcResult(ok(null))).toBe(true);
    expect(isIpcResult(fail({ code: 'X', message: 'Fehler' }))).toBe(true);
    expect(isIpcResult({ ok: true })).toBe(false);
    expect(isIpcResult({ ok: false, error: { code: 'X' } })).toBe(false);
  });
});
