/// <reference types="vite/client" />

import type { AddressFile, AddressRecord } from '../shared/address';

type LopstaSettings = {
  addressDirectory: string;
  labelCssPath: string;
  printStyles?: import('./services/printFormats').PrintStyle[];
  payloadConfig?: import('../shared/payload').PayloadConfig;
  hintMode?: import('../shared/address').HintMode;
};

type AddressLoadData = {
  mode: 'directory' | 'file';
  sourcePath: string;
  addresses: AddressFile[];
  errors: { filePath: string; fileName: string; code?: string; message: string }[];
};

type SaveAddressData = {
  ok: true;
  warning?: { message: string };
  address: AddressFile;
};

type DeleteAddressData = {
  ok: true;
};

type SaveExportData = {
  ok: true;
  filePath: string;
};

type PrintHtmlData = {
  ok: true;
  message?: string;
};

type GenerateLabelCssData = {
  ok: true;
  filePath: string;
  settings: LopstaSettings;
};

declare global {
  type AppErrorSeverity = 'info' | 'warning' | 'error' | 'critical';

  type AppError = {
    code: string;
    message: string;
    details?: string;
    path?: string;
    severity?: AppErrorSeverity;
  };

  type IpcResult<T> =
    | {
        ok: true;
        data: T;
        canceled?: false;
      }
    | {
        ok: false;
        canceled?: boolean;
        error: AppError;
      };

  interface Window {
    lopsta?: {
      getSettings: () => Promise<IpcResult<LopstaSettings>>;
      updateSettings: (settings: Partial<LopstaSettings>) => Promise<IpcResult<LopstaSettings>>;
      chooseAddressDirectory: () => Promise<IpcResult<string>>;
      chooseAddressFile: () => Promise<IpcResult<string>>;
      chooseLabelCss: () => Promise<IpcResult<string>>;
      loadAddressDirectory: (directoryPath: string) => Promise<IpcResult<AddressLoadData>>;
      loadAddressFile: (filePath: string) => Promise<IpcResult<AddressLoadData>>;
      saveAddress: (payload: {
        record: AddressRecord;
        previousFilePath?: string;
        targetDirectory?: string;
      }) => Promise<IpcResult<SaveAddressData>>;
      deleteAddress: (filePath: string) => Promise<IpcResult<DeleteAddressData>>;
      readFileText: (filePath: string) => Promise<IpcResult<string>>;
      saveCsvFile: (payload: { csv: string; defaultFileName: string }) => Promise<IpcResult<SaveExportData>>;
      saveHtmlFile: (payload: { html: string; defaultFileName: string }) => Promise<IpcResult<SaveExportData>>;
      printHtml: (html: string) => Promise<IpcResult<PrintHtmlData>>;
      generateLabelCss: () => Promise<IpcResult<GenerateLabelCssData>>;
      closeApp: () => Promise<IpcResult<null>>;
    };
  }
}

export {};
