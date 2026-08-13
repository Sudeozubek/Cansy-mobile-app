import { BlurView } from 'expo-blur';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { glass, radius } from '@/lib/theme';
import { useAppColorScheme } from '@/lib/use-app-color-scheme';

interface GlassCardProps extends ViewProps {
  children: React.ReactNode;
  contentPadding?: number;
}

export function GlassCard({ children, style, contentPadding = 16, ...props }: GlassCardProps) {
  const scheme = useAppColorScheme();
  const glassStyle = glass[scheme];

  return (
    <View
      style={[
        styles.shadow,
        {
          borderRadius: radius.lg,
          overflow: 'hidden',
          borderWidth: glassStyle.borderWidth,
          borderColor: glassStyle.borderColor,
          alignSelf: 'stretch',
        },
        style,
      ]}
      {...props}
    >
      <BlurView intensity={scheme === 'dark' ? 28 : 24} tint={scheme}>
        <View style={[styles.inner, { padding: contentPadding, backgroundColor: glassStyle.backgroundColor }]}>
          {children}
        </View>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 2,
  },
  inner: {},
});
