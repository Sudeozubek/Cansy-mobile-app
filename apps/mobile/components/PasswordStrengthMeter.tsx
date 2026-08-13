import { assessPasswordStrength, type PasswordStrengthLevel } from '@cansy/domain';
import { StyleSheet, Text, View } from 'react-native';
import { t } from '@/lib/i18n';
import { colors, typography } from '@/lib/theme';

interface PasswordStrengthMeterProps {
  password: string;
}

const SEGMENT_COUNT = 4;

function levelLabel(level: PasswordStrengthLevel): string {
  switch (level) {
    case 'empty':
      return t.auth.passwordStrength.empty;
    case 'weak':
      return t.auth.passwordStrength.weak;
    case 'fair':
      return t.auth.passwordStrength.fair;
    case 'good':
      return t.auth.passwordStrength.good;
    case 'strong':
      return t.auth.passwordStrength.strong;
  }
}

function levelColor(level: PasswordStrengthLevel): string {
  switch (level) {
    case 'empty':
      return colors.light.inkTertiary;
    case 'weak':
      return colors.light.danger;
    case 'fair':
      return colors.light.warning;
    case 'good':
      return colors.light.indigo;
    case 'strong':
      return colors.light.success;
  }
}

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const result = assessPasswordStrength(password);
  if (result.level === 'empty') {
    return null;
  }

  const activeColor = levelColor(result.level);

  return (
    <View style={styles.wrap}>
      <View style={styles.barRow}>
        {Array.from({ length: SEGMENT_COUNT }, (_, index) => (
          <View
            key={index}
            style={[
              styles.segment,
              index < result.score && { backgroundColor: activeColor },
            ]}
          />
        ))}
      </View>
      <Text style={[styles.label, { color: activeColor }]}>{levelLabel(result.level)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: -6,
    marginBottom: 14,
  },
  barRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.light.border,
  },
  label: {
    fontSize: typography.caption.fontSize,
    fontWeight: '500',
  },
});
