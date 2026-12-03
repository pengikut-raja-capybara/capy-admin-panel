import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { changeAppLanguage } from '@/config/i18n';
import {
  themeConfig,
  type CurrencyUnit,
  type LanguageCode,
  type ThemeMode,
} from '@/config/themeConfig';
import { authService } from '@/features/auth/authService';
import type { AuthState, LoginPayload } from '@/features/auth/authTypes';
import { setCurrencyUnit, setLanguage, setThemeMode } from '@/features/ui/uiSlice';
import { STORAGE_KEYS, storage } from '@/utils/storage';

const initialState: AuthState = {
  user: null,
  token: null,
  isInitialized: false,
  isLoading: false,
  error: null,
};

export const initializeAuth = createAsyncThunk(
  'auth/initialize',
  async (_, { dispatch }) => {
    const [session, savedTheme, savedLang, savedCurrencyUnit] = await Promise.all([
      authService.restoreSession(),
      storage.getItem<ThemeMode>(STORAGE_KEYS.THEME_MODE),
      storage.getItem<LanguageCode>(STORAGE_KEYS.LANGUAGE),
      storage.getItem<CurrencyUnit>(STORAGE_KEYS.CURRENCY_UNIT),
    ]);

    const resolvedTheme = savedTheme ?? themeConfig.defaultThemeMode;
    const resolvedLang = savedLang ?? themeConfig.defaultLanguage;
    const resolvedCurrencyUnit = savedCurrencyUnit ?? themeConfig.defaultCurrencyUnit;

    dispatch(setThemeMode(resolvedTheme));
    dispatch(setLanguage(resolvedLang));
    dispatch(setCurrencyUnit(resolvedCurrencyUnit));
    await changeAppLanguage(resolvedLang);

    return session;
  },
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (payload: LoginPayload, { rejectWithValue }) => {
    try {
      return await authService.login(payload);
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Login failed');
    }
  },
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await authService.logout();
});

export const changePassword = createAsyncThunk(
  'auth/changePassword',
  async (payload: { currentPassword: string; newPassword: string }) => {
    await authService.changePassword(payload);
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isInitialized = true;
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.isInitialized = true;
      })
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? 'Login failed';
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
      });
  },
});

export default authSlice.reducer;
