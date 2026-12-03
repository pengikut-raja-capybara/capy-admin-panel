import localforage from 'localforage';

localforage.config({
  name: 'CapyAdminPanel',
  storeName: 'admin_store',
});

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  AUTH_USER: 'auth_user',
  THEME_MODE: 'ui_theme_mode',
  LANGUAGE: 'ui_language',
  TABLE_LIMIT: 'ui_table_limit',
  CURRENCY_UNIT: 'ui_currency_unit',
  DEVICE_ID: 'ui_device_id',
} as const;

export const storage = {
  async getItem<T>(key: string): Promise<T | null> {
    return localforage.getItem<T>(key);
  },
  async setItem<T>(key: string, value: T): Promise<T> {
    return localforage.setItem<T>(key, value);
  },
  async removeItem(key: string): Promise<void> {
    return localforage.removeItem(key);
  },
  async clear(): Promise<void> {
    return localforage.clear();
  },
};
