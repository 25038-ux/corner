import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import fr from './fr.json';
import ar from './ar.json';

const applyDocumentLanguage = (language: string): void => {
  if (typeof document === 'undefined') return;
  const base = language.split('-')[0];
  document.documentElement.lang = base;
  document.documentElement.dir = base === 'ar' ? 'rtl' : 'ltr';
};

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      fr: { translation: fr },
      ar: { translation: ar },
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'fr', 'ar'],
    load: 'languageOnly',
    nonExplicitSupportedLngs: true,
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'hangout.locale',
      caches: ['localStorage'],
    },
  })
  .then(() => applyDocumentLanguage(i18n.resolvedLanguage ?? 'en'));

i18n.on('languageChanged', applyDocumentLanguage);

export default i18n;
