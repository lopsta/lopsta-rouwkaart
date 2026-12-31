const { contextBridge, ipcRenderer } = require('electron');

function isIpcResult(value) {
  if (!value || typeof value !== 'object' || typeof value.ok !== 'boolean') return false;
  if (value.ok) return Object.prototype.hasOwnProperty.call(value, 'data');
  return Boolean(value.error && typeof value.error === 'object' && value.error.code && value.error.message);
}

async function invokeResult(channel, ...args) {
  const result = await ipcRenderer.invoke(channel, ...args);
  if (!isIpcResult(result)) {
    throw new Error(`Unerwartete IPC-Antwort fuer ${channel}.`);
  }
  return result;
}

contextBridge.exposeInMainWorld('lopsta', {
  getSettings: () => invokeResult('settings:get'),
  updateSettings: (settings) => invokeResult('settings:update', settings),
  chooseAddressDirectory: () => invokeResult('dialog:choose-address-directory'),
  chooseAddressFile: () => invokeResult('dialog:choose-address-file'),
  chooseLabelCss: () => invokeResult('dialog:choose-label-css'),
  loadAddressDirectory: (directoryPath) => invokeResult('addresses:load-directory', directoryPath),
  loadAddressFile: (filePath) => invokeResult('addresses:load-file', filePath),
  saveAddress: (payload) => invokeResult('addresses:save', payload),
  deleteAddress: (filePath) => invokeResult('addresses:delete', filePath),
  readFileText: (filePath) => invokeResult('file:read-text', filePath),
  saveHtmlFile: (payload) => invokeResult('labels:save-html', payload),
  saveCsvFile: (payload) => invokeResult('labels:save-csv', payload),
  printHtml: (html) => invokeResult('labels:print-html', html),
  generateLabelCss: () => invokeResult('labels:generate-css'),
  closeApp: () => invokeResult('app:close')
});
