const { app, BrowserWindow } = require('electron');
const path = require('path');

app.disableHardwareAcceleration();
app.commandLine.appendSwitch('disable-gpu');

const REQUIRED_METHODS = [
  'getSettings',
  'updateSettings',
  'chooseAddressDirectory',
  'chooseAddressFile',
  'chooseLabelCss',
  'loadAddressDirectory',
  'loadAddressFile',
  'saveAddress',
  'deleteAddress',
  'readFileText',
  'saveHtmlFile',
  'saveCsvFile',
  'printHtml',
  'generateLabelCss',
  'closeApp'
];

async function run() {
  app.setPath('userData', path.join(app.getPath('temp'), 'lopsta-rouwkaart-electron-bridge-smoke'));
  await app.whenReady();

  const win = new BrowserWindow({
    show: false,
    webPreferences: {
      preload: path.join(__dirname, '..', '..', 'electron', 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  let preloadError = null;
  win.webContents.on('preload-error', (_event, preloadPath, error) => {
    preloadError = { preloadPath, message: error?.message || String(error), stack: error?.stack || '' };
  });

  await win.loadURL('data:text/html;charset=utf-8,<html><body>lopsta bridge smoke</body></html>');

  if (preloadError) {
    throw new Error(`Preload failed: ${preloadError.preloadPath}: ${preloadError.stack || preloadError.message}`);
  }

  const bridgeStatus = await win.webContents.executeJavaScript(
    `(() => {
      const api = window.lopsta;
      const requiredMethods = ${JSON.stringify(REQUIRED_METHODS)};
      return {
        hasBridge: Boolean(api),
        missingMethods: requiredMethods.filter((methodName) => typeof api?.[methodName] !== 'function')
      };
    })()`,
    true
  );

  if (!bridgeStatus.hasBridge || bridgeStatus.missingMethods.length > 0) {
    throw new Error(`Electron bridge incomplete: ${JSON.stringify(bridgeStatus)}`);
  }
}

run()
  .then(() => app.exit(0))
  .catch((error) => {
    console.error(error?.stack || error);
    app.exit(1);
  });
