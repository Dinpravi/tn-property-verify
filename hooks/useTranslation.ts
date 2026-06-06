import { translations, TranslationKey, Language } from '../constants/translations';
import { useLanguage } from '../stores/authStore';

export function useTranslation() {
  const lang = useLanguage() as Language;
  const t = (key: TranslationKey): string => translations[lang]?.[key] ?? translations.en[key] ?? key;
  return { t, lang };
}
