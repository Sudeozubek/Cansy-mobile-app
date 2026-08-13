import { View, type ViewProps } from 'react-native';
import { colors as colorTokens } from '@/lib/theme';
import { useAppColorScheme } from '@/lib/use-app-color-scheme';

export function AtmosphereBackground({ style, ...props }: ViewProps) {
  const scheme = useAppColorScheme();
  const palette = colorTokens[scheme];

  return (
    <View
      style={[{ flex: 1, backgroundColor: palette.bg, overflow: 'hidden' }, style]}
      {...props}
    >
      <View
        style={{
          position: 'absolute',
          top: -80,
          right: -60,
          width: 260,
          height: 260,
          borderRadius: 130,
          backgroundColor: palette.atmosphereIndigo,
        }}
      />
      <View
        style={{
          position: 'absolute',
          bottom: 120,
          left: -80,
          width: 220,
          height: 220,
          borderRadius: 110,
          backgroundColor: palette.atmosphereLavender,
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: '40%',
          left: '30%',
          width: 180,
          height: 180,
          borderRadius: 90,
          backgroundColor: palette.atmosphereCyan,
        }}
      />
      {props.children}
    </View>
  );
}
