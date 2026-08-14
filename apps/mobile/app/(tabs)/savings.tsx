import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SavingsInsightsCard } from '@/components/SavingsInsightsCard';
import { QueryStateView } from '@/components/QueryStateView';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenTitle } from '@/components/ui/Typography';
import { formatMoney } from '@/lib/format';
import { useDashboard } from '@/lib/hooks/use-dashboard';
import { typography } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n/use-translation';
import { useBottomTabInset, useThemedStyles } from '@/lib/use-theme';

export default function SavingsScreen() {
  const { t } = useTranslation();
  const { data, isPending, isError, refetch } = useDashboard();
  const bottomInset = useBottomTabInset();
  const styles = useThemedStyles((c) => ({
    safe: { flex: 1 },
    scroll: { padding: 20, flexGrow: 1 },
    card: { marginBottom: 16 },
    label: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      fontWeight: '600',
    },
    amount: {
      marginTop: 8,
      fontSize: typography.displaySm.fontSize,
      fontWeight: '600',
      color: c.success,
    },
    potential: { color: c.indigo },
    hint: { marginTop: 8, fontSize: typography.caption.fontSize, color: c.inkTertiary },
    empty: { marginTop: 8, color: c.inkSecondary, textAlign: 'center' },
  }));

  return (
    <AtmosphereBackground>
      <SafeAreaView style={[styles.safe, { paddingBottom: bottomInset }]} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <ScreenTitle>{t.tabs.savings}</ScreenTitle>

          <QueryStateView
            isPending={isPending}
            isError={isError}
            data={data}
            onRetry={() => void refetch()}
          >
            {(dashboard) => (
              <>
                <GlassCard style={styles.card}>
                  <Text style={styles.label}>{t.savings.confirmed}</Text>
                  <Text style={styles.amount}>{formatMoney(dashboard.confirmedSavings)}</Text>
                  <Text style={styles.hint}>{t.savings.confirmedHint}</Text>
                </GlassCard>

                <GlassCard style={styles.card}>
                  <Text style={styles.label}>{t.savings.potential}</Text>
                  <Text style={[styles.amount, styles.potential]}>
                    {formatMoney(dashboard.potentialSavings)}
                  </Text>
                  <Text style={styles.hint}>{t.savings.potentialHint}</Text>
                </GlassCard>

                <SavingsInsightsCard />

                {dashboard.confirmedSavings === 0 && dashboard.potentialSavings === 0 ? (
                  <Text style={styles.empty}>{t.savings.empty}</Text>
                ) : null}
              </>
            )}
          </QueryStateView>
        </ScrollView>
      </SafeAreaView>
    </AtmosphereBackground>
  );
}
