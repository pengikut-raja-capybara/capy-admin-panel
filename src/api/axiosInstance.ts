import FingerprintJS from '@fingerprintjs/fingerprintjs';
import axios, { type AxiosError } from 'axios';
import i18n from '@/config/i18n';
import { alertError, toastError } from '@/utils/alert';
import { STORAGE_KEYS, storage } from '@/utils/storage';

export interface ApiEnvelope<T, M = Record<string, unknown>> {
  success: boolean;
  message: string;
  data: T;
  meta?: M;
}

export interface ApiValidationErrorItem {
  row?: number;
  field?: string;
  message: string;
}

export interface ApiErrorPayload {
  success?: false;
  message?: string;
  errors?: ApiValidationErrorItem[];
}

export function extractApiErrorMessage(err: unknown, fallback = 'Request failed'): string {
  const axiosErr = err as AxiosError<ApiErrorPayload>;
  const data = axiosErr.response?.data;
  if (data?.errors && data.errors.length > 0) {
    const first = data.errors[0];
    return first.field ? `${first.field}: ${first.message}` : first.message;
  }
  if (data?.message) return data.message;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

let visitorIdPromise: Promise<string> | null = null;

async function getVisitorId(): Promise<string> {
  if (visitorIdPromise) return visitorIdPromise;

  visitorIdPromise = (async () => {
    try {
      const fp = await FingerprintJS.load();
      const result = await fp.get();
      await storage.setItem(STORAGE_KEYS.DEVICE_ID, result.visitorId);
      return result.visitorId;
    } catch {
      const cached = await storage.getItem<string>(STORAGE_KEYS.DEVICE_ID);
      if (cached) return cached;
      const fallback =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? `web_${crypto.randomUUID().replace(/-/g, '')}`
          : `web_${Date.now()}`;
      await storage.setItem(STORAGE_KEYS.DEVICE_ID, fallback);
      return fallback;
    }
  })();

  return visitorIdPromise;
}

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  async (config) => {
    const [token, lang, deviceId] = await Promise.all([
      storage.getItem<string>(STORAGE_KEYS.AUTH_TOKEN),
      storage.getItem<string>(STORAGE_KEYS.LANGUAGE),
      getVisitorId(),
    ]);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    config.headers['Accept-Language'] = lang || 'id';
    config.headers['X-Device-Id'] = deviceId;

    return config;
  },
  (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorPayload>) => {
    const status = error.response?.status;
    const isLoginEndpoint = error.config?.url?.includes('/auth/login');

    if (status === 401 && !isLoginEndpoint) {
      await storage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      await storage.removeItem(STORAGE_KEYS.AUTH_USER);
      await alertError(i18n.t('auth.sessionExpired'));
      if (window.location.pathname !== '/auth/login') {
        window.location.href = '/auth/login';
      }
    } else if (status === 403) {
      await toastError(error.response?.data?.message || i18n.t('errors.forbidden'));
    } else if (status === 422 || status === 409) {
      await toastError(extractApiErrorMessage(error));
    } else if (status !== undefined && status >= 500) {
      await toastError(i18n.t('errors.serverError'));
    } else if (!error.response) {
      await toastError(i18n.t('errors.networkError'));
    }

    return Promise.reject(error);
  },
);
