import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { Button, GhostButton } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenTitle } from '@/components/ui/Typography';
import { deleteAccount } from '@/lib/account-api';
import { ApiClientError } from '@/lib/api-client';
import { appVersion } from '@/lib/config';
import { useReminderSettings, useUpdateReminderSettings } from '@/lib/hooks/use-reminder-settings';
import { getUserFullName } from '@cansy/shared-types';
import { colors, typography } from '@/lib/theme';
import { t } from '@/lib/i18n';
import { useAuthStore } from '@/store/auth-store';

function formatMemberSince(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('tr-TR', {
    month: 'long',
    year: 'numeric',
  });
}

export default function SettingsScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { data: reminderSettings, isLoading } = useReminderSettings();
  const updateReminders = useUpdateReminderSettings();
  const [showDelete, setShowDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.replace('/auth');
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword.trim()) {
      Alert.alert('Cansy', t.settings.deletePasswordLabel);
      return;
    }

    Alert.alert('Cansy', t.settings.deleteAccountConfirm, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: t.settings.deleteAccountAction,
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              setDeleting(true);
              await deleteAccount(deletePassword);
              await logout();
              Alert.alert('Cansy', t.settings.deleteAccountSuccess);
              router.replace('/auth');
            } catch (error) {
              const message =
                error instanceof ApiClientError ? error.message : t.settings.deleteAccountError;
              Alert.alert('Cansy', message);
            } finally {
              setDeleting(false);
            }
          })();
        },
      },
    ]);
  };

  const fullName = user ? getUserFullName(user) : '';

  return (
    <AtmosphereBackground>
      <SafeAreaView style={styles.safe}>
        <ScreenTitle subtitle={user?.email}>{t.tabs.settings}</ScreenTitle>

        <GlassCard style={styles.profileCard}>
          <Text style={styles.profileName}>{fullName || user?.email}</Text>
          <Text style={styles.profileEmail}>{user?.email}</Text>
          {user?.createdAt ? (
            <Text style={styles.profileMeta}>
              {t.settings.memberSince.replace('{date}', formatMemberSince(user.createdAt))}
            </Text>
          ) : null}
        </GlassCard>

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

        <Text style={styles.sectionLabel}>{t.settings.account}</Text>
        {!showDelete ? (
          <Pressable onPress={() => setShowDelete(true)}>
            <GlassCard style={styles.dangerCard}>
              <Text style={styles.dangerTitle}>{t.settings.deleteAccount}</Text>
              <Text style={styles.dangerHint}>{t.settings.deleteAccountHint}</Text>
            </GlassCard>
          </Pressable>
        ) : (
          <GlassCard style={styles.deleteForm}>
            <Text style={styles.dangerHint}>{t.settings.deleteAccountHint}</Text>
            <Text style={styles.inputLabel}>{t.settings.deletePasswordLabel}</Text>
            <TextInput
              value={deletePassword}
              onChangeText={setDeletePassword}
              placeholder={t.settings.deletePasswordPlaceholder}
              secureTextEntry
              autoCapitalize="none"
              style={styles.input}
              placeholderTextColor={colors.light.inkTertiary}
            />
            <Button
              label={t.settings.deleteAccountAction}
              variant="danger"
              loading={deleting}
              onPress={() => void handleDeleteAccount()}
            />
            <GhostButton label={t.common.cancel} onPress={() => setShowDelete(false)} />
          </GlassCard>
        )}

        <GhostButton label={t.auth.logout} onPress={() => void handleLogout()} />

        <Text style={styles.version}>v{appVersion}</Text>
      </SafeAreaView>
    </AtmosphereBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: 20, paddingBottom: 120 },
  profileCard: { marginBottom: 24 },
  profileName: {
    fontSize: typography.h2.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
  },
  profileEmail: {
    marginTop: 4,
    fontSize: typography.body.fontSize,
    color: colors.light.inkSecondary,
  },
  profileMeta: {
    marginTop: 8,
    fontSize: typography.caption.fontSize,
    color: colors.light.inkTertiary,
  },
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
  dangerCard: {
    marginBottom: 24,
    borderColor: 'rgba(239,68,68,0.2)',
    backgroundColor: colors.light.dangerSoft,
  },
  dangerTitle: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.light.danger,
  },
  dangerHint: {
    marginTop: 6,
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
    lineHeight: 18,
  },
  deleteForm: { marginBottom: 24, gap: 12 },
  inputLabel: {
    fontSize: typography.caption.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.light.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: typography.body.fontSize,
    color: colors.light.inkNavy,
    backgroundColor: colors.light.surfaceSolid,
  },
  version: {
    marginTop: 'auto',
    textAlign: 'center',
    fontSize: typography.caption.fontSize,
    color: colors.light.inkTertiary,
  },
});
