import { useEffect } from 'react';
import { Appearance } from 'react-native';
import { useAppColorScheme } from '@/lib/use-app-color-scheme';
import { useAuthStore } from '@/store/auth-store';

/** Keep native modals, blur, and system chrome aligned with Cansy theme preference. */
export function NativeAppearanceSync() {
  const scheme = useAppColorScheme();
  const themePreference = useAuthStore((state) => state.user?.themePreference ?? 'system');

  useEffect(() => {
    if (themePreference === 'system') {
      Appearance.setColorScheme(null);
      return;
    }
    Appearance.setColorScheme(themePreference);
  }, [themePreference, scheme]);

  return null;
}
