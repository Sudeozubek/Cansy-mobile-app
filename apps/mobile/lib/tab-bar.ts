import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Must match `TAB_BAR_HEIGHT` in `app/(tabs)/_layout.tsx`. */
export const TAB_BAR_HEIGHT = 68;

/** Horizontal screen padding — tab bar and cards align to this. */
export const SCREEN_HORIZONTAL_PADDING = 20;

/** Space between scroll content and the floating tab bar. */
export const TAB_BAR_CONTENT_GAP = 10;

/** Breathing room between sheet content and home indicator. */
export const SHEET_BOTTOM_PADDING = 16;

export function getTabBarBottomOffset(bottomInset: number): number {
  return TAB_BAR_HEIGHT + Math.max(bottomInset, 12);
}

/** Bottom padding for tab screens — clears floating tab bar + small gap. */
export function useBottomTabInset(): number {
  const insets = useSafeAreaInsets();
  return getTabBarBottomOffset(insets.bottom) + TAB_BAR_CONTENT_GAP;
}

export function useTabBarBottomOffset(): number {
  const insets = useSafeAreaInsets();
  return getTabBarBottomOffset(insets.bottom);
}

export function useSheetBottomPadding(): number {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom, SHEET_BOTTOM_PADDING) + SHEET_BOTTOM_PADDING;
}
