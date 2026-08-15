import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ReminderDayChips } from '@/components/ReminderDayChips';
import { QueryStateView } from '@/components/QueryStateView';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { Button, GhostButton } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenTitle } from '@/components/ui/Typography';
import { deleteAccount } from '@/lib/account-api';
import { ApiClientError } from '@/lib/api-client';
import { showAppAlert } from '@/lib/app-alert';
import { getPrivacyPolicyUrl } from '@/lib/config';
import { openPrivacyPolicy, openSupportEmail } from '@/lib/open-legal-url';
import { appVersion } from '@/lib/config';
import { useReminderSettings, useUpdateReminderSettings } from '@/lib/hooks/use-reminder-settings';
import { getUserFullName, THEME_PREFERENCES, type ThemePreference } from '@cansy/shared-types';
import { typography } from '@/lib/theme';
import { useUpdateThemePreference } from '@/lib/hooks/use-theme-preference';
import { useTranslation } from '@/lib/i18n/use-translation';
import { trackProductTourStarted } from '@/lib/analytics-events';
import { useBottomTabInset, useTheme, useThemedStyles } from '@/lib/use-theme';
import { useAuthStore } from '@/store/auth-store';
import { useProductTourStore } from '@/store/product-tour-store';
import { LanguageChips } from '@/components/LanguageChips';
import type { AppLocale } from '@/lib/i18n/locale';

function formatMemberSince(isoDate: string, locale: AppLocale): string {
  const dateLocale = locale === 'en' ? 'en-US' : 'tr-TR';
  return new Date(isoDate).toLocaleDateString(dateLocale, {
    month: 'long',
    year: 'numeric',
  });
}

function themeLabel(preference: ThemePreference, t: ReturnType<typeof useTranslation>['t']): string {
  switch (preference) {
    case 'system':
      return t.settings.themeSystem;
    case 'light':
      return t.settings.themeLight;
    case 'dark':
      return t.settings.themeDark;
  }
}

export default function SettingsScreen() {
  const { t, locale, setLocale } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const requestReplay = useProductTourStore((s) => s.requestReplay);
  const startTour = useProductTourStore((s) => s.startTour);
  const { data: reminderSettings, isPending: remindersPending, isError: remindersError, refetch: refetchReminders } = useReminderSettings();
  const updateReminders = useUpdateReminderSettings();
  const updateTheme = useUpdateThemePreference();
  const [showDelete, setShowDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const { colors } = useTheme();
  const bottomInset = useBottomTabInset();
  const styles = useThemedStyles((c) => ({
    safe: { flex: 1 },
    scroll: { padding: 20, flexGrow: 1 },
    profileCard: { marginBottom: 24 },
    profileName: { fontSize: typography.h2.fontSize, fontWeight: '600', color: c.inkNavy },
    profileEmail: { marginTop: 4, fontSize: typography.body.fontSize, color: c.inkSecondary },
    profileMeta: { marginTop: 8, fontSize: typography.caption.fontSize, color: c.inkTertiary },
    sectionLabel: {
      fontSize: typography.label.fontSize,
      letterSpacing: typography.label.letterSpacing,
      textTransform: 'uppercase',
      color: c.inkTertiary,
      marginBottom: 8,
    },
    reminderCard: { marginBottom: 24 },
    reminderHint: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      marginBottom: 12,
    },
    optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    optionChip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: c.surfaceSolid,
      borderWidth: 1,
      borderColor: c.border,
    },
    optionChipSelected: { backgroundColor: c.indigo, borderColor: c.indigo },
    optionText: { fontSize: typography.caption.fontSize, color: c.inkNavy, fontWeight: '500' },
    optionTextSelected: { color: c.onPrimary },
    dangerCard: {
      marginBottom: 24,
      borderColor: 'rgba(239,68,68,0.2)',
      backgroundColor: c.dangerSoft,
    },
    dangerTitle: { fontSize: typography.body.fontSize, fontWeight: '600', color: c.danger },
    dangerHint: {
      marginTop: 6,
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      lineHeight: 18,
    },
    deleteForm: { marginBottom: 24, gap: 12 },
    inputLabel: { fontSize: typography.caption.fontSize, fontWeight: '600', color: c.inkNavy },
    input: {
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: typography.body.fontSize,
      color: c.ink,
      backgroundColor: c.surfaceSolid,
    },
    version: {
      marginTop: 'auto',
      textAlign: 'center',
      fontSize: typography.caption.fontSize,
      color: c.inkTertiary,
    },
  }));

  const handleLogout = async () => {
    await logout();
    router.replace('/auth');
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword.trim()) {
      showAppAlert(t.settings.deletePasswordLabel);
      return;
    }

    Alert.alert(t.common.brandName, t.settings.deleteAccountConfirm, [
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
              showAppAlert(t.settings.deleteAccountSuccess, {
                onPress: () => router.replace('/auth'),
              });
            } catch (error) {
              const message =
                error instanceof ApiClientError ? error.message : t.settings.deleteAccountError;
              showAppAlert(message);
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
      <SafeAreaView style={[styles.safe, { paddingBottom: bottomInset }]} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
        <ScreenTitle subtitle={user?.email}>{t.tabs.settings}</ScreenTitle>

        <GlassCard style={styles.profileCard}>
          <Text style={styles.profileName}>{fullName || user?.email}</Text>
          <Text style={styles.profileEmail}>{user?.email}</Text>
          {user?.createdAt ? (
            <Text style={styles.profileMeta}>
              {t.settings.memberSince.replace('{date}', formatMemberSince(user.createdAt, locale))}
            </Text>
          ) : null}
        </GlassCard>

        <Text style={styles.sectionLabel}>{t.settings.reminders}</Text>
        <GlassCard style={styles.reminderCard}>
          <Text style={styles.reminderHint}>{t.settings.remindersHint}</Text>
          <QueryStateView
            isPending={remindersPending}
            isError={remindersError}
            data={reminderSettings}
            onRetry={() => void refetchReminders()}
          >
            {(settings) => (
              <ReminderDayChips
                options={settings.options}
                selected={settings.defaultReminderDaysBefore}
                onSelect={(days) => updateReminders.mutate(days)}
                disabled={updateReminders.isPending}
              />
            )}
          </QueryStateView>
        </GlassCard>

        <Text style={styles.sectionLabel}>{t.settings.language}</Text>
        <GlassCard style={styles.reminderCard}>
          <LanguageChips
            selected={locale}
            onSelect={(next) => void setLocale(next)}
          />
        </GlassCard>

        <Text style={styles.sectionLabel}>{t.settings.appearance}</Text>
        <GlassCard style={styles.reminderCard}>
          <View style={styles.optionRow}>
            {THEME_PREFERENCES.map((preference) => {
              const selected = (user?.themePreference ?? 'system') === preference;
              return (
                <Pressable
                  key={preference}
                  style={[styles.optionChip, selected && styles.optionChipSelected]}
                  onPress={() => updateTheme.mutate(preference)}
                  disabled={updateTheme.isPending}
                >
                  <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                    {themeLabel(preference, t)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        <Text style={styles.sectionLabel}>{t.settings.help}</Text>
        <GlassCard style={styles.reminderCard}>
          <GhostButton
            label={t.settings.replayProductTour}
            onPress={() => {
              void (async () => {
                await requestReplay();
                trackProductTourStarted({ method: 'settings' });
                router.navigate('/(tabs)/home');
                await startTour();
              })();
            }}
          />
        </GlassCard>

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
              placeholderTextColor={colors.inkTertiary}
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

        <Text style={styles.sectionLabel}>{t.settings.legal}</Text>
        <GlassCard style={styles.reminderCard}>
          <GhostButton
            label={t.settings.privacyPolicy}
            onPress={() => {
              void openPrivacyPolicy().then((opened) => {
                if (!opened) {
                  showAppAlert(t.settings.privacyUnavailable);
                }
              });
            }}
          />
          {getPrivacyPolicyUrl() ? null : (
            <Text style={styles.reminderHint}>{t.settings.privacyUnavailable}</Text>
          )}
          <GhostButton
            label={t.settings.contactSupport}
            onPress={() => void openSupportEmail()}
          />
        </GlassCard>

        <Text style={styles.version}>v{appVersion}</Text>
        </ScrollView>
      </SafeAreaView>
    </AtmosphereBackground>
  );
}
