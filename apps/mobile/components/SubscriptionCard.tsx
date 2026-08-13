import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getCountdownUrgency } from '@cansy/domain';
import type { SubscriptionPublic } from '@cansy/shared-types';
import { GlassCard } from '@/components/ui/GlassCard';
import { formatMoney, formatRenewalLabel } from '@/lib/format';
import { colors, typography } from '@/lib/theme';

interface SubscriptionCardProps {
  subscription: SubscriptionPublic;
  onPress?: () => void;
}

export function SubscriptionCard({ subscription, onPress }: SubscriptionCardProps) {
  const urgency = getCountdownUrgency(subscription.daysUntilRenewal);
  const urgencyColor =
    urgency === 'danger'
      ? colors.light.danger
      : urgency === 'warning'
        ? colors.light.warning
        : colors.light.inkSecondary;

  return (
    <Pressable onPress={onPress} disabled={!onPress}>
      <GlassCard style={styles.card}>
        <View style={styles.row}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {subscription.providerName.slice(0, 1).toUpperCase()}
            </Text>
          </View>
          <View style={styles.content}>
            <Text style={styles.name}>{subscription.providerName}</Text>
            {subscription.planName ? (
              <Text style={styles.plan}>{subscription.planName}</Text>
            ) : null}
            <Text style={[styles.renewal, { color: urgencyColor }]}>
              {formatRenewalLabel(subscription.daysUntilRenewal)}
            </Text>
          </View>
          <Text style={styles.amount}>
            {formatMoney(subscription.amount, subscription.currency)}
          </Text>
        </View>
      </GlassCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.light.lavenderSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.light.indigo,
  },
  content: { flex: 1 },
  name: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
  },
  plan: {
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
    marginTop: 2,
  },
  renewal: {
    fontSize: typography.caption.fontSize,
    marginTop: 4,
  },
  amount: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
  },
});
