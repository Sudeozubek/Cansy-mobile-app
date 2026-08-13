import { useColorScheme } from 'react-native';
import type { ThemePreference } from '@cansy/shared-types';
import { useAuthStore } from '@/store/auth-store';

export type AppColorScheme = 'light' | 'dark';

export function useAppColorScheme(): AppColorScheme {
  const systemScheme = useColorScheme();
  const themePreference = useAuthStore((state) => state.user?.themePreference ?? 'system');

  if (themePreference === 'light') return 'light';
  if (themePreference === 'dark') return 'dark';
  return systemScheme === 'dark' ? 'dark' : 'light';
}

export function themePreferenceLabel(preference: ThemePreference): string {
  switch (preference) {
    case 'system':
      return 'Sistem';
    case 'light':
      return 'Açık';
    case 'dark':
      return 'Koyu';
  }
}
