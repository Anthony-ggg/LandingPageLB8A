import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import esTranslations from '@/locales/es/translation.json';
import enTranslations from '@/locales/en/translation.json';

const savedLanguage = localStorage.getItem('jossbell-lang') || navigator.language?.startsWith('es') ? 'es' : 'en';

i18n.use(initReactI18next).init({
  resources: {
    es: { translation: esTranslations },
    en: { translation: enTranslations },
  },
  lng: savedLanguage || 'es',
  fallbackLng: 'es',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
