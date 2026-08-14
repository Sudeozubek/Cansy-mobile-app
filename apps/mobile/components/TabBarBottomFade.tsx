import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useTabBarBottomOffset } from '@/lib/tab-bar';
import { useTheme } from '@/lib/use-theme';

/** Extra fade above the floating tab bar so scroll content does not show through glass. */
const FADE_EXTENSION = 32;

export function TabBarBottomFade() {
  const { colors, isDark } = useTheme();
  const tabBarOffset = useTabBarBottomOffset();
  const gradientId = useId().replace(/:/g, '');
  const height = tabBarOffset + FADE_EXTENSION;

  return (
    <View pointerEvents="none" style={[styles.root, { height }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={colors.bg} stopOpacity="0" />
            <Stop offset="45%" stopColor={colors.bg} stopOpacity={isDark ? 0.78 : 0.85} />
            <Stop offset="100%" stopColor={colors.bg} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${gradientId})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 900,
  },
});
