import { getUserGreetingName } from '@cansy/shared-types';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CansyScoreRing } from '@/components/CansyScoreRing';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { formatMoney } from '@/lib/format';
import { useDashboard } from '@/lib/hooks/use-dashboard';
import { t } from '@/lib/i18n';
import { colors, typography } from '@/lib/theme';
import { useAuthStore } from '@/store/auth-store';

export default function HomeScreen() {
  const user = useAuthStore((s) => s.user);
  const { data, isLoading } = useDashboard();
  const greetingName = user ? getUserGreetingName(user) : '';

  return (
    <AtmosphereBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.wordmark}>{t.common.appName}</Text>
            <Pressable
              style={styles.bell}
              onPress={() => router.push('/(tabs)/settings')}
              accessibilityLabel={t.home.notifications}
            >
              <Ionicons name="notifications-outline" size={20} color={colors.light.indigo} />
            </Pressable>
          </View>

          <Text style={styles.greeting}>
            {t.home.greeting}, {greetingName}
          </Text>

          {isLoading || !data ? (
            <ActivityIndicator color={colors.light.indigo} style={{ marginTop: 40 }} />
          ) : (
            <>
              <View style={styles.heroRow}>
                <View style={styles.heroLeft}>
                  <Text style={styles.heroAmount}>{formatMoney(data.monthlySpend)}</Text>
                  <Text style={styles.heroLabel}>{t.home.monthlyLabel}</Text>
                  <Text style={styles.heroSub}>
                    {formatMoney(data.annualizedSpend)}/yıl · {data.activeCount}{' '}
                    {t.home.activeCount}
                  </Text>
                  {data.periodChange !== 0 ? (
                    <Text style={styles.periodChange}>
                      {data.periodChange > 0 ? '↑' : '↓'} {formatMoney(Math.abs(data.periodChange))}{' '}
                      {t.home.periodChange}
                    </Text>
                  ) : null}
                </View>
                <GlassCard style={styles.scoreCard}>
                  <Text style={styles.scoreTitle}>{t.home.scoreTitle}</Text>
                  <CansyScoreRing score={data.cansScore} band={data.cansScoreBand} />
                </GlassCard>
              </View>

              {data.attentionCount > 0 ? (
                <Pressable onPress={() => router.push('/(tabs)/subscriptions')}>
                  <GlassCard style={styles.attentionBanner}>
                    <Text style={styles.attentionText}>
                      ⚠️ {data.attentionCount} {t.home.attentionBanner}
                    </Text>
                    <Ionicons name="chevron-forward" size={18} color={colors.light.warning} />
                  </GlassCard>
                </Pressable>
              ) : null}

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionEyebrow}>{t.home.upcomingEyebrow}</Text>
                <Text style={styles.sectionTitle}>
                  {t.home.upcomingSummary.replace(
                    '{amount}',
                    formatMoney(data.upcomingThisWeek.total),
                  )}
                </Text>
              </View>

              {data.upcomingThisWeek.items.length === 0 ? (
                <Text style={styles.empty}>{t.home.emptyUpcoming}</Text>
              ) : (
                data.upcomingThisWeek.items.map((item, index) => (
                  <Pressable
                    key={item.subscriptionId}
                    onPress={() => router.push(`/(tabs)/subscriptions/${item.subscriptionId}`)}
                  >
                    <GlassCard style={styles.upcomingCard}>
                      <View style={styles.timeline}>
                        <View
                          style={[
                            styles.timelineDot,
                            item.daysUntilRenewal <= 3 && styles.timelineDotUrgent,
                          ]}
                        />
                        {index < data.upcomingThisWeek.items.length - 1 ? (
                          <View style={styles.timelineLine} />
                        ) : null}
                      </View>
                      <View style={styles.upcomingBody}>
                        <Text style={styles.upcomingName}>{item.providerName}</Text>
                        <Text style={styles.upcomingMeta}>
                          {t.home.renewalIn.replace('{days}', String(item.daysUntilRenewal))}
                        </Text>
                      </View>
                      <Text style={styles.upcomingAmount}>
                        {formatMoney(item.amount, item.currency)}
                      </Text>
                      <Ionicons
                        name="chevron-forward"
                        size={16}
                        color={colors.light.inkTertiary}
                      />
                    </GlassCard>
                  </Pressable>
                ))
              )}

              <View style={styles.savingsRow}>
                <GlassCard style={[styles.savingsCard, styles.savingsConfirmed]}>
                  <Text style={styles.savingsLabel}>{t.savings.confirmed}</Text>
                  <Text style={styles.savingsValue}>{formatMoney(data.confirmedSavings)}</Text>
                  <Text style={styles.savingsHint}>{t.savings.confirmedHint}</Text>
                </GlassCard>
                <GlassCard style={styles.savingsCard}>
                  <Text style={styles.savingsLabel}>{t.savings.potential}</Text>
                  <Text style={styles.savingsValue}>{formatMoney(data.potentialSavings)}</Text>
                  <Text style={styles.savingsHint}>{t.savings.potentialHint}</Text>
                </GlassCard>
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </AtmosphereBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 120 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  wordmark: {
    fontSize: 28,
    fontWeight: '600',
    color: colors.light.indigo,
    letterSpacing: -0.5,
    fontStyle: 'italic',
  },
  bell: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.light.surface,
    borderWidth: 1,
    borderColor: colors.light.borderGlass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greeting: {
    fontSize: typography.body.fontSize,
    color: colors.light.inkSecondary,
    marginBottom: 20,
  },
  heroRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  heroLeft: { flex: 1, justifyContent: 'center' },
  heroAmount: {
    fontSize: typography.display.fontSize,
    lineHeight: typography.display.lineHeight,
    fontWeight: '600',
    color: colors.light.inkNavy,
    letterSpacing: typography.display.letterSpacing,
  },
  heroLabel: {
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
    marginTop: 4,
  },
  heroSub: {
    fontSize: typography.caption.fontSize,
    color: colors.light.inkTertiary,
    marginTop: 4,
  },
  periodChange: {
    marginTop: 8,
    fontSize: typography.caption.fontSize,
    color: colors.light.indigo,
    fontWeight: '500',
  },
  scoreCard: {
    width: 132,
    alignItems: 'center',
    paddingVertical: 12,
  },
  scoreTitle: {
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
    marginBottom: 4,
  },
  attentionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    backgroundColor: colors.light.warningSoft,
    borderColor: 'rgba(245,158,11,0.15)',
  },
  attentionText: {
    flex: 1,
    fontSize: typography.body.fontSize,
    color: colors.light.inkNavy,
    fontWeight: '500',
  },
  sectionHeader: { marginBottom: 12 },
  sectionEyebrow: {
    fontSize: typography.label.fontSize,
    letterSpacing: typography.label.letterSpacing,
    textTransform: 'uppercase',
    color: colors.light.inkTertiary,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: typography.h2.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
  },
  empty: { color: colors.light.inkSecondary, marginBottom: 16 },
  upcomingCard: {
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
    backgroundColor: colors.light.lavender,
    marginTop: 6,
  },
  timelineDotUrgent: { backgroundColor: colors.light.warning },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: colors.light.lavenderSoft,
    marginTop: 4,
  },
  upcomingBody: { flex: 1 },
  upcomingName: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
  },
  upcomingMeta: {
    marginTop: 2,
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
  },
  upcomingAmount: {
    fontSize: typography.bodyMedium.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
  },
  savingsRow: { flexDirection: 'row', gap: 12, marginTop: 20 },
  savingsCard: { flex: 1 },
  savingsConfirmed: { backgroundColor: colors.light.successSoft },
  savingsLabel: {
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
  },
  savingsValue: {
    marginTop: 6,
    fontSize: typography.h1.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
  },
  savingsHint: {
    marginTop: 4,
    fontSize: typography.caption.fontSize,
    color: colors.light.inkTertiary,
  },
});
