import { StyleSheet, Text, View } from 'react-native';
import { typography } from '@/lib/theme';
import { useThemedStyles } from '@/lib/use-theme';

interface SectionLabelProps {
  children: string;
}

export function SectionLabel({ children }: SectionLabelProps) {
  const styles = useThemedStyles((c) => ({
    label: {
      fontSize: typography.label.fontSize,
      lineHeight: typography.label.lineHeight,
      letterSpacing: typography.label.letterSpacing,
      fontWeight: '600',
      color: c.inkTertiary,
      textTransform: 'uppercase',
      marginBottom: 8,
    },
  }));

  return <Text style={styles.label}>{children}</Text>;
}

interface ScreenTitleProps {
  children: string;
  subtitle?: string;
}

export function ScreenTitle({ children, subtitle }: ScreenTitleProps) {
  const styles = useThemedStyles((c) => ({
    title: {
      fontSize: typography.h1.fontSize,
      lineHeight: typography.h1.lineHeight,
      fontWeight: '600',
      color: c.inkNavy,
      letterSpacing: typography.h1.letterSpacing,
    },
    subtitle: {
      marginTop: 6,
      fontSize: typography.body.fontSize,
      color: c.inkSecondary,
    },
  }));

  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={styles.title}>{children}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}
