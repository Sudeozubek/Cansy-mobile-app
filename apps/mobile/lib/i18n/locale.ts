export type AppLocale = 'tr' | 'en';

/** Default UI locale — Turkish per product spec. */
export const defaultLocale: AppLocale = 'tr';

export const APP_LOCALES: AppLocale[] = ['tr', 'en'];

export function isAppLocale(value: string | null | undefined): value is AppLocale {
  return value === 'tr' || value === 'en';
}
