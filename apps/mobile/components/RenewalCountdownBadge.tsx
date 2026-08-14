import { Text, View } from 'react-native';
import { getCountdownUrgency } from '@cansy/domain';
import { formatRenewalLabel } from '@/lib/format';
import { useTranslation } from '@/lib/i18n/use-translation';
import { typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

interface RenewalCountdownBadgeProps {
  daysUntilRenewal: number;
  cancelled?: boolean;
}

export function RenewalCountdownBadge({
  daysUntilRenewal,
  cancelled = false,
}: RenewalCountdownBadgeProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles((c) => ({
    neutral: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
    },
    cancelled: {
      fontSize: typography.label.fontSize,
      color: c.danger,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    badge: {
      alignSelf: 'flex-start',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 10,
    },
    badgeText: {
      fontSize: typography.caption.fontSize,
      fontWeight: '600',
    },
  }));

  if (cancelled) {
    return <Text style={styles.cancelled}>{t.subscriptions.cancelledBadge}</Text>;
  }

  const urgency = getCountdownUrgency(daysUntilRenewal);
  const label = formatRenewalLabel(daysUntilRenewal);

  if (urgency === 'neutral') {
    return <Text style={styles.neutral}>{label}</Text>;
  }

  const backgroundColor = urgency === 'danger' ? colors.dangerSoft : colors.warningSoft;
  const color = urgency === 'danger' ? colors.danger : colors.warning;

  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}
