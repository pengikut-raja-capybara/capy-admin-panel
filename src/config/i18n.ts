import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { themeConfig, type LanguageCode } from '@/config/themeConfig';
import enTranslation from '@/locales/en/translation.json';
import idTranslation from '@/locales/id/translation.json';
import { setDayjsLocale } from '@/utils/date';

i18n.use(initReactI18next).init({
  resources: {
    id: { translation: idTranslation },
    en: { translation: enTranslation },
  },
  lng: themeConfig.defaultLanguage,
  fallbackLng: 'id',
  interpolation: {
    escapeValue: false,
  },
});

export async function changeAppLanguage(lang: LanguageCode): Promise<void> {
  await i18n.changeLanguage(lang);
  setDayjsLocale(lang);
}

export default i18n;
