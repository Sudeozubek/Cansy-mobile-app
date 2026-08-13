import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { t } from '@/lib/i18n';
import { colors, typography } from '@/lib/theme';
import { useAuthStore } from '@/store/auth-store';

export default function SplashScreen() {
  const { isHydrated, hasCompletedOnboarding, accessToken, refreshToken } = useAuthStore();

  if (!isHydrated) {
    return (
      <AtmosphereBackground style={styles.center}>
        <Text style={styles.wordmark}>{t.common.appName}</Text>
        <Text style={styles.motto}>{t.common.motto}</Text>
        <ActivityIndicator color={colors.light.indigo} style={{ marginTop: 24 }} />
      </AtmosphereBackground>
    );
  }

  if (!hasCompletedOnboarding) {
    return <Redirect href="/onboarding" />;
  }

  if (!accessToken || !refreshToken) {
    return <Redirect href="/auth" />;
  }

  return <Redirect href="/(tabs)/home" />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  wordmark: {
    fontSize: 42,
    fontWeight: '600',
    color: colors.light.inkNavy,
    letterSpacing: -1,
  },
  motto: {
    marginTop: 8,
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
  },
});
