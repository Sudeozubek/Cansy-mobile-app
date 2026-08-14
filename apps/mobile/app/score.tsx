import { formatScoreBandLabel, formatScoreReason } from '@/lib/score-i18n';
import { openSubscriptionDetail } from '@/lib/navigation';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CansyScoreRing } from '@/components/CansyScoreRing';
import { ProviderLogo } from '@/components/ProviderLogo';
import { QueryStateView } from '@/components/QueryStateView';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ScreenTitle } from '@/components/ui/Typography';
import { useScoreDetail } from '@/lib/hooks/use-score';
import { useTranslation } from '@/lib/i18n/use-translation';
import { typography } from '@/lib/theme';
import { useTheme, useThemedStyles, type ThemeColors } from '@/lib/use-theme';

function bandColor(band: 'good' | 'review' | 'attention', palette: ThemeColors): string {
  switch (band) {
    case 'good':
      return palette.success;
    case 'review':
      return palette.warning;
    case 'attention':
      return palette.danger;
  }
}

export default function ScoreScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { data, isPending, isError, refetch } = useScoreDetail();
  const styles = useThemedStyles((c) => ({
    safe: { flex: 1 },
    content: { padding: 20, paddingBottom: 40 },
    hero: {
      alignItems: 'center',
      marginBottom: 24,
      gap: 12,
    },
    heroHint: {
      textAlign: 'center',
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      lineHeight: 18,
    },
    empty: { color: c.inkSecondary },
    sectionLabel: {
      fontSize: typography.label.fontSize,
      letterSpacing: typography.label.letterSpacing,
      textTransform: 'uppercase',
      color: c.inkTertiary,
      marginBottom: 12,
    },
    subscriptionCard: { marginBottom: 10 },
    subscriptionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    subscriptionTitleRow: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    subscriptionName: {
      flex: 1,
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
    },
    badge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
    },
    badgeText: {
      fontSize: typography.caption.fontSize,
      fontWeight: '600',
    },
    reason: {
      marginTop: 8,
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      lineHeight: 18,
    },
  }));

  return (
    <AtmosphereBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ScreenHeader />
          <ScreenTitle subtitle={t.score.subtitle}>{t.score.title}</ScreenTitle>

          <QueryStateView
            isPending={isPending}
            isError={isError}
            data={data}
            onRetry={() => void refetch()}
          >
            {(scoreData) => (
              <>
                <GlassCard style={styles.hero}>
                  <CansyScoreRing score={scoreData.score} band={scoreData.band} />
                  <Text style={styles.heroHint}>{t.score.howItWorks}</Text>
                </GlassCard>

                {scoreData.subscriptions.length === 0 ? (
                  <Text style={styles.empty}>{t.score.empty}</Text>
                ) : (
                  <>
                    <Text style={styles.sectionLabel}>{t.score.bySubscription}</Text>
                    {scoreData.subscriptions.map((item) => (
                      <Pressable
                        key={item.subscriptionId}
                        onPress={() => openSubscriptionDetail(item.subscriptionId, 'score')}
                      >
                        <GlassCard style={styles.subscriptionCard}>
                          <View style={styles.subscriptionHeader}>
                            <View style={styles.subscriptionTitleRow}>
                              <ProviderLogo
                                name={item.providerName}
                                slug={item.providerSlug}
                                logoUrl={item.providerLogoUrl}
                                size={40}
                              />
                              <Text style={styles.subscriptionName}>{item.providerName}</Text>
                            </View>
                            <View
                              style={[
                                styles.badge,
                                { backgroundColor: `${bandColor(item.band, colors)}22` },
                              ]}
                            >
                              <Text style={[styles.badgeText, { color: bandColor(item.band, colors) }]}>
                                {item.score} · {formatScoreBandLabel(item.band)}
                              </Text>
                            </View>
                          </View>
                          <Text style={styles.reason}>{formatScoreReason(item.reasons[0] ?? '')}</Text>
                        </GlassCard>
                      </Pressable>
                    ))}
                  </>
                )}
              </>
            )}
          </QueryStateView>
        </ScrollView>
      </SafeAreaView>
    </AtmosphereBackground>
  );
}
