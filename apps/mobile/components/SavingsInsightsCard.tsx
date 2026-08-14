import { formatInsightPeriodLabel } from '@cansy/domain';
import { Text, View } from 'react-native';
import { QueryStateView } from '@/components/QueryStateView';
import { GlassCard } from '@/components/ui/GlassCard';
import { useSavingsInsights } from '@/lib/hooks/use-savings-insights';
import { useTranslation } from '@/lib/i18n/use-translation';
import { typography } from '@/lib/theme';
import { useThemedStyles } from '@/lib/use-theme';

export function SavingsInsightsCard() {
  const { t, locale } = useTranslation();
  const { data, isPending, isError, refetch } = useSavingsInsights();
  const styles = useThemedStyles((c) => ({
    card: { marginBottom: 16 },
    title: {
      fontSize: typography.h2.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
      marginBottom: 10,
    },
    summary: {
      fontSize: typography.body.fontSize,
      lineHeight: 22,
      color: c.inkNavy,
    },
    highlightRow: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 10,
      alignItems: 'flex-start',
    },
    bullet: {
      marginTop: 2,
      fontSize: typography.body.fontSize,
      color: c.indigo,
      fontWeight: '600',
    },
    highlight: {
      flex: 1,
      fontSize: typography.caption.fontSize,
      lineHeight: 18,
      color: c.inkSecondary,
    },
    footnote: {
      marginTop: 12,
      fontSize: typography.caption.fontSize,
      color: c.inkTertiary,
    },
    footnoteSecondary: {
      marginTop: 4,
      fontSize: typography.caption.fontSize,
      color: c.inkTertiary,
    },
  }));

  return (
    <QueryStateView
      isPending={isPending}
      isError={isError}
      data={data}
      onRetry={() => void refetch()}
    >
      {(insights) => (
        <GlassCard style={styles.card} contentPadding={16}>
          <Text style={styles.title}>
            {insights.source === 'ai'
              ? t.savings.insightsAiTitle
              : t.savings.insightsFallbackTitle}
          </Text>
          <Text style={styles.summary}>{insights.summary}</Text>
          {insights.highlights.map((highlight) => (
            <View key={highlight} style={styles.highlightRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.highlight}>{highlight}</Text>
            </View>
          ))}
          <Text style={styles.footnote}>
            {t.savings.insightsPeriodNote
              .replace('{period}', formatInsightPeriodLabel(insights.periodMonth, locale))
              .replace(
                '{date}',
                new Date(insights.generatedAt).toLocaleDateString(
                  locale === 'en' ? 'en-US' : 'tr-TR',
                  { day: 'numeric', month: 'long', year: 'numeric' },
                ),
              )}
          </Text>
          <Text style={styles.footnoteSecondary}>
            {insights.source === 'ai'
              ? t.savings.insightsAiNote
              : t.savings.insightsFallbackNote}
          </Text>
        </GlassCard>
      )}
    </QueryStateView>
  );
}
