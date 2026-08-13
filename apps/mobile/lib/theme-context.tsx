import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from 'react';
import { colors as colorTokens, glass as glassTokens } from '../../../design/theme';
import { useAppColorScheme, type AppColorScheme } from '@/lib/use-app-color-scheme';

export type ThemeColors = (typeof colorTokens)['light'] | (typeof colorTokens)['dark'];

interface ThemeContextValue {
  scheme: AppColorScheme;
  colors: ThemeColors;
  glass: (typeof glassTokens)['light'] | (typeof glassTokens)['dark'];
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const scheme = useAppColorScheme();
  const value = useMemo<ThemeContextValue>(
    () => ({
      scheme,
      colors: colorTokens[scheme],
      glass: glassTokens[scheme],
      isDark: scheme === 'dark',
    }),
    [scheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return value;
}
