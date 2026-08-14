import { useCallback, useEffect, useState } from 'react';
import { filterRenewalsWithinDays } from '@cansy/domain';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReminderDayChips } from '@/components/ReminderDayChips';
import { ProviderLogo } from '@/components/ProviderLogo';
import { RenewalCountdownBadge } from '@/components/RenewalCountdownBadge';
import { QueryStateView } from '@/components/QueryStateView';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { SecondaryButton } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ScreenTitle } from '@/components/ui/Typography';
import { formatMoney, formatShortDate } from '@/lib/format';
import { useReminderSettings, useUpdateReminderSettings } from '@/lib/hooks/use-reminder-settings';
import { useRenewals } from '@/lib/hooks/use-renewals';
import { useTranslation } from '@/lib/i18n/use-translation';
import { openSubscriptionDetail } from '@/lib/navigation';
import { syncPushTokenWithApi } from '@/lib/push-notifications';
import { typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

export default function NotificationsScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { data: reminderSettings, isPending: remindersPending, isError: remindersError, refetch: refetchReminders } =
    useReminderSettings();
  const updateReminders = useUpdateReminderSettings();
  const { data: renewals, isPending: renewalsPending, isError: renewalsError, refetch: refetchRenewals } =
    useRenewals();
  const [pushGranted, setPushGranted] = useState<boolean | null>(null);
  const [enablingPush, setEnablingPush] = useState(false);

  const refreshPushStatus = useCallback(async () => {
    const { status } = await Notifications.getPermissionsAsync();
    setPushGranted(status === 'granted');
  }, []);

  useEffect(() => {
    void refreshPushStatus();
  }, [refreshPushStatus]);

  const handleEnablePush = async () => {
    try {
      setEnablingPush(true);
      await syncPushTokenWithApi();
      await refreshPushStatus();
    } finally {
      setEnablingPush(false);
    }
  };

  const styles = useThemedStyles((c) => ({
    safe: { flex: 1 },
    content: { padding: 20, paddingBottom: 40 },
    sectionLabel: {
      fontSize: typography.label.fontSize,
      letterSpacing: typography.label.letterSpacing,
      textTransform: 'uppercase',
      color: c.inkTertiary,
      marginBottom: 8,
      marginTop: 4,
    },
    card: { marginBottom: 20 },
    pushRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    pushIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.lavenderSoft,
    },
    pushCopy: { flex: 1 },
    pushTitle: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
    },
    pushHint: {
      marginTop: 4,
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      lineHeight: 18,
    },
    reminderHint: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      marginBottom: 12,
    },
    upcomingHint: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      marginBottom: 12,
    },
    empty: { fontSize: typography.body.fontSize, color: c.inkSecondary },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      gap: 10,
    },
    rowDivider: {
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },
    rowBody: { flex: 1 },
    rowName: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
    },
    rowMeta: { marginTop: 6 },
    rowAmount: {
      fontSize: typography.bodyMedium.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
      fontVariant: ['tabular-nums'],
    },
    viewAll: {
      marginTop: 12,
      fontSize: typography.caption.fontSize,
      color: c.indigo,
      fontWeight: '600',
      textAlign: 'center',
    },
  }));

  const upcomingItems = renewals ? filterRenewalsWithinDays(renewals.items, 14) : [];

  return (
    <AtmosphereBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ScreenHeader />
          <ScreenTitle subtitle={t.notifications.subtitle}>{t.notifications.title}</ScreenTitle>

          <Text style={styles.sectionLabel}>{t.notifications.pushTitle}</Text>
          <GlassCard contentPadding={16} style={styles.card}>
            <View style={styles.pushRow}>
              <View style={styles.pushIcon}>
                <Ionicons
                  name={pushGranted ? 'notifications' : 'notifications-off-outline'}
                  size={20}
                  color={colors.indigo}
                />
              </View>
              <View style={styles.pushCopy}>
                <Text style={styles.pushTitle}>
                  {pushGranted ? t.notifications.pushEnabled : t.notifications.pushTitle}
                </Text>
                {!pushGranted ? <Text style={styles.pushHint}>{t.notifications.pushDisabled}</Text> : null}
              </View>
            </View>
            {!pushGranted ? (
              <SecondaryButton
                label={t.notifications.pushEnable}
                onPress={() => void handleEnablePush()}
                loading={enablingPush}
                style={{ marginTop: 14 }}
              />
            ) : null}
          </GlassCard>

          <Text style={styles.sectionLabel}>{t.notifications.remindersTitle}</Text>
          <GlassCard contentPadding={16} style={styles.card}>
            <Text style={styles.reminderHint}>{t.notifications.remindersHint}</Text>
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

          <Text style={styles.sectionLabel}>{t.notifications.upcomingTitle}</Text>
          <GlassCard contentPadding={12} style={styles.card}>
            <Text style={styles.upcomingHint}>{t.notifications.upcomingHint}</Text>
            <QueryStateView
              isPending={renewalsPending}
              isError={renewalsError}
              data={renewals}
              onRetry={() => void refetchRenewals()}
            >
              {() =>
                upcomingItems.length === 0 ? (
                  <Text style={styles.empty}>{t.notifications.upcomingEmpty}</Text>
                ) : (
                  upcomingItems.map((item, index) => {
                    const isLast = index === upcomingItems.length - 1;
                    return (
                      <Pressable
                        key={item.subscriptionId}
                        onPress={() => openSubscriptionDetail(item.subscriptionId)}
                      >
                        <View style={[styles.row, !isLast && styles.rowDivider]}>
                          <ProviderLogo
                            name={item.providerName}
                            slug={item.providerSlug}
                            logoUrl={item.providerLogoUrl}
                            size={40}
                          />
                          <View style={styles.rowBody}>
                            <Text style={styles.rowName}>{item.providerName}</Text>
                            <View style={styles.rowMeta}>
                              <RenewalCountdownBadge daysUntilRenewal={item.daysUntilRenewal} />
                            </View>
                          </View>
                          <View style={{ alignItems: 'flex-end' }}>
                            <Text style={styles.rowAmount}>
                              {formatMoney(item.amount, item.currency)}
                            </Text>
                            <Text style={{ fontSize: typography.caption.fontSize, color: colors.inkTertiary }}>
                              {formatShortDate(item.nextRenewalDate)}
                            </Text>
                          </View>
                        </View>
                      </Pressable>
                    );
                  })
                )
              }
            </QueryStateView>
            <Pressable onPress={() => router.push('/renewals')}>
              <Text style={styles.viewAll}>{t.notifications.viewRenewals}</Text>
            </Pressable>
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </AtmosphereBackground>
  );
}
