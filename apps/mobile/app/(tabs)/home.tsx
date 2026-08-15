import { getUserGreetingName } from '@cansy/shared-types';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { openSubscriptionDetail } from '@/lib/navigation';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TourTarget, useTourTargets } from '@/components/product-tour/TourTargetContext';
import { HomeCansyScoreCard } from '@/components/HomeCansyScoreCard';
import { MonthlySpendChart } from '@/components/MonthlySpendChart';
import { ProviderLogo } from '@/components/ProviderLogo';
import { QueryStateView } from '@/components/QueryStateView';
import { RenewalTimelineRow } from '@/components/RenewalTimelineRow';
import { SavingsSummaryCard } from '@/components/SavingsSummaryCard';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { formatMoney } from '@/lib/format';
import { useDashboard } from '@/lib/hooks/use-dashboard';
import { useTranslation } from '@/lib/i18n/use-translation';
import { typography } from '@/lib/theme';
import { useBottomTabInset, useTheme, useThemedStyles } from '@/lib/use-theme';
import { useAuthStore } from '@/store/auth-store';
import { useProductTourStore } from '@/store/product-tour-store';

export default function HomeScreen() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const setHomeReady = useProductTourStore((s) => s.setHomeReady);
  const scrollRef = useRef<ScrollView>(null);
  const { registerScrollView, onHomeScroll, registerContentOffset } = useTourTargets();
  const { data, isPending, isError, refetch } = useDashboard();
  const greetingName = user ? getUserGreetingName(user) : '';
  const { colors } = useTheme();
  const bottomInset = useBottomTabInset();
  const styles = useThemedStyles((c) => ({
    safe: { flex: 1 },
    content: { padding: 20 },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    wordmark: {
      fontSize: 28,
      fontWeight: '600',
      color: c.indigo,
      letterSpacing: -0.5,
      fontStyle: 'italic',
    },
    bell: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: c.surfaceSolid,
      borderWidth: 1,
      borderColor: c.borderGlass,
      alignItems: 'center',
      justifyContent: 'center',
    },
    greeting: {
      fontSize: typography.body.fontSize,
      color: c.inkSecondary,
      marginBottom: 20,
    },
    heroRow: { flexDirection: 'row', gap: 12, marginBottom: 16, alignItems: 'stretch' },
    heroLeft: { flex: 1, justifyContent: 'center' },
    tourHeroTarget: {
      flex: 1,
      alignSelf: 'flex-start',
      paddingTop: 2,
      paddingBottom: 4,
      paddingRight: 4,
    },
    tourUpcomingHeader: {
      alignSelf: 'stretch',
      marginHorizontal: -16,
      paddingHorizontal: 16,
      marginTop: -16,
      paddingTop: 16,
      paddingBottom: 8,
    },
    heroAmount: {
      fontSize: typography.display.fontSize,
      lineHeight: typography.display.lineHeight,
      fontWeight: '600',
      color: c.inkNavy,
      letterSpacing: typography.display.letterSpacing,
    },
    heroLabel: { fontSize: typography.caption.fontSize, color: c.inkSecondary, marginTop: 4 },
    heroSub: { fontSize: typography.caption.fontSize, color: c.inkTertiary, marginTop: 4 },
    periodChange: {
      marginTop: 8,
      fontSize: typography.caption.fontSize,
      color: c.indigo,
      fontWeight: '500',
    },
    attentionBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 20,
      backgroundColor: c.warningSoft,
      borderColor: 'rgba(245,158,11,0.15)',
    },
    attentionText: {
      flex: 1,
      fontSize: typography.body.fontSize,
      color: c.inkNavy,
      fontWeight: '500',
    },
    cardSectionHeader: { marginBottom: 14 },
    sectionHeaderTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 4,
    },
    viewAll: { fontSize: typography.caption.fontSize, color: c.indigo, fontWeight: '500' },
    sectionEyebrow: {
      fontSize: typography.label.fontSize,
      letterSpacing: typography.label.letterSpacing,
      textTransform: 'uppercase',
      color: c.inkTertiary,
    },
    sectionTitle: { fontSize: typography.h2.fontSize, fontWeight: '600', color: c.inkNavy },
    empty: { color: c.inkSecondary },
    upcomingBody: { flex: 1 },
    upcomingName: { fontSize: typography.body.fontSize, fontWeight: '600', color: c.inkNavy },
    upcomingMeta: { marginTop: 2, fontSize: typography.caption.fontSize, color: c.inkSecondary },
    upcomingAmount: {
      fontSize: typography.bodyMedium.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
    },
    savingsSection: { marginTop: 20 },
    chartSection: { marginTop: 20 },
  }));

  useEffect(() => {
    registerScrollView(scrollRef);
  }, [registerScrollView]);

  useEffect(() => {
    if (!isPending && data) {
      setHomeReady(true);
    } else {
      setHomeReady(false);
    }
    return () => setHomeReady(false);
  }, [data, isPending, setHomeReady]);

  return (
    <AtmosphereBackground>
      <SafeAreaView style={[styles.safe, { paddingBottom: bottomInset }]} edges={['top']}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={onHomeScroll}
        >
          <View style={styles.header}>
            <Text style={styles.wordmark}>{t.common.appName}</Text>
            <Pressable
              style={styles.bell}
              onPress={() => router.push('/notifications')}
              accessibilityLabel={t.home.notifications}
            >
              <Ionicons name="notifications-outline" size={20} color={colors.indigo} />
            </Pressable>
          </View>

          <Text style={styles.greeting}>
            {t.home.greeting}, {greetingName}
          </Text>

          <QueryStateView
            isPending={isPending}
            isError={isError}
            data={data}
            onRetry={() => void refetch()}
          >
            {(dashboard) => (
              <>
              <View style={styles.heroRow}>
                <TourTarget id="hero" style={styles.tourHeroTarget}>
                  <Text style={styles.heroAmount}>{formatMoney(dashboard.monthlySpend)}</Text>
                  <Text style={styles.heroLabel}>{t.home.monthlyLabel}</Text>
                  <Text style={styles.heroSub}>
                    {formatMoney(dashboard.annualizedSpend)}/yıl · {dashboard.activeCount}{' '}
                    {t.home.activeCount}
                  </Text>
                  {dashboard.periodChange !== 0 ? (
                    <Text style={styles.periodChange}>
                      {dashboard.periodChange > 0 ? '↑' : '↓'}{' '}
                      {formatMoney(Math.abs(dashboard.periodChange))} {t.home.periodChange}
                    </Text>
                  ) : null}
                </TourTarget>
                <TourTarget id="score">
                  <HomeCansyScoreCard
                    score={dashboard.cansScore}
                    band={dashboard.cansScoreBand}
                    title={t.home.scoreTitle}
                    onPress={() => router.push('/score')}
                    onInfoPress={() => router.push('/score')}
                  />
                </TourTarget>
              </View>

              {dashboard.attentionCount > 0 ? (
                <Pressable onPress={() => router.push('/(tabs)/subscriptions')}>
                  <GlassCard style={styles.attentionBanner}>
                    <Text style={styles.attentionText}>
                      ⚠️ {dashboard.attentionCount} {t.home.attentionBanner}
                    </Text>
                    <Ionicons name="chevron-forward" size={18} color={colors.warning} />
                  </GlassCard>
                </Pressable>
              ) : null}

              <GlassCard contentPadding={16}>
                <TourTarget id="upcoming" style={styles.tourUpcomingHeader}>
                  <View style={styles.cardSectionHeader}>
                    <View style={styles.sectionHeaderTop}>
                      <Text style={styles.sectionEyebrow}>{t.home.upcomingEyebrow}</Text>
                      {dashboard.upcomingThisWeek.items.length > 0 ? (
                        <Pressable onPress={() => router.push('/renewals')}>
                          <Text style={styles.viewAll}>{t.home.viewAllRenewals}</Text>
                        </Pressable>
                      ) : null}
                    </View>
                    <Text style={styles.sectionTitle}>
                      {t.home.upcomingSummary.replace(
                        '{amount}',
                        formatMoney(dashboard.upcomingThisWeek.total),
                      )}
                    </Text>
                  </View>
                </TourTarget>

                {dashboard.upcomingThisWeek.items.length === 0 ? (
                  <Text style={styles.empty}>{t.home.emptyUpcoming}</Text>
                ) : (
                  dashboard.upcomingThisWeek.items.map((item, index) => {
                    const isFirst = index === 0;
                    const isLast = index === dashboard.upcomingThisWeek.items.length - 1;
                    return (
                      <RenewalTimelineRow
                        key={item.subscriptionId}
                        isFirst={isFirst}
                        isLast={isLast}
                        urgent={item.daysUntilRenewal <= 3}
                        onPress={() => openSubscriptionDetail(item.subscriptionId, 'home')}
                      >
                        <ProviderLogo
                          name={item.providerName}
                          slug={item.providerSlug}
                          logoUrl={item.providerLogoUrl}
                          size={44}
                        />
                        <View style={styles.upcomingBody}>
                          <Text style={styles.upcomingName}>{item.providerName}</Text>
                          <Text style={styles.upcomingMeta}>
                            {t.home.renewalIn.replace('{days}', String(item.daysUntilRenewal))}
                          </Text>
                        </View>
                        <Text style={styles.upcomingAmount}>
                          {formatMoney(item.amount, item.currency)}
                        </Text>
                        <Ionicons name="chevron-forward" size={16} color={colors.inkTertiary} />
                      </RenewalTimelineRow>
                    );
                  })
                )}
              </GlassCard>

              <View
                style={styles.savingsSection}
                onLayout={(event) => {
                  const { y, height } = event.nativeEvent.layout;
                  registerContentOffset('savings', { y, height });
                }}
              >
                <TourTarget id="savings">
                  <SavingsSummaryCard
                    confirmedAmount={dashboard.confirmedSavings}
                    potentialAmount={dashboard.potentialSavings}
                  />
                </TourTarget>
              </View>

              <View style={styles.chartSection}>
                <MonthlySpendChart points={dashboard.monthlySpendHistory} />
              </View>
              </>
            )}
          </QueryStateView>
        </ScrollView>
      </SafeAreaView>
    </AtmosphereBackground>
  );
}

