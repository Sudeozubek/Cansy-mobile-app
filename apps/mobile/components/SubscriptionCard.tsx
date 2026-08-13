import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getCountdownUrgency } from '@cansy/domain';
import type { SubscriptionPublic } from '@cansy/shared-types';
import { GlassCard } from '@/components/ui/GlassCard';
import { formatMoney, formatRenewalLabel } from '@/lib/format';
import { colors, typography } from '@/lib/theme';
import { t } from '@/lib/i18n';

interface SubscriptionCardProps {
  subscription: SubscriptionPublic;
  onPress?: () => void;
}

export function SubscriptionCard({ subscription, onPress }: SubscriptionCardProps) {
  const isCancelled = subscription.status === 'cancelled';
  const urgency = getCountdownUrgency(subscription.daysUntilRenewal);
  const urgencyColor =
    urgency === 'danger'
      ? colors.light.danger
      : urgency === 'warning'
        ? colors.light.warning
        : colors.light.inkSecondary;

  return (
    <Pressable onPress={onPress} disabled={!onPress}>
      <GlassCard style={[styles.card, isCancelled && styles.cardCancelled]}>
        <View style={styles.row}>
          <View style={[styles.avatar, isCancelled && styles.avatarCancelled]}>
            <Text style={[styles.avatarText, isCancelled && styles.textMuted]}>
              {subscription.providerName.slice(0, 1).toUpperCase()}
            </Text>
          </View>
          <View style={styles.content}>
            <View style={styles.nameRow}>
              <Text style={[styles.name, isCancelled && styles.textMuted]}>
                {subscription.providerName}
              </Text>
              {isCancelled ? (
                <Text style={styles.badge}>{t.subscriptions.statusCancelled}</Text>
              ) : null}
            </View>
            {subscription.planName ? (
              <Text style={styles.plan}>{subscription.planName}</Text>
            ) : null}
            <Text style={[styles.renewal, { color: isCancelled ? colors.light.inkTertiary : urgencyColor }]}>
              {isCancelled ? t.subscriptions.cancelledBadge : formatRenewalLabel(subscription.daysUntilRenewal)}
            </Text>
            {!isCancelled && subscription.cansScore != null ? (
              <View style={styles.scoreBadge}>
                <Text style={styles.scoreBadgeText}>
                  {t.subscriptions.scoreBadge.replace('{score}', String(subscription.cansScore))}
                </Text>
              </View>
            ) : null}
          </View>
          <Text style={[styles.amount, isCancelled && styles.textMuted]}>
            {formatMoney(subscription.amount, subscription.currency)}
          </Text>
        </View>
      </GlassCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12 },
  cardCancelled: { opacity: 0.72 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.light.lavenderSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCancelled: { backgroundColor: colors.light.border },
  avatarText: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.light.indigo,
  },
  content: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  name: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
  },
  badge: {
    fontSize: typography.label.fontSize,
    color: colors.light.danger,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  textMuted: { color: colors.light.inkTertiary },
  plan: {
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
    marginTop: 2,
  },
  renewal: {
    fontSize: typography.caption.fontSize,
    marginTop: 4,
  },
  scoreBadge: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: colors.light.lavenderSoft,
  },
  scoreBadgeText: {
    fontSize: typography.label.fontSize,
    fontWeight: '600',
    color: colors.light.indigo,
    letterSpacing: 0.3,
  },
  amount: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
  },
});
