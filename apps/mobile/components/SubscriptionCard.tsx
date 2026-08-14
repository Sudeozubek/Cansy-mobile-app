import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { SubscriptionPublic } from '@cansy/shared-types';
import { ProviderLogo } from '@/components/ProviderLogo';
import { RenewalCountdownBadge } from '@/components/RenewalCountdownBadge';
import { formatMoney } from '@/lib/format';
import { typography } from '@/lib/theme';
import { t } from '@/lib/i18n';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

interface SubscriptionCardProps {
  subscription: SubscriptionPublic;
  onPress?: () => void;
  showDivider?: boolean;
}

export function SubscriptionCard({
  subscription,
  onPress,
  showDivider = true,
}: SubscriptionCardProps) {
  const styles = useThemedStyles((c) => ({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      borderBottomWidth: showDivider ? 1 : 0,
      borderBottomColor: c.border,
    },
    rowCancelled: { opacity: 0.72 },
    content: { flex: 1 },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
    name: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
    },
    textMuted: { color: c.inkTertiary },
    plan: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      marginTop: 2,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 6,
    },
    scoreBadge: {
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
    amountCol: {
      alignItems: 'flex-end',
      gap: 2,
    },
    amount: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
      fontVariant: ['tabular-nums'],
    },
    statusBadge: {
      fontSize: typography.label.fontSize,
      color: c.danger,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
  }));

  const isCancelled = subscription.status === 'cancelled';
  const { colors } = useTheme();

  return (
    <Pressable onPress={onPress} disabled={!onPress}>
      <View style={[styles.row, isCancelled && styles.rowCancelled]}>
        <ProviderLogo
          name={subscription.providerName}
          slug={subscription.providerSlug}
          logoUrl={subscription.providerLogoUrl}
          size={44}
          muted={isCancelled}
        />
        <View style={styles.content}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, isCancelled && styles.textMuted]}>
              {subscription.providerName}
            </Text>
            {isCancelled ? (
              <Text style={styles.statusBadge}>{t.subscriptions.statusCancelled}</Text>
            ) : null}
          </View>
          {subscription.planName ? (
            <Text style={styles.plan}>{subscription.planName}</Text>
          ) : null}
          <View style={styles.metaRow}>
            <RenewalCountdownBadge
              daysUntilRenewal={subscription.daysUntilRenewal}
              cancelled={isCancelled}
            />
            {!isCancelled && subscription.cansScore != null ? (
              <View style={styles.scoreBadge}>
                <Text style={styles.scoreBadgeText}>
                  {t.subscriptions.scoreBadge.replace('{score}', String(subscription.cansScore))}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
        <View style={styles.amountCol}>
          <Text style={[styles.amount, isCancelled && styles.textMuted]}>
            {formatMoney(subscription.amount, subscription.currency)}
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.inkTertiary} />
        </View>
      </View>
    </Pressable>
  );
}
