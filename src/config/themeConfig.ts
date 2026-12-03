export type ThemeMode = 'light' | 'dark';
export type LanguageCode = 'id' | 'en';
export type CurrencyUnit = 'full' | 'thousand' | 'million' | 'billion';
export type DataLimit = 100 | 300 | 500 | 1000 | 5000 | 'ALL';

export const themeConfig = {
  appName: 'Capy Admin Panel',
  defaultThemeMode: 'light' as ThemeMode,
  defaultLanguage: 'id' as LanguageCode,
  defaultCurrencyUnit: 'million' as CurrencyUnit,
  colors: {
    primary: '#0f766e',
    primaryHover: '#115e59',
    secondary: '#334155',
    accent: '#0284c7',
    success: '#059669',
    warning: '#d97706',
    danger: '#e11d48',
    light: {
      background: '#e6ebe9',
      surface: '#f5f7f6',
      textMain: '#1e293b',
      textMuted: '#526071',
      border: '#d2dbd8',
    },
    dark: {
      background: '#0c111d',
      surface: '#151c2c',
      textMain: '#f8fafc',
      textMuted: '#94a3b8',
      border: '#1e293b',
    },
  },
  chartColors: ['#0f766e', '#0284c7', '#d97706', '#4f46e5', '#e11d48'] as const,
  grid: {
    rowHeight: 36,
    headerHeight: 40,
  },
  paginationLimits: [100, 300, 500, 1000, 5000, 'ALL'] as const,
} as const;
