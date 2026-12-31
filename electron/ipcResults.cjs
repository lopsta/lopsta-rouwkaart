const APP_ERROR_SEVERITIES = Object.freeze({
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error',
  CRITICAL: 'critical'
});

const APP_ERROR_CODES = Object.freeze({
  OPERATION_CANCELED: 'OPERATION_CANCELED',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
  ADDRESS_DIRECTORY_NOT_FOUND: 'ADDRESS_DIRECTORY_NOT_FOUND',
  ADDRESS_DIRECTORY_READ_FAILED: 'ADDRESS_DIRECTORY_READ_FAILED',
  ADDRESS_FILE_INVALID: 'ADDRESS_FILE_INVALID',
  ADDRESS_FILE_READ_FAILED: 'ADDRESS_FILE_READ_FAILED',
  ADDRESS_SAVE_TARGET_MISSING: 'ADDRESS_SAVE_TARGET_MISSING',
  ADDRESS_SAVE_FAILED: 'ADDRESS_SAVE_FAILED',
  ADDRESS_DELETE_FAILED: 'ADDRESS_DELETE_FAILED',
  LABEL_HTML_SAVE_FAILED: 'LABEL_HTML_SAVE_FAILED',
  CSV_SAVE_FAILED: 'CSV_SAVE_FAILED',
  LABEL_PRINT_CANCELED: 'LABEL_PRINT_CANCELED',
  LABEL_PRINT_FAILED: 'LABEL_PRINT_FAILED',
  LABEL_CSS_GENERATE_FAILED: 'LABEL_CSS_GENERATE_FAILED',
  LABEL_CSS_READ_FAILED: 'LABEL_CSS_READ_FAILED',
  SETTINGS_READ_FAILED: 'SETTINGS_READ_FAILED',
  SETTINGS_WRITE_FAILED: 'SETTINGS_WRITE_FAILED'
});

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeSeverity(value) {
  const severity = cleanString(value);
  return Object.values(APP_ERROR_SEVERITIES).includes(severity) ? severity : APP_ERROR_SEVERITIES.ERROR;
}

// Keep IPC result objects plain and serializable for Electron's context bridge.
function createAppError(input) {
  const source = input && typeof input === 'object' ? input : {};
  const code = cleanString(source.code) || APP_ERROR_CODES.UNKNOWN_ERROR;
  const message = cleanString(source.message) || 'Ein unbekannter Fehler ist aufgetreten.';
  const severity = normalizeSeverity(source.severity);
  const details = cleanString(source.details);
  const path = cleanString(source.path);

  return {
    code,
    message,
    ...(details ? { details } : {}),
    ...(path ? { path } : {}),
    severity
  };
}

function errorFromException(error, fallback) {
  const fallbackError = createAppError(fallback);
  const message = cleanString(error?.message) || fallbackError.message;
  const details = cleanString(error?.code) || cleanString(error?.name);

  return createAppError({
    ...fallbackError,
    message,
    details: fallbackError.details || details
  });
}

function ok(data) {
  return { ok: true, data, canceled: false };
}

function fail(error) {
  return { ok: false, error: createAppError(error), canceled: false };
}

function failFromException(error, fallback) {
  return fail(errorFromException(error, fallback));
}

function cancel(message = 'Vorgang abgebrochen.', code = APP_ERROR_CODES.OPERATION_CANCELED) {
  return {
    ok: false,
    canceled: true,
    error: createAppError({
      code,
      message,
      severity: APP_ERROR_SEVERITIES.INFO
    })
  };
}

function isIpcResult(value) {
  if (!value || typeof value !== 'object' || typeof value.ok !== 'boolean') return false;
  if (value.ok) return Object.prototype.hasOwnProperty.call(value, 'data');
  return Boolean(value.error && typeof value.error === 'object' && value.error.code && value.error.message);
}

module.exports = {
  APP_ERROR_CODES,
  APP_ERROR_SEVERITIES,
  cancel,
  createAppError,
  errorFromException,
  fail,
  failFromException,
  isIpcResult,
  ok
};
