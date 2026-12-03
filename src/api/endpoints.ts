export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    ME: '/auth/me',
    LOGOUT: '/auth/logout',
    CHANGE_PASSWORD: '/auth/change-password',
  },
  DASHBOARD: {
    SUMMARY: '/dashboard/summary',
  },
  USERS: {
    LIST: '/users',
    DETAIL: (id: string | number) => `/users/${id}`,
    STATUS: (id: string | number) => `/users/${id}/status`,
    IMPORT: '/users/import',
    BULK_STATUS: '/users/bulk-status',
    BULK_DELETE: '/users/bulk',
  },
  ROLES: {
    LIST: '/roles',
    DETAIL: (id: string | number) => `/roles/${id}`,
    STATUS: (id: string | number) => `/roles/${id}/status`,
  },
  PRODUCTS: {
    LIST: '/products',
    DETAIL: (id: string | number) => `/products/${id}`,
    STATUS: (id: string | number) => `/products/${id}/status`,
    IMPORT: '/products/import',
    BULK_STATUS: '/products/bulk-status',
    BULK_DELETE: '/products/bulk',
  },
  SALES: {
    LIST: '/sales',
    DETAIL: (id: string | number) => `/sales/${id}`,
    STATUS: (id: string | number) => `/sales/${id}/status`,
    VOID: (id: string | number) => `/sales/${id}/void`,
    IMPORT: '/sales/import',
  },
  TARGETS: {
    LIST: '/targets',
    DETAIL: (id: string | number) => `/targets/${id}`,
    STATUS: (id: string | number) => `/targets/${id}/status`,
  },
  ACTIVITY_LOGS: {
    LIST: '/activity-logs',
    DETAIL: (id: string | number) => `/activity-logs/${id}`,
  },
  REPORTS: {
    ANALYTICS: '/reports/analytics',
  },
  SETTINGS: {
    BASE: '/settings',
  },
  UPLOADS: {
    BASE: '/uploads',
    DOWNLOAD: (id: string) => `/uploads/${id}/download`,
    DELETE: (id: string) => `/uploads/${id}`,
  },
} as const;
