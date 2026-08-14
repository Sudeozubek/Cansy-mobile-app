import { Redirect } from 'expo-router';
import { ActivityIndicator, Text } from 'react-native';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { useTranslation } from '@/lib/i18n/use-translation';
import { typography } from '@/lib/theme';
import { useAuthStore } from '@/store/auth-store';
import { useLocaleStore } from '@/store/locale-store';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

export default function SplashScreen() {
  const { t } = useTranslation();
  const { isHydrated, hasCompletedOnboarding, accessToken, refreshToken } = useAuthStore();
  const isLocaleHydrated = useLocaleStore((s) => s.isHydrated);
  const { colors } = useTheme();
  const styles = useThemedStyles((c) => ({
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 24,
    },
    wordmark: {
      fontSize: 42,
      fontWeight: '600',
      color: c.inkNavy,
      letterSpacing: -1,
    },
    motto: {
      marginTop: 8,
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
    },
  }));

  if (!isHydrated || !isLocaleHydrated) {
    return (
      <AtmosphereBackground style={styles.center}>
        <Text style={styles.wordmark}>{t.common.appName}</Text>
        <Text style={styles.motto}>{t.common.motto}</Text>
        <ActivityIndicator color={colors.indigo} style={{ marginTop: 24 }} />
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
