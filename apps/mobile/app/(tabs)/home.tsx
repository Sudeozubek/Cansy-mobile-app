import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenTitle } from '@/components/ui/Typography';
import { t } from '@/lib/i18n';
import { colors, typography } from '@/lib/theme';
import { useAuthStore } from '@/store/auth-store';

export default function HomeScreen() {
  const user = useAuthStore((s) => s.user);

  return (
    <AtmosphereBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.greeting}>
            {t.home.greeting}, {user?.displayName ?? user?.email.split('@')[0]}
          </Text>

          <Text style={styles.heroAmount}>₺0</Text>
          <Text style={styles.heroLabel}>{t.home.monthlyLabel}</Text>

          <GlassCard style={styles.card}>
            <Text style={styles.cardTitle}>Cansy Score</Text>
            <Text style={styles.cardValue}>—</Text>
            <Text style={styles.cardHint}>{t.home.phase1Placeholder}</Text>
          </GlassCard>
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
  card: { marginTop: 8 },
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
});
