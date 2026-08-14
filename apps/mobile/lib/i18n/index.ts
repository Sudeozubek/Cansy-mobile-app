import { en } from './en';
import { tr } from './tr';

export type AppLocale = 'tr' | 'en';

/** Default UI locale — Turkish per product spec. */
export const defaultLocale: AppLocale = 'tr';

export const t = tr;

export const translations = {
  tr,
  en,
} as const;

export type TranslationKey = typeof tr;