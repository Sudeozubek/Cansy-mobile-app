import { getCountdownUrgency } from '@cansy/domain';
import { Ionicons } from '@expo/vector-icons';
import { openSubscriptionDetail } from '@/lib/navigation';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProviderLogo } from '@/components/ProviderLogo';
import { QueryStateView } from '@/components/QueryStateView';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ScreenTitle } from '@/components/ui/Typography';
import { formatMoney, formatRenewalLabel } from '@/lib/format';
import { useRenewals } from '@/lib/hooks/use-renewals';
import { t } from '@/lib/i18n';
import { typography } from '@/lib/theme';
import { useTheme, useThemedStyles, type ThemeColors } from '@/lib/use-theme';

function urgencyColor(daysUntilRenewal: number, palette: ThemeColors): string {
  const urgency = getCountdownUrgency(daysUntilRenewal);
  if (urgency === 'danger') return palette.danger;
  if (urgency === 'warning') return palette.warning;
  return palette.inkSecondary;
}

export default function RenewalsScreen() {
  const { colors } = useTheme();
  const { data, isPending, isError, refetch } = useRenewals();
  const styles = useThemedStyles((c) => ({
    safe: { flex: 1 },
    content: { padding: 20, paddingBottom: 40 },
    summary: {
      fontSize: typography.body.fontSize,
      color: c.inkSecondary,
      marginBottom: 16,
    },
    empty: { color: c.inkSecondary, marginTop: 8 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10,
      gap: 10,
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
    meta: {
      marginTop: 2,
      fontSize: typography.caption.fontSize,
    },
    amount: {
      fontSize: typography.bodyMedium.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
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
            {(renewals) =>
              renewals.items.length === 0 ? (
                <Text style={styles.empty}>{t.renewals.empty}</Text>
              ) : (
                <>
                  <Text style={styles.summary}>
                    {t.renewals.summary.replace('{amount}', formatMoney(renewals.totalUpcomingAmount))}
                  </Text>
                  {renewals.items.map((item, index) => (
                    <Pressable
                      key={item.subscriptionId}
                      onPress={() => openSubscriptionDetail(item.subscriptionId, 'renewals')}
                    >
                      <GlassCard style={styles.row}>
                        <View style={styles.timeline}>
                          <View
                            style={[
                              styles.timelineDot,
                              item.daysUntilRenewal <= 3 && styles.timelineDotUrgent,
                            ]}
                          />
                          {index < renewals.items.length - 1 ? (
                            <View style={styles.timelineLine} />
                          ) : null}
                        </View>
                        <ProviderLogo
                          name={item.providerName}
                          slug={item.providerSlug}
                          logoUrl={item.providerLogoUrl}
                          size={44}
                        />
                        <View style={styles.body}>
                          <Text style={styles.name}>{item.providerName}</Text>
                          <Text style={[styles.meta, { color: urgencyColor(item.daysUntilRenewal, colors) }]}>
                            {formatRenewalLabel(item.daysUntilRenewal)}
                          </Text>
                        </View>
                        <Text style={styles.amount}>{formatMoney(item.amount, item.currency)}</Text>
                        <Ionicons name="chevron-forward" size={16} color={colors.inkTertiary} />
                      </GlassCard>
                    </Pressable>
                  ))}
                </>
              )
            }
          </QueryStateView>
        </ScrollView>
      </SafeAreaView>
    </AtmosphereBackground>
  );
}
