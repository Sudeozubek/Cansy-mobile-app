import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenTitle } from '@/components/ui/Typography';
import { formatMoney } from '@/lib/format';
import { useDashboard } from '@/lib/hooks/use-dashboard';
import { colors, typography } from '@/lib/theme';
import { t } from '@/lib/i18n';

export default function SavingsScreen() {
  const { data, isLoading } = useDashboard();

  return (
    <AtmosphereBackground>
      <SafeAreaView style={styles.safe}>
        <ScreenTitle>{t.tabs.savings}</ScreenTitle>

        {isLoading || !data ? (
          <ActivityIndicator color={colors.light.indigo} />
        ) : (
          <>
            <GlassCard style={styles.card}>
              <Text style={styles.label}>{t.savings.confirmed}</Text>
              <Text style={styles.amount}>{formatMoney(data.confirmedSavings)}</Text>
              <Text style={styles.hint}>{t.savings.confirmedHint}</Text>
            </GlassCard>

            <GlassCard style={styles.card}>
              <Text style={styles.label}>{t.savings.potential}</Text>
              <Text style={[styles.amount, styles.potential]}>
                {formatMoney(data.potentialSavings)}
              </Text>
              <Text style={styles.hint}>{t.savings.potentialHint}</Text>
            </GlassCard>

            {data.confirmedSavings === 0 && data.potentialSavings === 0 ? (
              <Text style={styles.empty}>{t.savings.empty}</Text>
            ) : null}
          </>
        )}
      </SafeAreaView>
    </AtmosphereBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: 20, paddingBottom: 120 },
  card: { marginBottom: 16 },
  label: {
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontWeight: '600',
  },
  amount: {
    marginTop: 8,
    fontSize: typography.displaySm.fontSize,
    fontWeight: '600',
    color: colors.light.success,
  },
  potential: { color: colors.light.indigo },
  hint: {
    marginTop: 8,
    fontSize: typography.caption.fontSize,
    color: colors.light.inkTertiary,
  },
  empty: {
    marginTop: 8,
    color: colors.light.inkSecondary,
    textAlign: 'center',
  },
});
