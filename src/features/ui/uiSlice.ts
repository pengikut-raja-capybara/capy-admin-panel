import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { changeAppLanguage } from '@/config/i18n';
import {
  themeConfig,
  type CurrencyUnit,
  type LanguageCode,
  type ThemeMode,
} from '@/config/themeConfig';
import { STORAGE_KEYS, storage } from '@/utils/storage';

interface UiState {
  isSidebarCollapsed: boolean;
  isMobileSidebarOpen: boolean;
  themeMode: ThemeMode;
  language: LanguageCode;
  currencyUnit: CurrencyUnit;
}

const initialState: UiState = {
  isSidebarCollapsed: false,
  isMobileSidebarOpen: false,
  themeMode: themeConfig.defaultThemeMode,
  language: themeConfig.defaultLanguage,
  currencyUnit: themeConfig.defaultCurrencyUnit,
};

function applyThemeClass(mode: ThemeMode): void {
  if (mode === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.isSidebarCollapsed = !state.isSidebarCollapsed;
    },
    setMobileSidebarOpen(state, action: PayloadAction<boolean>) {
      state.isMobileSidebarOpen = action.payload;
    },
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload;
      applyThemeClass(action.payload);
      void storage.setItem(STORAGE_KEYS.THEME_MODE, action.payload);
    },
    toggleThemeMode(state) {
      const next: ThemeMode = state.themeMode === 'light' ? 'dark' : 'light';
      state.themeMode = next;
      applyThemeClass(next);
      void storage.setItem(STORAGE_KEYS.THEME_MODE, next);
    },
    setLanguage(state, action: PayloadAction<LanguageCode>) {
      state.language = action.payload;
      void storage.setItem(STORAGE_KEYS.LANGUAGE, action.payload);
      void changeAppLanguage(action.payload);
    },
    setCurrencyUnit(state, action: PayloadAction<CurrencyUnit>) {
      state.currencyUnit = action.payload;
      void storage.setItem(STORAGE_KEYS.CURRENCY_UNIT, action.payload);
    },
  },
});

export const {
  toggleSidebar,
  setMobileSidebarOpen,
  setThemeMode,
  toggleThemeMode,
  setLanguage,
  setCurrencyUnit,
} = uiSlice.actions;

export default uiSlice.reducer;
