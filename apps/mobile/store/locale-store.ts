import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { defaultLocale, isAppLocale, type AppLocale } from '@/lib/i18n/locale';

const LOCALE_KEY = 'cansy.locale';

interface LocaleState {
  locale: AppLocale;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setLocale: (locale: AppLocale) => Promise<void>;
}

export const useLocaleStore = create<LocaleState>((set) => ({
  locale: defaultLocale,
  isHydrated: false,

  hydrate: async () => {
    try {
      const stored = await SecureStore.getItemAsync(LOCALE_KEY);
      if (isAppLocale(stored)) {
        set({ locale: stored, isHydrated: true });
        return;
      }
    } catch {
      // SecureStore unavailable — keep default
    }
    set({ isHydrated: true });
  },

  setLocale: async (locale) => {
    await SecureStore.setItemAsync(LOCALE_KEY, locale);
    set({ locale });
  },
}));
