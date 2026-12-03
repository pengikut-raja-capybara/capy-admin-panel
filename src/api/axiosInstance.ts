import axios, { type AxiosError } from 'axios';
import i18n from '@/config/i18n';
import { alertError, toastError } from '@/utils/alert';
import { STORAGE_KEYS, storage } from '@/utils/storage';

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  async (config) => {
    const token = await storage.getItem<string>(STORAGE_KEYS.AUTH_TOKEN);
    const lang = await storage.getItem<string>(STORAGE_KEYS.LANGUAGE);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    config.headers['Accept-Language'] = lang || 'id';

    return config;
  },
  (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status;

    if (status === 401) {
      await storage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      await storage.removeItem(STORAGE_KEYS.AUTH_USER);
      await alertError(i18n.t('auth.sessionExpired'));
      if (window.location.pathname !== '/auth/login') {
        window.location.href = '/auth/login';
      }
    } else if (status === 403) {
      await toastError(i18n.t('errors.forbidden'));
    } else if (status !== undefined && status >= 500) {
      await toastError(i18n.t('errors.serverError'));
    } else if (!error.response) {
      await toastError(i18n.t('errors.networkError'));
    }

    return Promise.reject(error);
  },
);
