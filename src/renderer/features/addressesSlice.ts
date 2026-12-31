import { current, isDraft, createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  AddressError,
  AddressFile,
  AddressRecord,
  AddressSource,
  emptyAddress,
  generateUID
} from '../../shared/address';
import { getLopstaApi } from '../services/lopstaApi';

export type Settings = {
  addressDirectory: string;
  labelCssPath: string;
  printStyles?: import('../services/printFormats').PrintStyle[];
  payloadConfig?: import('../../shared/payload').PayloadConfig;
  hintMode?: import('../../shared/address').HintMode;
};

type LoadedAddressData = {
  mode: AddressSource['mode'];
  sourcePath: string;
  addresses: AddressFile[];
  errors: AddressError[];
};

type AddressesState = {
  settings: Settings;
  source: AddressSource;
  addresses: AddressFile[];
  errors: AddressError[];
  selectedFilePath: string;
  draft: AddressRecord;
  originalDraftJson: string;
  search: string;
  status: 'idle' | 'loading' | 'saving' | 'error';
  message: string;
  currentError: AppError | null;
};

const initialDraft = emptyAddress();

const initialState: AddressesState = {
  settings: { addressDirectory: '', labelCssPath: '' },
  source: { mode: 'none', sourcePath: '' },
  addresses: [],
  errors: [],
  selectedFilePath: '',
  draft: initialDraft,
  originalDraftJson: JSON.stringify(initialDraft),
  search: '',
  status: 'idle',
  message: '',
  currentError: null
};

const sortByFilename = (addresses: AddressFile[]) =>
  [...addresses].sort((a, b) => a.fileName.localeCompare(b.fileName, 'de'));

const emptyData = (): LoadedAddressData => ({ mode: 'none', sourcePath: '', addresses: [], errors: [] });

const fallbackError = (message: string, code = 'UNKNOWN_ERROR', severity: AppErrorSeverity = 'error'): AppError => ({
  code,
  message,
  severity
});

const isAppError = (value: unknown): value is AppError => {
  return Boolean(value && typeof value === 'object' && 'code' in value && 'message' in value);
};

const rejectedError = (payload: unknown, message: string): AppError => {
  return isAppError(payload) ? payload : fallbackError(message);
};

const errorToAppError = (
  error: unknown,
  message: string,
  code = 'UNKNOWN_ERROR',
  severity: AppErrorSeverity = 'error'
): AppError => {
  if (isAppError(error)) return error;
  const errorMessage = error instanceof Error && error.message ? error.message : message;
  return fallbackError(errorMessage, code, severity);
};

const setCurrentError = (state: AddressesState, error: AppError) => {
  state.currentError = { ...error, severity: error.severity || 'error' };
  state.message = error.message;
  state.status = 'error';
};

const clearCurrentError = (state: AddressesState) => {
  state.currentError = null;
};

const DIRECTORY_LOAD_ERROR_CODES = new Set(['ADDRESS_DIRECTORY_NOT_FOUND', 'ADDRESS_DIRECTORY_READ_FAILED']);

const toAppError = (error: AddressError, severity: AppErrorSeverity): AppError => ({
  code: error.code || 'UNKNOWN_ERROR',
  message: error.message,
  path: error.filePath,
  severity
});

const findDirectoryLoadError = (data: LoadedAddressData) => {
  if (data.mode !== 'directory') return undefined;
  return data.errors.find((error) => error.code && DIRECTORY_LOAD_ERROR_CODES.has(error.code));
};

const selectAddress = (state: AddressesState, address?: AddressFile) => {
  if (!address) {
    state.selectedFilePath = '';
    state.draft = emptyAddress(state.settings.payloadConfig);
    state.originalDraftJson = JSON.stringify(state.draft);
    return;
  }
  state.selectedFilePath = address.filePath;
  state.draft = structuredClone(isDraft(address.record) ? current(address.record) : address.record);
  state.originalDraftJson = JSON.stringify(state.draft);
};

const applyLoadedAddressData = (state: AddressesState, data: LoadedAddressData) => {
  const directoryLoadError = findDirectoryLoadError(data);
  if (directoryLoadError) {
    state.source = { mode: 'none', sourcePath: '' };
    state.addresses = [];
    state.errors = data.errors;
    selectAddress(state);
    setCurrentError(state, toAppError(directoryLoadError, 'critical'));
    return;
  }

  state.source = { mode: data.mode, sourcePath: data.sourcePath };
  state.addresses = sortByFilename(data.addresses);
  state.errors = data.errors;
  clearCurrentError(state);
  const selected = state.addresses.find((item) => item.filePath === state.selectedFilePath) ?? state.addresses[0];
  selectAddress(state, selected);
};

export const loadInitialData = createAsyncThunk('addresses/loadInitialData', async (_arg, thunkApi) => {
  try {
    const api = getLopstaApi();
    const settingsResult = await api.getSettings();
    if (!settingsResult.ok) return thunkApi.rejectWithValue(settingsResult.error);
    const settings = settingsResult.data;
    if (settings.addressDirectory) {
      const dataResult = await api.loadAddressDirectory(settings.addressDirectory);
      if (!dataResult.ok) return thunkApi.rejectWithValue(dataResult.error);
      const data = dataResult.data;
      return { settings, data };
    }
    return { settings, data: emptyData() };
  } catch (error) {
    return thunkApi.rejectWithValue(errorToAppError(error, 'Initialdaten konnten nicht geladen werden.', 'UNKNOWN_ERROR', 'critical'));
  }
});

export const chooseInitialDirectory = createAsyncThunk('addresses/chooseInitialDirectory', async (_arg, thunkApi) => {
  try {
    const api = getLopstaApi();
    const directoryResult = await api.chooseAddressDirectory();
    if (!directoryResult.ok) {
      if (directoryResult.canceled) return null;
      return thunkApi.rejectWithValue(directoryResult.error);
    }
    const directoryPath = directoryResult.data;
    const settingsResult = await api.updateSettings({ addressDirectory: directoryPath });
    if (!settingsResult.ok) return thunkApi.rejectWithValue(settingsResult.error);
    const dataResult = await api.loadAddressDirectory(directoryPath);
    if (!dataResult.ok) return thunkApi.rejectWithValue(dataResult.error);
    const settings = settingsResult.data;
    const data = dataResult.data;
    return { settings, data };
  } catch (error) {
    return thunkApi.rejectWithValue(
      errorToAppError(error, 'Adressordner konnte nicht festgelegt werden.', 'ADDRESS_DIRECTORY_READ_FAILED', 'error')
    );
  }
});

export const openDirectory = createAsyncThunk('addresses/openDirectory', async (_arg, thunkApi) => {
  try {
    const api = getLopstaApi();
    const directoryResult = await api.chooseAddressDirectory();
    if (!directoryResult.ok) {
      if (directoryResult.canceled) return null;
      return thunkApi.rejectWithValue(directoryResult.error);
    }
    const dataResult = await api.loadAddressDirectory(directoryResult.data);
    if (!dataResult.ok) return thunkApi.rejectWithValue(dataResult.error);
    return dataResult.data;
  } catch (error) {
    return thunkApi.rejectWithValue(errorToAppError(error, 'Adressordner konnte nicht geoeffnet werden.'));
  }
});

export const openFile = createAsyncThunk('addresses/openFile', async (_arg, thunkApi) => {
  try {
    const api = getLopstaApi();
    const fileResult = await api.chooseAddressFile();
    if (!fileResult.ok) {
      if (fileResult.canceled) return null;
      return thunkApi.rejectWithValue(fileResult.error);
    }
    const dataResult = await api.loadAddressFile(fileResult.data);
    if (!dataResult.ok) return thunkApi.rejectWithValue(dataResult.error);
    return dataResult.data;
  } catch (error) {
    return thunkApi.rejectWithValue(errorToAppError(error, 'Adressdatei konnte nicht geoeffnet werden.'));
  }
});

export const refreshSource = createAsyncThunk('addresses/refreshSource', async (_arg, thunkApi) => {
  try {
    const api = getLopstaApi();
    const state = (thunkApi.getState() as { addresses: AddressesState }).addresses;
    if (state.source.mode === 'directory') {
      const result = await api.loadAddressDirectory(state.source.sourcePath);
      if (!result.ok) return thunkApi.rejectWithValue(result.error);
      return result.data;
    }
    if (state.source.mode === 'file') {
      const result = await api.loadAddressFile(state.source.sourcePath);
      if (!result.ok) return thunkApi.rejectWithValue(result.error);
      return result.data;
    }
    return emptyData();
  } catch (error) {
    return thunkApi.rejectWithValue(errorToAppError(error, 'Quelle konnte nicht aktualisiert werden.'));
  }
});

export const saveDraft = createAsyncThunk('addresses/saveDraft', async (_arg, thunkApi) => {
  try {
    const api = getLopstaApi();
    const state = (thunkApi.getState() as { addresses: AddressesState }).addresses;
    const previousFilePath = state.selectedFilePath || undefined;
    const targetDirectory = state.source.mode === 'directory' ? state.source.sourcePath : state.settings.addressDirectory;
    const result = await api.saveAddress({ record: state.draft, previousFilePath, targetDirectory });
    if (!result.ok) return thunkApi.rejectWithValue(result.error);
    return result.data;
  } catch (error) {
    return thunkApi.rejectWithValue(errorToAppError(error, 'Datensatz konnte nicht gespeichert werden.'));
  }
});

export const deleteSelected = createAsyncThunk('addresses/deleteSelected', async (_arg, thunkApi) => {
  try {
    const api = getLopstaApi();
    const state = (thunkApi.getState() as { addresses: AddressesState }).addresses;
    if (!state.selectedFilePath) {
      return thunkApi.rejectWithValue(fallbackError('Kein Datensatz ausgewaehlt.', 'ADDRESS_DELETE_FAILED', 'warning'));
    }
    const result = await api.deleteAddress(state.selectedFilePath);
    if (!result.ok) return thunkApi.rejectWithValue(result.error);
    return { ...result.data, filePath: state.selectedFilePath };
  } catch (error) {
    return thunkApi.rejectWithValue(errorToAppError(error, 'Datensatz konnte nicht geloescht werden.'));
  }
});

export const updateSettings = createAsyncThunk('addresses/updateSettings', async (settings: Partial<Settings>, thunkApi) => {
  try {
    const api = getLopstaApi();
    const result = await api.updateSettings(settings);
    if (!result.ok) return thunkApi.rejectWithValue(result.error);
    return result.data;
  } catch (error) {
    return thunkApi.rejectWithValue(errorToAppError(error, 'Einstellungen konnten nicht gespeichert werden.'));
  }
});

export const chooseLabelCss = createAsyncThunk('addresses/chooseLabelCss', async (_arg, thunkApi) => {
  try {
    const api = getLopstaApi();
    const fileResult = await api.chooseLabelCss();
    if (!fileResult.ok) {
      if (fileResult.canceled) return null;
      return thunkApi.rejectWithValue(fileResult.error);
    }
    const settingsResult = await api.updateSettings({ labelCssPath: fileResult.data });
    if (!settingsResult.ok) return thunkApi.rejectWithValue(settingsResult.error);
    return settingsResult.data;
  } catch (error) {
    return thunkApi.rejectWithValue(errorToAppError(error, 'Etiketten-CSS konnte nicht ausgewaehlt werden.'));
  }
});

export const generateLabelCss = createAsyncThunk('addresses/generateLabelCss', async (_arg, thunkApi) => {
  try {
    const api = getLopstaApi();
    const result = await api.generateLabelCss();
    if (!result.ok) {
      if (result.canceled) return null;
      return thunkApi.rejectWithValue(result.error);
    }
    return result.data;
  } catch (error) {
    return thunkApi.rejectWithValue(errorToAppError(error, 'Etiketten-CSS konnte nicht erzeugt werden.'));
  }
});

const addressesSlice = createSlice({
  name: 'addresses',
  initialState,
  reducers: {
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
    selectFilePath(state, action: PayloadAction<string>) {
      const address = state.addresses.find((item) => item.filePath === action.payload);
      selectAddress(state, address);
    },
    selectAddressFile(state, action: PayloadAction<AddressFile>) {
      selectAddress(state, action.payload);
    },
    createAddress(state) {
      const draft = emptyAddress(state.settings.payloadConfig);
      draft.ID = generateUID();
      state.selectedFilePath = '';
      state.draft = draft;
      state.originalDraftJson = JSON.stringify(draft);
      clearCurrentError(state);
      state.message = 'Neuer Datensatz.';
    },
    updateDraftValue(state, action: PayloadAction<{ path: string[]; value: string | number | boolean }>) {
      const { path, value } = action.payload;
      let target: Record<string, unknown> = state.draft as unknown as Record<string, unknown>;
      path.slice(0, -1).forEach((key) => {
        target = target[key] as Record<string, unknown>;
      });
      target[path[path.length - 1]] = value;
    },
    setMessage(state, action: PayloadAction<string>) {
      state.message = action.payload;
    },
    clearError(state) {
      clearCurrentError(state);
    },
    clearMessage(state) {
      state.message = '';
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadInitialData.pending, (state) => {
        state.status = 'loading';
        clearCurrentError(state);
      })
      .addCase(loadInitialData.fulfilled, (state, action) => {
        state.status = 'idle';
        state.settings = action.payload.settings;
        applyLoadedAddressData(state, action.payload.data);
      })
      .addCase(loadInitialData.rejected, (state, action) => {
        state.source = { mode: 'none', sourcePath: '' };
        state.addresses = [];
        state.errors = [];
        selectAddress(state);
        setCurrentError(state, rejectedError(action.payload, 'Initialdaten konnten nicht geladen werden.'));
      })
      .addCase(chooseInitialDirectory.fulfilled, (state, action) => {
        if (!action.payload) return;
        state.settings = action.payload.settings;
        applyLoadedAddressData(state, action.payload.data);
      })
      .addCase(chooseInitialDirectory.rejected, (state, action) => {
        setCurrentError(state, rejectedError(action.payload, 'Adressordner konnte nicht festgelegt werden.'));
      })
      .addCase(openDirectory.fulfilled, (state, action) => {
        if (!action.payload) return;
        applyLoadedAddressData(state, action.payload);
      })
      .addCase(openDirectory.rejected, (state, action) => {
        setCurrentError(state, rejectedError(action.payload, 'Adressordner konnte nicht geoeffnet werden.'));
      })
      .addCase(openFile.fulfilled, (state, action) => {
        if (!action.payload) return;
        applyLoadedAddressData(state, action.payload);
      })
      .addCase(openFile.rejected, (state, action) => {
        setCurrentError(state, rejectedError(action.payload, 'Adressdatei konnte nicht geoeffnet werden.'));
      })
      .addCase(refreshSource.fulfilled, (state, action) => {
        applyLoadedAddressData(state, action.payload);
      })
      .addCase(refreshSource.rejected, (state, action) => {
        setCurrentError(state, rejectedError(action.payload, 'Quelle konnte nicht aktualisiert werden.'));
      })
      .addCase(saveDraft.pending, (state) => {
        state.status = 'saving';
        clearCurrentError(state);
      })
      .addCase(saveDraft.fulfilled, (state, action) => {
        state.status = 'idle';
        const next = action.payload.address;
        const withoutOld = state.addresses.filter(
          (item) => item.filePath !== state.selectedFilePath && item.filePath !== next.filePath
        );
        state.addresses = sortByFilename([...withoutOld, next]);
        if (state.source.mode === 'file') state.source.sourcePath = next.filePath;
        clearCurrentError(state);
        selectAddress(state, next);
        state.message = action.payload.warning?.message || 'Gespeichert.';
      })
      .addCase(saveDraft.rejected, (state, action) => {
        setCurrentError(state, rejectedError(action.payload, 'Speichern fehlgeschlagen.'));
      })
      .addCase(deleteSelected.fulfilled, (state, action) => {
        const filePath = 'filePath' in action.payload ? action.payload.filePath : '';
        state.addresses = state.addresses.filter((item) => item.filePath !== filePath);
        clearCurrentError(state);
        selectAddress(state, state.addresses[0]);
        state.message = 'Datensatz geloescht.';
      })
      .addCase(deleteSelected.rejected, (state, action) => {
        setCurrentError(state, rejectedError(action.payload, 'Loeschen fehlgeschlagen.'));
      })
      .addCase(updateSettings.fulfilled, (state, action) => {
        const pristine = !state.selectedFilePath && JSON.stringify(state.draft) === state.originalDraftJson;
        state.settings = action.payload;
        if (pristine && action.meta.arg.payloadConfig) selectAddress(state);
        clearCurrentError(state);
      })
      .addCase(updateSettings.rejected, (state, action) => {
        setCurrentError(state, rejectedError(action.payload, 'Einstellungen konnten nicht gespeichert werden.'));
      })
      .addCase(chooseLabelCss.fulfilled, (state, action) => {
        if (action.payload) {
          state.settings = action.payload;
          clearCurrentError(state);
        }
      })
      .addCase(chooseLabelCss.rejected, (state, action) => {
        setCurrentError(state, rejectedError(action.payload, 'Etiketten-CSS konnte nicht geladen werden.'));
      })
      .addCase(generateLabelCss.fulfilled, (state, action) => {
        if (action.payload) {
          state.settings = action.payload.settings;
          clearCurrentError(state);
          state.message = 'Etiketten-CSS erzeugt.';
        }
      })
      .addCase(generateLabelCss.rejected, (state, action) => {
        setCurrentError(state, rejectedError(action.payload, 'Etiketten-CSS konnte nicht erzeugt werden.'));
      });
  }
});

export const {
  setSearch,
  selectFilePath,
  selectAddressFile,
  createAddress,
  updateDraftValue,
  setMessage,
  clearError,
  clearMessage
} = addressesSlice.actions;

export const addressesReducer = addressesSlice.reducer;

export const selectHasUnsavedChanges = (state: { addresses: AddressesState }) =>
  JSON.stringify(state.addresses.draft) !== state.addresses.originalDraftJson;

export const selectFilteredAddresses = (state: { addresses: AddressesState }) => {
  const search = state.addresses.search.trim().toLowerCase();
  if (!search) return state.addresses.addresses;
  return state.addresses.addresses.filter(({ record, fileName }) => {
    const haystack = [
      fileName,
      record.NAME.NACHNAME,
      record.NAME.VORNAME,
      record.KONTAKT.FIRMA,
      record.KONTAKT.ORT,
      record.KONTAKT.EMAIL,
      record.KONTAKT.TELEFON
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(search);
  });
};
