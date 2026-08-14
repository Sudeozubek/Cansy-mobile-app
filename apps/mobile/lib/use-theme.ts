import { useMemo } from 'react';
import type { ImageStyle, TextStyle, ViewStyle } from 'react-native';
import { StyleSheet } from 'react-native';
import { useTheme, type ThemeColors } from '@/lib/theme-context';
import type { AppColorScheme } from '@/lib/use-app-color-scheme';

export { useTheme, type ThemeColors } from '@/lib/theme-context';
export { useBottomTabInset } from '@/lib/tab-bar';

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

export function useThemedStyles<T extends NamedStyles<T>>(
  factory: (palette: ThemeColors, scheme: AppColorScheme) => T,
): T {
  const { colors: palette, scheme } = useTheme();
  return useMemo(() => StyleSheet.create(factory(palette, scheme)), [factory, palette, scheme]);
}
