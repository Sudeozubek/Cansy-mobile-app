import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { GhostButton } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenTitle } from '@/components/ui/Typography';
import { appVersion } from '@/lib/config';
import { useReminderSettings, useUpdateReminderSettings } from '@/lib/hooks/use-reminder-settings';
import { colors, typography } from '@/lib/theme';
import { t } from '@/lib/i18n';
import { useAuthStore } from '@/store/auth-store';

export default function SettingsScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { data: reminderSettings, isLoading } = useReminderSettings();
  const updateReminders = useUpdateReminderSettings();

  const handleLogout = async () => {
    await logout();
    router.replace('/auth');
  };

  return (
    <AtmosphereBackground>
      <SafeAreaView style={styles.safe}>
        <ScreenTitle subtitle={user?.email}>{t.tabs.settings}</ScreenTitle>

        <Text style={styles.sectionLabel}>{t.settings.reminders}</Text>
        <GlassCard style={styles.reminderCard}>
          <Text style={styles.reminderHint}>{t.settings.remindersHint}</Text>
          {isLoading || !reminderSettings ? (
            <ActivityIndicator color={colors.light.indigo} style={{ marginTop: 12 }} />
          ) : (
            <View style={styles.optionRow}>
              {reminderSettings.options.map((days: number) => {
                const selected = reminderSettings.defaultReminderDaysBefore === days;
                return (
                  <Pressable
                    key={days}
                    style={[styles.optionChip, selected && styles.optionChipSelected]}
                    onPress={() => updateReminders.mutate(days)}
                    disabled={updateReminders.isPending}
                  >
                    <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                      {t.settings.daysBefore.replace('{days}', String(days))}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </GlassCard>

        <View style={styles.section}>
          <Text style={styles.rowLabel}>{t.settings.appearance}</Text>
          <Text style={styles.rowValue}>{t.settings.systemTheme}</Text>
        </View>

        <GhostButton label={t.auth.logout} onPress={() => void handleLogout()} />

        <Text style={styles.version}>v{appVersion}</Text>
      </SafeAreaView>
    </AtmosphereBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: 20, paddingBottom: 120 },
  sectionLabel: {
    fontSize: typography.label.fontSize,
    letterSpacing: typography.label.letterSpacing,
    textTransform: 'uppercase',
    color: colors.light.inkTertiary,
    marginBottom: 8,
  },
  reminderCard: { marginBottom: 24 },
  reminderHint: {
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
    marginBottom: 12,
  },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  optionChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.light.surfaceSolid,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  optionChipSelected: {
    backgroundColor: colors.light.indigo,
    borderColor: colors.light.indigo,
  },
  optionText: {
    fontSize: typography.caption.fontSize,
    color: colors.light.inkNavy,
    fontWeight: '500',
  },
  optionTextSelected: { color: '#FFFFFF' },
  section: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
    marginBottom: 24,
  },
  rowLabel: { fontSize: typography.body.fontSize, color: colors.light.inkNavy },
  rowValue: { fontSize: typography.body.fontSize, color: colors.light.inkSecondary },
  version: {
    marginTop: 'auto',
    textAlign: 'center',
    fontSize: typography.caption.fontSize,
    color: colors.light.inkTertiary,
  },
});
