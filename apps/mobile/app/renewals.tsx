import { filterRenewalsWithinDays, sumAmounts } from '@cansy/domain';
import { Ionicons } from '@expo/vector-icons';
import { openSubscriptionDetail } from '@/lib/navigation';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProviderLogo } from '@/components/ProviderLogo';
import { RenewalCountdownBadge } from '@/components/RenewalCountdownBadge';
import { QueryStateView } from '@/components/QueryStateView';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ScreenTitle } from '@/components/ui/Typography';
import { formatMoney, formatShortDate } from '@/lib/format';
import { useRenewals } from '@/lib/hooks/use-renewals';
import { t } from '@/lib/i18n';
import { typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

export default function RenewalsScreen() {
  const { colors } = useTheme();
  const { data, isPending, isError, refetch } = useRenewals();
  const styles = useThemedStyles((c) => ({
    safe: { flex: 1 },
    content: { padding: 20, paddingBottom: 40 },
    weekSummaryCard: {
      marginBottom: 20,
      paddingVertical: 16,
      paddingHorizontal: 18,
    },
    weekEyebrow: {
      fontSize: typography.label.fontSize,
      letterSpacing: typography.label.letterSpacing,
      textTransform: 'uppercase',
      color: c.inkTertiary,
      marginBottom: 4,
    },
    weekAmount: {
      fontSize: typography.h2.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
      fontVariant: ['tabular-nums'],
    },
    weekHint: {
      marginTop: 4,
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
    },
    totalSummary: {
      fontSize: typography.body.fontSize,
      color: c.inkSecondary,
      marginBottom: 16,
    },
    empty: { color: c.inkSecondary, marginTop: 8 },
    listCard: { paddingVertical: 4, paddingHorizontal: 8 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 4,
      gap: 10,
    },
    rowDivider: {
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },
    timeline: { width: 12, alignItems: 'center', alignSelf: 'stretch' },
    timelineDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: c.lavender,
      marginTop: 6,
    },
    timelineDotUrgent: { backgroundColor: c.warning },
    timelineLine: {
      flex: 1,
      width: 2,
      backgroundColor: c.lavenderSoft,
      marginTop: 4,
    },
    body: { flex: 1 },
    name: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
    },
    meta: { marginTop: 6 },
    dateCol: {
      alignItems: 'flex-end',
      minWidth: 52,
    },
    dateDay: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
      fontVariant: ['tabular-nums'],
    },
    amount: {
      fontSize: typography.bodyMedium.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
      fontVariant: ['tabular-nums'],
    },
  }));

  return (
    <AtmosphereBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ScreenHeader />
          <ScreenTitle subtitle={t.renewals.subtitle}>{t.renewals.title}</ScreenTitle>

          <QueryStateView
            isPending={isPending}
            isError={isError}
            data={data}
            onRetry={() => void refetch()}
          >
            {(renewals) => {
              if (renewals.items.length === 0) {
                return <Text style={styles.empty}>{t.renewals.empty}</Text>;
              }

              const thisWeekItems = filterRenewalsWithinDays(renewals.items, 7);
              const thisWeekTotal = sumAmounts(thisWeekItems);

              return (
                <>
                  {thisWeekItems.length > 0 ? (
                    <GlassCard style={styles.weekSummaryCard}>
                      <Text style={styles.weekEyebrow}>{t.renewals.weekSummaryEyebrow}</Text>
                      <Text style={styles.weekAmount}>{formatMoney(thisWeekTotal)}</Text>
                      <Text style={styles.weekHint}>
                        {t.renewals.weekSummaryHint.replace(
                          '{count}',
                          String(thisWeekItems.length),
                        )}
                      </Text>
                    </GlassCard>
                  ) : null}

                  <Text style={styles.totalSummary}>
                    {t.renewals.summary.replace(
                      '{amount}',
                      formatMoney(renewals.totalUpcomingAmount),
                    )}
                  </Text>

                  <GlassCard style={styles.listCard}>
                    {renewals.items.map((item, index) => {
                      const isLast = index === renewals.items.length - 1;
                      return (
                        <Pressable
                          key={item.subscriptionId}
                          onPress={() => openSubscriptionDetail(item.subscriptionId, 'renewals')}
                        >
                          <View style={[styles.row, !isLast && styles.rowDivider]}>
                            <View style={styles.timeline}>
                              <View
                                style={[
                                  styles.timelineDot,
                                  item.daysUntilRenewal <= 3 && styles.timelineDotUrgent,
                                ]}
                              />
                              {!isLast ? <View style={styles.timelineLine} /> : null}
                            </View>
                            <ProviderLogo
                              name={item.providerName}
                              slug={item.providerSlug}
                              logoUrl={item.providerLogoUrl}
                              size={44}
                            />
                            <View style={styles.body}>
                              <Text style={styles.name}>{item.providerName}</Text>
                              <View style={styles.meta}>
                                <RenewalCountdownBadge daysUntilRenewal={item.daysUntilRenewal} />
                              </View>
                            </View>
                            <View style={styles.dateCol}>
                              <Text style={styles.dateDay}>
                                {formatShortDate(item.nextRenewalDate)}
                              </Text>
                            </View>
                            <Text style={styles.amount}>
                              {formatMoney(item.amount, item.currency)}
                            </Text>
                            <Ionicons name="chevron-forward" size={16} color={colors.inkTertiary} />
                          </View>
                        </Pressable>
                      );
                    })}
                  </GlassCard>
                </>
              );
            }}
          </QueryStateView>
        </ScrollView>
      </SafeAreaView>
    </AtmosphereBackground>
  );
}
