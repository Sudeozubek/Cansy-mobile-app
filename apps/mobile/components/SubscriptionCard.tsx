import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getCountdownUrgency } from '@cansy/domain';
import type { SubscriptionPublic } from '@cansy/shared-types';
import { GlassCard } from '@/components/ui/GlassCard';
import { formatMoney, formatRenewalLabel } from '@/lib/format';
import { typography } from '@/lib/theme';
import { t } from '@/lib/i18n';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

interface SubscriptionCardProps {
  subscription: SubscriptionPublic;
  onPress?: () => void;
}

export function SubscriptionCard({ subscription, onPress }: SubscriptionCardProps) {
  const styles = useThemedStyles((c) => ({
    card: { marginBottom: 12 },
    cardCancelled: { opacity: 0.72 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    avatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: c.lavenderSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarCancelled: { backgroundColor: c.border },
    avatarText: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.indigo,
    },
    content: { flex: 1 },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
    name: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
    },
    badge: {
      fontSize: typography.label.fontSize,
      color: c.danger,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    textMuted: { color: c.inkTertiary },
    plan: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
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
      backgroundColor: c.lavenderSoft,
    },
    scoreBadgeText: {
      fontSize: typography.label.fontSize,
      fontWeight: '600',
      color: c.indigo,
      letterSpacing: 0.3,
    },
    amount: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
    },
  }));

  const { colors: palette } = useTheme();
  const isCancelled = subscription.status === 'cancelled';
  const urgency = getCountdownUrgency(subscription.daysUntilRenewal);
  const urgencyColor =
    urgency === 'danger'
      ? palette.danger
      : urgency === 'warning'
        ? palette.warning
        : palette.inkSecondary;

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
              {isCancelled ? <Text style={styles.badge}>{t.subscriptions.statusCancelled}</Text> : null}
            </View>
            {subscription.planName ? (
              <Text style={styles.plan}>{subscription.planName}</Text>
            ) : null}
            <Text
              style={[
                styles.renewal,
                { color: isCancelled ? palette.inkTertiary : urgencyColor },
              ]}
            >
              {isCancelled
                ? t.subscriptions.cancelledBadge
                : formatRenewalLabel(subscription.daysUntilRenewal)}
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
