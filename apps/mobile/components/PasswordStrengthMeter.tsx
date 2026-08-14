import { assessPasswordStrength, type PasswordStrengthLevel } from '@cansy/domain';
import { Text, View } from 'react-native';
import { getT } from '@/lib/i18n';
import { typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

interface PasswordStrengthMeterProps {
  password: string;
}

const SEGMENT_COUNT = 4;

function levelLabel(level: PasswordStrengthLevel): string {
  const t = getT();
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

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const { colors } = useTheme();
  const result = assessPasswordStrength(password);
  const styles = useThemedStyles((c) => ({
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
      backgroundColor: c.border,
    },
    label: {
      fontSize: typography.caption.fontSize,
      fontWeight: '500',
    },
  }));

  if (result.level === 'empty') {
    return null;
  }

  const activeColor =
    result.level === 'weak'
      ? colors.danger
      : result.level === 'fair'
        ? colors.warning
        : result.level === 'good'
          ? colors.indigo
          : result.level === 'strong'
            ? colors.success
            : colors.inkTertiary;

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
