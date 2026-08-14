import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { PrimaryButton } from '@/components/ui/Button';
import { GhostButton } from '@/components/ui/Button';
import { trackOnboardingCompleted } from '@/lib/analytics-events';
import { t } from '@/lib/i18n';
import { typography } from '@/lib/theme';
import { useAuthStore } from '@/store/auth-store';
import { useThemedStyles } from '@/lib/use-theme';

const slides = [
  { title: t.onboarding.slide1Title, body: t.onboarding.slide1Body },
  { title: t.onboarding.slide2Title, body: t.onboarding.slide2Body },
  { title: t.onboarding.slide3Title, body: t.onboarding.slide3Body },
];

export default function OnboardingScreen() {
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  const styles = useThemedStyles((c) => ({
    container: { padding: 24, justifyContent: 'center' },
    skip: { alignSelf: 'flex-end', marginBottom: 24 },
    card: { marginBottom: 28 },
    title: {
      fontSize: typography.h1.fontSize,
      lineHeight: typography.h1.lineHeight,
      fontWeight: '600',
      color: c.inkNavy,
      marginBottom: 12,
    },
    body: {
      fontSize: typography.body.fontSize,
      lineHeight: typography.body.lineHeight,
      color: c.inkSecondary,
    },
    dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 20 },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: c.lavenderSoft,
    },
    dotActive: { backgroundColor: c.indigo, width: 20 },
    cta: { width: '100%' },
  }));

  if (!slide) return null;

  const isLast = index === slides.length - 1;

  const handleNext = async () => {
    if (isLast) {
      trackOnboardingCompleted({ method: 'finished', slidesViewed: slides.length });
      await completeOnboarding();
      router.replace('/auth');
      return;
    }
    setIndex((value) => value + 1);
  };

  const handleSkip = async () => {
    trackOnboardingCompleted({ method: 'skipped', slidesViewed: index + 1 });
    await completeOnboarding();
    router.replace('/auth');
  };

  return (
    <AtmosphereBackground style={styles.container}>
      <GhostButton label={t.common.skip} onPress={() => void handleSkip()} style={styles.skip} />

      <GlassCard style={styles.card}>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.body}>{slide.body}</Text>
      </GlassCard>

      <View style={styles.dots}>
        {slides.map((_, dotIndex) => (
          <View
            key={dotIndex}
            style={[styles.dot, dotIndex === index && styles.dotActive]}
          />
        ))}
      </View>

      <PrimaryButton
        label={isLast ? t.common.start : t.common.continue}
        onPress={() => void handleNext()}
        style={styles.cta}
      />
    </AtmosphereBackground>
  );
}
