import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import type { AppLocale } from '@/lib/i18n/locale';
import { LanguageChips } from '@/components/LanguageChips';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { PrimaryButton } from '@/components/ui/Button';
import { GhostButton } from '@/components/ui/Button';
import { trackOnboardingCompleted } from '@/lib/analytics-events';
import { useTranslation } from '@/lib/i18n/use-translation';
import { typography } from '@/lib/theme';
import { useAuthStore } from '@/store/auth-store';
import { useThemedStyles } from '@/lib/use-theme';

type OnboardingPhase = 'slides' | 'language';

export default function OnboardingScreen() {
  const { t, locale, setLocale } = useTranslation();
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const [phase, setPhase] = useState<OnboardingPhase>('slides');
  const [index, setIndex] = useState(0);
  const [draftLocale, setDraftLocale] = useState<AppLocale>(locale);

  const slides = useMemo(
    () => [
      { title: t.onboarding.slide1Title, body: t.onboarding.slide1Body },
      { title: t.onboarding.slide2Title, body: t.onboarding.slide2Body },
      { title: t.onboarding.slide3Title, body: t.onboarding.slide3Body },
    ],
    [t],
  );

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

  const finishOnboarding = async (method: 'finished' | 'skipped', slidesViewed: number) => {
    await setLocale(draftLocale);
    trackOnboardingCompleted({ method, slidesViewed });
    await completeOnboarding();
    router.replace('/auth');
  };

  if (phase === 'language') {
    return (
      <AtmosphereBackground style={styles.container}>
        <GlassCard style={styles.card}>
          <Text style={styles.title}>{t.onboarding.languageTitle}</Text>
          <Text style={styles.body}>{t.onboarding.languageBody}</Text>
          <View style={{ marginTop: 20 }}>
            <LanguageChips selected={draftLocale} onSelect={setDraftLocale} />
          </View>
        </GlassCard>

        <PrimaryButton
          label={t.common.start}
          onPress={() => void finishOnboarding('finished', slides.length)}
          style={styles.cta}
        />
      </AtmosphereBackground>
    );
  }

  if (!slide) return null;

  const isLast = index === slides.length - 1;

  const handleNext = () => {
    if (isLast) {
      setPhase('language');
      return;
    }
    setIndex((value) => value + 1);
  };

  const handleSkip = () => {
    setPhase('language');
  };

  return (
    <AtmosphereBackground style={styles.container}>
      <GhostButton label={t.common.skip} onPress={handleSkip} style={styles.skip} />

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
        label={isLast ? t.common.continue : t.common.continue}
        onPress={handleNext}
        style={styles.cta}
      />
    </AtmosphereBackground>
  );
}
