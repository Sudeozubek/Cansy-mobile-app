import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GhostButton } from '@/components/ui/Button';
import { ScreenTitle } from '@/components/ui/Typography';
import { appVersion } from '@/lib/config';
import { colors } from '@/lib/theme';
import { t } from '@/lib/i18n';
import { useAuthStore } from '@/store/auth-store';

export default function SettingsScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = async () => {
    await logout();
    router.replace('/auth');
  };

  return (
    <AtmosphereBackground>
      <SafeAreaView style={styles.safe}>
        <ScreenTitle subtitle={user?.email}>{t.tabs.settings}</ScreenTitle>

        <View style={styles.section}>
          <Text style={styles.rowLabel}>Görünüm</Text>
          <Text style={styles.rowValue}>Sistem</Text>
        </View>

        <GhostButton label={t.auth.logout} onPress={() => void handleLogout()} />

        <Text style={styles.version}>v{appVersion}</Text>
      </SafeAreaView>
    </AtmosphereBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: 20, paddingBottom: 120 },
  section: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
    marginBottom: 20,
  },
  rowLabel: { color: colors.light.ink, fontWeight: '500' },
  rowValue: { color: colors.light.inkSecondary, marginTop: 4 },
  version: {
    marginTop: 'auto',
    textAlign: 'center',
    color: colors.light.inkTertiary,
    fontSize: 12,
  },
});
