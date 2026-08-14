import { BlurView } from 'expo-blur';
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { glass, radius } from '@/lib/theme';
import { useAppColorScheme } from '@/lib/use-app-color-scheme';

interface GlassCardProps extends ViewProps {
  children: React.ReactNode;
  contentPadding?: number;
}

function resolveCornerRadius(style: StyleProp<ViewStyle>): number {
  const flat = StyleSheet.flatten(style);
  return typeof flat?.borderRadius === 'number' ? flat.borderRadius : radius.lg;
}

export function GlassCard({ children, style, contentPadding = 16, ...props }: GlassCardProps) {
  const scheme = useAppColorScheme();
  const glassStyle = glass[scheme];
  const cornerRadius = resolveCornerRadius(style);

  return (
    <View
      style={[
        styles.shadow,
        {
          borderRadius: cornerRadius,
          overflow: 'hidden',
          borderWidth: glassStyle.borderWidth,
          borderColor: glassStyle.borderColor,
          alignSelf: 'stretch',
          shadowOpacity: scheme === 'light' ? 0.08 : 0.06,
        },
        style,
      ]}
      {...props}
    >
      <BlurView
        intensity={scheme === 'dark' ? 28 : 24}
        tint={scheme}
        style={[StyleSheet.absoluteFillObject, styles.blurLayer, { borderRadius: cornerRadius }]}
      />
      <View
        style={[
          styles.content,
          {
            padding: contentPadding,
            backgroundColor: glassStyle.backgroundColor,
            borderRadius: cornerRadius,
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 16,
    elevation: 2,
  },
  blurLayer: {
    overflow: 'hidden',
  },
  content: {
    alignSelf: 'stretch',
    overflow: 'hidden',
  },
});
