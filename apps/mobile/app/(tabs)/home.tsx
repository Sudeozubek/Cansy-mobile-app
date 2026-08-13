import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getCansyScoreLabel } from '@cansy/domain';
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

  return (
    <AtmosphereBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.greeting}>
            {t.home.greeting}, {user?.displayName ?? user?.email.split('@')[0]}
          </Text>

          {isLoading || !data ? (
            <ActivityIndicator color={colors.light.indigo} style={{ marginTop: 40 }} />
          ) : (
            <>
              <Text style={styles.heroAmount}>{formatMoney(data.monthlySpend)}</Text>
              <Text style={styles.heroLabel}>
                {t.home.monthlyLabel} · {data.activeCount} {t.home.activeCount}
              </Text>

              <View style={styles.row}>
                <GlassCard style={styles.halfCard}>
                  <Text style={styles.cardTitle}>{t.home.scoreTitle}</Text>
                  <Text style={styles.cardValue}>{data.cansScore}</Text>
                  <Text style={styles.cardHint}>
                    {getCansyScoreLabel(data.cansScoreBand)}
                  </Text>
                </GlassCard>
                <GlassCard style={styles.halfCard}>
                  <Text style={styles.cardTitle}>{t.home.annualLabel}</Text>
                  <Text style={styles.cardValue}>{formatMoney(data.annualizedSpend)}</Text>
                  <Text style={styles.cardHint}>
                    {data.confirmedSavings > 0
                      ? `${formatMoney(data.confirmedSavings)} kurtardın`
                      : '—'}
                  </Text>
                </GlassCard>
              </View>

              <Text style={styles.sectionTitle}>{t.home.upcomingTitle}</Text>
              {data.upcomingThisWeek.items.length === 0 ? (
                <Text style={styles.empty}>{t.home.emptyUpcoming}</Text>
              ) : (
                data.upcomingThisWeek.items.map((item) => (
                  <GlassCard key={item.subscriptionId} style={styles.upcomingCard}>
                    <Text style={styles.upcomingName}>{item.providerName}</Text>
                    <Text style={styles.upcomingMeta}>
                      {formatMoney(item.amount, item.currency)} · {item.daysUntilRenewal} gün
                    </Text>
                  </GlassCard>
                ))
              )}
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
  greeting: {
    fontSize: typography.body.fontSize,
    color: colors.light.inkSecondary,
    marginBottom: 8,
  },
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
    marginBottom: 24,
  },
  row: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  halfCard: { flex: 1 },
  cardTitle: {
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
    marginBottom: 4,
  },
  cardValue: {
    fontSize: typography.h1.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
  },
  cardHint: {
    marginTop: 8,
    fontSize: typography.caption.fontSize,
    color: colors.light.inkTertiary,
  },
  sectionTitle: {
    fontSize: typography.h2.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
    marginBottom: 12,
  },
  empty: { color: colors.light.inkSecondary, marginBottom: 12 },
  upcomingCard: { marginBottom: 10 },
  upcomingName: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
  },
  upcomingMeta: {
    marginTop: 4,
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
  },
});
