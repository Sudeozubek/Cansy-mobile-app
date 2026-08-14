import { useLocaleStore } from '@/store/locale-store';
import { translations, type AppLocale, type TranslationKey } from './index';

export function useTranslation(): {
  locale: AppLocale;
  setLocale: (locale: AppLocale) => Promise<void>;
  t: TranslationKey;
} {
  const locale = useLocaleStore((state) => state.locale);
  const setLocale = useLocaleStore((state) => state.setLocale);

  return {
    locale,
    setLocale,
    t: translations[locale],
  };
}
