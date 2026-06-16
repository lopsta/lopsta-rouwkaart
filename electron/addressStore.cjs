const fs = require('fs');
const path = require('path');
const { APP_ERROR_CODES } = require('./ipcResults.cjs');

const UID_CHARS = 'lopsta0123456789';
const SEGMENT_LENGTHS = [8, 4, 4, 4, 12];

function rndChar() {
  return UID_CHARS.charAt(Math.floor(Math.random() * UID_CHARS.length));
}

function generateUID() {
  const parts = SEGMENT_LENGTHS.map((len) => {
    let s = '';
    for (let i = 0; i < len; i += 1) s += rndChar();
    return s;
  });
  return `X${parts.join('-')}X`;
}

function normalizePart(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\u00e4/g, 'ae')
    .replace(/\u00f6/g, 'oe')
    .replace(/\u00fc/g, 'ue')
    .replace(/\u00df/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function isCompanyAddress(record) {
  return Boolean(record && record.KONTAKT && String(record.KONTAKT.FIRMA || '').trim());
}

function filenameBase(record) {
  const lastName = normalizePart(record?.NAME?.NACHNAME);
  const firstName = normalizePart(record?.NAME?.VORNAME);
  const company = normalizePart(record?.KONTAKT?.FIRMA);
  if (!lastName) throw new Error('Nachname fehlt. Dateiname kann nicht gebildet werden.');
  if (isCompanyAddress(record) && !firstName) {
    if (!company) throw new Error('Firma fehlt. Dateiname kann nicht gebildet werden.');
    return `${lastName}__${company}`;
  }
  if (!firstName) throw new Error('Vorname fehlt. Dateiname kann nicht gebildet werden.');
  return `${lastName}__${firstName}`;
}

function uniqueJsonPath(directoryPath, record, previousFilePath) {
  const base = filenameBase(record);
  const previousResolved = previousFilePath ? path.resolve(previousFilePath) : '';
  for (let i = 1; i < 10000; i += 1) {
    const suffix = i === 1 ? '' : `__${i}`;
    const candidate = path.join(directoryPath, `${base}${suffix}.json`);
    const candidateResolved = path.resolve(candidate);
    if (candidateResolved === previousResolved || !fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error('Es konnte kein freier Dateiname erzeugt werden.');
}

function addressFileError(filePath, message, code = APP_ERROR_CODES.ADDRESS_FILE_READ_FAILED) {
  return {
    filePath,
    fileName: path.basename(filePath),
    code,
    message
  };
}

function isValidAddressRecord(record) {
  return Boolean(record && typeof record === 'object' && record.NAME && record.KONTAKT && record.PAYLOAD);
}

function readAddressFile(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const record = JSON.parse(raw);
    if (!isValidAddressRecord(record)) {
      throw Object.assign(new Error('Datei entspricht nicht dem Adressschema.'), {
        code: APP_ERROR_CODES.ADDRESS_FILE_INVALID
      });
    }
    return {
      ok: true,
      address: {
        filePath,
        fileName: path.basename(filePath),
        record,
        modifiedAt: fs.statSync(filePath).mtimeMs
      }
    };
  } catch (error) {
    const invalid = error instanceof SyntaxError || error?.code === APP_ERROR_CODES.ADDRESS_FILE_INVALID;
    return {
      ok: false,
      error: addressFileError(
        filePath,
        error.message || 'Datei konnte nicht gelesen werden.',
        invalid ? APP_ERROR_CODES.ADDRESS_FILE_INVALID : APP_ERROR_CODES.ADDRESS_FILE_READ_FAILED
      )
    };
  }
}

function loadDirectory(directoryPath) {
  let entries;
  try {
    entries = fs
      .readdirSync(directoryPath, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.json'))
      .sort((a, b) => a.name.localeCompare(b.name, 'de'));
  } catch (error) {
    return {
      mode: 'directory',
      sourcePath: directoryPath,
      addresses: [],
      errors: [
        {
          filePath: directoryPath,
          fileName: path.basename(directoryPath),
          code: APP_ERROR_CODES.ADDRESS_DIRECTORY_READ_FAILED,
          message: error.message || 'Adressordner konnte nicht gelesen werden.'
        }
      ]
    };
  }

  const addresses = [];
  const errors = [];
  entries.forEach((entry) => {
    const result = readAddressFile(path.join(directoryPath, entry.name));
    if (result.ok) addresses.push(result.address);
    else errors.push(result.error);
  });
  return { mode: 'directory', sourcePath: directoryPath, addresses, errors };
}

function loadFile(filePath) {
  const result = readAddressFile(filePath);
  return {
    mode: 'file',
    sourcePath: filePath,
    addresses: result.ok ? [result.address] : [],
    errors: result.ok ? [] : [result.error]
  };
}

function saveAddress(payload) {
  try {
    const { record, previousFilePath, targetDirectory } = payload;
    const directoryPath = previousFilePath ? path.dirname(previousFilePath) : targetDirectory;
    if (!directoryPath) {
      return {
        ok: false,
        code: APP_ERROR_CODES.ADDRESS_SAVE_TARGET_MISSING,
        message: 'Kein Zielordner vorhanden.'
      };
    }

    const nextRecord = { ...record, ID: record.ID || generateUID() };
    const nextPath = uniqueJsonPath(directoryPath, nextRecord, previousFilePath);
    fs.mkdirSync(directoryPath, { recursive: true });
    fs.writeFileSync(nextPath, JSON.stringify(nextRecord, null, 2), 'utf8');

    let warning = null;
    if (previousFilePath && path.resolve(previousFilePath) !== path.resolve(nextPath) && fs.existsSync(previousFilePath)) {
      try {
        fs.unlinkSync(previousFilePath);
      } catch (error) {
        warning = {
          code: 'OLD_FILE_REMOVE_FAILED',
          message: 'Die alte Datei konnte nicht entfernt werden. Der Datensatz wurde als neue Datei gespeichert; die alte Datei bleibt erhalten.',
          oldFilePath: previousFilePath,
          newFilePath: nextPath,
          detail: error.message
        };
      }
    }

    const saved = readAddressFile(nextPath);
    if (!saved.ok) {
      throw new Error(saved.error.message);
    }

    return {
      ok: true,
      warning,
      address: saved.address
    };
  } catch (error) {
    return {
      ok: false,
      code: APP_ERROR_CODES.ADDRESS_SAVE_FAILED,
      message: error.message || 'Speichern fehlgeschlagen.'
    };
  }
}

function deleteAddress(filePath) {
  try {
    fs.unlinkSync(filePath);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      code: APP_ERROR_CODES.ADDRESS_DELETE_FAILED,
      message: error.message || 'Loeschen fehlgeschlagen.'
    };
  }
}

module.exports = {
  filenameBase,
  generateUID,
  isCompanyAddress,
  loadDirectory,
  loadFile,
  normalizePart,
  readAddressFile,
  saveAddress,
  deleteAddress,
  uniqueJsonPath
};
