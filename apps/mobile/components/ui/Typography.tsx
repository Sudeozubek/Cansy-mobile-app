import { StyleSheet, Text, View } from 'react-native';
import { colors, typography } from '@/lib/theme';

interface SectionLabelProps {
  children: string;
}

export function SectionLabel({ children }: SectionLabelProps) {
  return <Text style={styles.label}>{children}</Text>;
}

const styles = StyleSheet.create({
  label: {
    fontSize: typography.label.fontSize,
    lineHeight: typography.label.lineHeight,
    letterSpacing: typography.label.letterSpacing,
    fontWeight: '600',
    color: colors.light.inkTertiary,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
});

interface ScreenTitleProps {
  children: string;
  subtitle?: string;
}

export function ScreenTitle({ children, subtitle }: ScreenTitleProps) {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={titleStyles.title}>{children}</Text>
      {subtitle ? <Text style={titleStyles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const titleStyles = StyleSheet.create({
  title: {
    fontSize: typography.h1.fontSize,
    lineHeight: typography.h1.lineHeight,
    fontWeight: '600',
    color: colors.light.inkNavy,
    letterSpacing: typography.h1.letterSpacing,
  },
  subtitle: {
    marginTop: 6,
    fontSize: typography.body.fontSize,
    color: colors.light.inkSecondary,
  },
});
