import { useMemo } from 'react';
import type { ImageStyle, TextStyle, ViewStyle } from 'react-native';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_BAR_HEIGHT } from '@/lib/tab-bar';
import { useTheme, type ThemeColors } from '@/lib/theme-context';
import type { AppColorScheme } from '@/lib/use-app-color-scheme';

export { useTheme, type ThemeColors } from '@/lib/theme-context';

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

export function useThemedStyles<T extends NamedStyles<T>>(
  factory: (palette: ThemeColors, scheme: AppColorScheme) => T,
): T {
  const { colors: palette, scheme } = useTheme();
  return useMemo(() => StyleSheet.create(factory(palette, scheme)), [factory, palette, scheme]);
}

/** Space for floating tab bar + home indicator. */
export function useBottomTabInset(): number {
  const insets = useSafeAreaInsets();
  return TAB_BAR_HEIGHT + Math.max(insets.bottom, 12) + 20;
}
