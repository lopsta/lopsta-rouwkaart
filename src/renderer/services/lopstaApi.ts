const REQUIRED_LOPSTA_API_METHODS = [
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
] as const;

type LopstaApi = NonNullable<Window['lopsta']>;

const bridgeUnavailableError = (): AppError => ({
  code: 'ELECTRON_BRIDGE_UNAVAILABLE',
  message:
    'Die Electron-Schnittstelle ist nicht verfuegbar. Bitte starten Sie lopsta-rouwkaart als Desktop-App und nicht als reine Browser-Vorschau.',
  severity: 'critical'
});

export const isLopstaApiAvailable = (api: Window['lopsta'] = window.lopsta): api is LopstaApi => {
  return Boolean(api && REQUIRED_LOPSTA_API_METHODS.every((methodName) => typeof api[methodName] === 'function'));
};

export const getLopstaApi = (): LopstaApi => {
  const api = window.lopsta;
  if (!isLopstaApiAvailable(api)) {
    throw bridgeUnavailableError();
  }
  return api;
};
