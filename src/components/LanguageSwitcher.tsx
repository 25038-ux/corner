import { useTranslation } from 'react-i18next';
import { Languages } from 'lucide-react';

const languages = [
  { id: 'en', labelKey: 'language.en' },
  { id: 'fr', labelKey: 'language.fr' },
  { id: 'ar', labelKey: 'language.ar' },
] as const;

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const current = i18n.resolvedLanguage?.split('-')[0] ?? 'en';
  return <label className="language-select">
    <Languages aria-hidden="true" />
    <span className="sr-only">{t('nav.language')}</span>
    <select aria-label={t('nav.language')} value={current} onChange={event => void i18n.changeLanguage(event.target.value)}>
      {languages.map(({ id, labelKey }) => <option value={id} key={id}>{t(labelKey)}</option>)}
    </select>
  </label>;
}
