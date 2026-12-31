const { app, BrowserWindow, Menu, dialog, ipcMain } = require('electron');
const squirrelStartup = require('electron-squirrel-startup');
const fs = require('fs');
const path = require('path');
const { loadDirectory, loadFile, saveAddress, deleteAddress } = require('./addressStore.cjs');
const {
  APP_ERROR_CODES,
  APP_ERROR_SEVERITIES,
  cancel,
  fail,
  failFromException,
  ok
} = require('./ipcResults.cjs');

app.setAppUserModelId('com.squirrel.lopsta-rouwkaart.lopsta-rouwkaart');

const isDev = Boolean(process.env.VITE_DEV_SERVER_URL);
const appIconPath = path.join(__dirname, '..', 'assets', 'lopsta.ico');

let mainWindow;

function settingsPath() {
  return path.join(app.getPath('userData'), 'lopsta-rouwkaart-settings.json');
}

function readSettings() {
  const filePath = settingsPath();
  if (!fs.existsSync(filePath)) {
    return { addressDirectory: '', labelCssPath: '' };
  }
  try {
    return { addressDirectory: '', labelCssPath: '', ...JSON.parse(fs.readFileSync(filePath, 'utf8')) };
  } catch {
    return { addressDirectory: '', labelCssPath: '' };
  }
}

function writeSettings(settings) {
  fs.mkdirSync(path.dirname(settingsPath()), { recursive: true });
  fs.writeFileSync(settingsPath(), JSON.stringify(settings, null, 2), 'utf8');
  return settings;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 800,
    minWidth: 1000,
    minHeight: 800,
    title: 'lopsta-rouwkaart',
    backgroundColor: '#f4f4f4',
    autoHideMenuBar: true,
    icon: appIconPath,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.webContents.on('preload-error', (_event, preloadPath, error) => {
    console.error(`[preload-error] ${preloadPath}: ${error?.stack || error?.message || error}`);
  });

  mainWindow.setMenu(null);

  if (isDev) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'renderer', 'index.html'));
  }
}

if (!squirrelStartup) {
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('settings:get', () => ok(readSettings()));

ipcMain.handle('settings:update', (_event, nextSettings) => {
  try {
    const current = readSettings();
    return ok(writeSettings({ ...current, ...nextSettings }));
  } catch (error) {
    return failFromException(error, {
      code: APP_ERROR_CODES.SETTINGS_WRITE_FAILED,
      message: 'Einstellungen konnten nicht gespeichert werden.',
      severity: APP_ERROR_SEVERITIES.ERROR
    });
  }
});

ipcMain.handle('dialog:choose-address-directory', async () => {
  try {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Adressordner waehlen',
      properties: ['openDirectory', 'createDirectory']
    });
    if (result.canceled || !result.filePaths[0]) return cancel('Adressordner-Auswahl abgebrochen.');
    return ok(result.filePaths[0]);
  } catch (error) {
    return failFromException(error, {
      code: APP_ERROR_CODES.ADDRESS_DIRECTORY_READ_FAILED,
      message: 'Adressordner konnte nicht ausgewählt werden.',
      severity: APP_ERROR_SEVERITIES.ERROR
    });
  }
});

ipcMain.handle('dialog:choose-address-file', async () => {
  try {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Adressdatei waehlen',
      properties: ['openFile'],
      filters: [{ name: 'JSON', extensions: ['json'] }]
    });
    if (result.canceled || !result.filePaths[0]) return cancel('Adressdatei-Auswahl abgebrochen.');
    return ok(result.filePaths[0]);
  } catch (error) {
    return failFromException(error, {
      code: APP_ERROR_CODES.ADDRESS_FILE_READ_FAILED,
      message: 'Adressdatei konnte nicht ausgewählt werden.',
      severity: APP_ERROR_SEVERITIES.ERROR
    });
  }
});

ipcMain.handle('dialog:choose-label-css', async () => {
  try {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Druckvorlage auswählen',
      properties: ['openFile'],
      filters: [{ name: 'CSS', extensions: ['css'] }]
    });
    if (result.canceled || !result.filePaths[0]) return cancel('Etiketten-CSS-Auswahl abgebrochen.');
    return ok(result.filePaths[0]);
  } catch (error) {
    return failFromException(error, {
      code: APP_ERROR_CODES.LABEL_CSS_READ_FAILED,
      message: 'Etiketten-CSS konnte nicht ausgewählt werden.',
      severity: APP_ERROR_SEVERITIES.ERROR
    });
  }
});

ipcMain.handle('addresses:load-directory', (_event, directoryPath) => {
  try {
    return ok(loadDirectory(directoryPath));
  } catch (error) {
    return failFromException(error, {
      code: APP_ERROR_CODES.ADDRESS_DIRECTORY_READ_FAILED,
      message: 'Adressordner konnte nicht geladen werden.',
      path: directoryPath,
      severity: APP_ERROR_SEVERITIES.CRITICAL
    });
  }
});

ipcMain.handle('addresses:load-file', (_event, filePath) => {
  try {
    return ok(loadFile(filePath));
  } catch (error) {
    return failFromException(error, {
      code: APP_ERROR_CODES.ADDRESS_FILE_READ_FAILED,
      message: 'Adressdatei konnte nicht geladen werden.',
      path: filePath,
      severity: APP_ERROR_SEVERITIES.ERROR
    });
  }
});

ipcMain.handle('addresses:save', (_event, payload) => {
  const result = saveAddress(payload);
  if (result.ok) return ok(result);
  return fail({
    code: result.code || APP_ERROR_CODES.ADDRESS_SAVE_FAILED,
    message: result.message || 'Speichern fehlgeschlagen.',
    severity: APP_ERROR_SEVERITIES.CRITICAL
  });
});

ipcMain.handle('addresses:delete', (_event, filePath) => {
  const result = deleteAddress(filePath);
  if (result.ok) return ok(result);
  return fail({
    code: result.code || APP_ERROR_CODES.ADDRESS_DELETE_FAILED,
    message: result.message || 'Loeschen fehlgeschlagen.',
    path: filePath,
    severity: APP_ERROR_SEVERITIES.ERROR
  });
});

ipcMain.handle('file:read-text', (_event, filePath) => {
  try {
    return ok(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    return failFromException(error, {
      code: APP_ERROR_CODES.LABEL_CSS_READ_FAILED,
      message: 'Textdatei konnte nicht gelesen werden.',
      path: filePath,
      severity: APP_ERROR_SEVERITIES.ERROR
    });
  }
});

for (const format of ['html', 'csv']) {
  ipcMain.handle(`labels:save-${format}`, async (_event, payload) => {
    const label = format.toUpperCase();
    try {
      const fileName = path.basename(payload.defaultFileName || `lopsta-rouwkaart.${format}`);
      const result = await dialog.showSaveDialog(mainWindow, {
        title: `${label} speichern`,
        defaultPath: path.join(app.getPath('documents'), fileName),
        filters: [{ name: label, extensions: [format] }]
      });
      if (result.canceled || !result.filePath) return cancel('Speichern abgebrochen.');
      fs.writeFileSync(result.filePath, payload[format], 'utf8');
      return ok({ ok: true, filePath: result.filePath });
    } catch (error) {
      return failFromException(error, {
        code: format === 'csv' ? APP_ERROR_CODES.CSV_SAVE_FAILED : APP_ERROR_CODES.LABEL_HTML_SAVE_FAILED,
        message: `${label} konnte nicht gespeichert werden.`,
        severity: APP_ERROR_SEVERITIES.ERROR
      });
    }
  });
}

ipcMain.handle('labels:print-html', async (_event, html) => {
  try {
    const printWindow = new BrowserWindow({ show: false });
    await printWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
    return new Promise((resolve) => {
      printWindow.webContents.print({}, (success, failureReason) => {
        printWindow.close();
        if (success) {
          resolve(ok({ ok: true, message: '' }));
          return;
        }
        const reason = failureReason || 'Drucken fehlgeschlagen.';
        if (reason.toLowerCase().includes('cancel')) {
          resolve(cancel('Druckdialog wurde abgebrochen.', APP_ERROR_CODES.LABEL_PRINT_CANCELED));
          return;
        }
        resolve(
          fail({
            code: APP_ERROR_CODES.LABEL_PRINT_FAILED,
            message: reason,
            severity: APP_ERROR_SEVERITIES.ERROR
          })
        );
      });
    });
  } catch (error) {
    return failFromException(error, {
      code: APP_ERROR_CODES.LABEL_PRINT_FAILED,
      message: 'Drucken fehlgeschlagen.',
      severity: APP_ERROR_SEVERITIES.ERROR
    });
  }
});

ipcMain.handle('labels:generate-css', async () => {
  const defaultCss = `@import url('https://fonts.googleapis.com/css2?family=The+Girl+Next+Door&display=swap');

:root {
  --page-width: 210mm;
  --page-height: 297mm;
  --page-padding-top: 10mm;
  --page-padding-right: 10mm;
  --page-padding-bottom: 10mm;
  --page-padding-left: 10mm;
  --label-width: 50mm;
  --label-height: 30mm;
  --column-gap: 0mm;
  --row-gap: 0mm;
  --label-padding-top: 3mm;
  --label-padding-right: 5mm;
  --label-padding-bottom: 5mm;
  --label-padding-left: 5mm;
  --label-font-family: "The Girl Next Door", cursive;
  --label-font-size: 11pt;
  --label-color: #000000;
}

* { box-sizing: border-box; }
body { margin: 0; padding: 0; }
.blatt {
  width: var(--page-width);
  height: var(--page-height);
  padding: var(--page-padding-top) var(--page-padding-right) var(--page-padding-bottom) var(--page-padding-left);
}
.zeile {
  display: flex;
  flex-direction: row;
  gap: var(--column-gap);
  height: var(--label-height);
  margin-bottom: var(--row-gap);
}
.etikett {
  width: var(--label-width);
  height: var(--label-height);
  padding: var(--label-padding-top) var(--label-padding-right) var(--label-padding-bottom) var(--label-padding-left);
  overflow: hidden;
}
.feld {
  font-family: var(--label-font-family);
  font-size: var(--label-font-size);
  color: var(--label-color);
  line-height: 1.1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: clip;
}
@media screen {
  body { background: #f4f4f4; padding: 8px; }
  .blatt { background: white; border: 1px dotted grey; margin: 0 0 12px; }
  .zeile { border: 1px dotted red; }
  .etikett { border: 1px dotted #9acd32; }
}
@media print {
  body { background: white; padding: 0; }
  .blatt { border: none; margin: 0; page-break-after: always; }
  .blatt:last-child { page-break-after: auto; }
  .zeile, .etikett { border: none; }
}`;
  const defaultPath = path.join(app.getPath('documents'), 'lopsta-rouwkaart-etiketten-template.css');
  try {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Etiketten-CSS erzeugen',
      defaultPath,
      filters: [{ name: 'CSS', extensions: ['css'] }]
    });
    if (result.canceled || !result.filePath) return cancel('Etiketten-CSS erzeugen abgebrochen.');
    fs.writeFileSync(result.filePath, defaultCss, 'utf8');
    const settings = writeSettings({ ...readSettings(), labelCssPath: result.filePath });
    return ok({ ok: true, filePath: result.filePath, settings });
  } catch (error) {
    return failFromException(error, {
      code: APP_ERROR_CODES.LABEL_CSS_GENERATE_FAILED,
      message: 'Etiketten-CSS konnte nicht erzeugt werden.',
      severity: APP_ERROR_SEVERITIES.ERROR
    });
  }
});

ipcMain.handle('app:close', () => {
  app.quit();
  return ok(null);
});
