import { en } from './en';
import { tr } from './tr';
import { type AppLocale, defaultLocale } from './locale';
import { useLocaleStore } from '@/store/locale-store';

export type { AppLocale } from './locale';
export { APP_LOCALES, defaultLocale, isAppLocale } from './locale';

export const translations = {
  tr,
  en,
} as const;

export type TranslationKey = (typeof translations)[AppLocale];

export function getLocale(): AppLocale {
  return useLocaleStore.getState().locale;
}

export function getT(): TranslationKey {
  return translations[getLocale()];
}
