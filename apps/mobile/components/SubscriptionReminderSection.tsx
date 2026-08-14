import { Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ReminderDayChips } from '@/components/ReminderDayChips';
import { QueryStateView } from '@/components/QueryStateView';
import { ApiClientError } from '@/lib/api-client';
import { showAppAlert } from '@/lib/app-alert';
import {
  useSubscriptionReminder,
  useUpdateSubscriptionReminder,
} from '@/lib/hooks/use-subscription-reminder';
import { useReminderSettings } from '@/lib/hooks/use-reminder-settings';
import { syncPushTokenWithApi } from '@/lib/push-notifications';
import { useTranslation } from '@/lib/i18n/use-translation';
import { typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

interface SubscriptionReminderSectionProps {
  subscriptionId: string;
}

export function SubscriptionReminderSection({ subscriptionId }: SubscriptionReminderSectionProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { data: globalSettings } = useReminderSettings();
  const { data, isPending, isError, refetch } = useSubscriptionReminder(subscriptionId);
  const updateReminder = useUpdateSubscriptionReminder(subscriptionId);
  const styles = useThemedStyles((c) => ({
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
      paddingVertical: 10,
    },
    iconWrap: { width: 28, alignItems: 'center', paddingTop: 2 },
    body: { flex: 1 },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    label: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
    },
    value: {
      marginTop: 2,
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
    },
    chips: { marginTop: 10 },
  }));

  const options = globalSettings?.options ?? [1, 3, 7, 14];

  return (
    <QueryStateView
      isPending={isPending}
      isError={isError}
      data={data}
      onRetry={() => void refetch()}
    >
      {(reminder) => {
        const handleToggle = (enabled: boolean) => {
          void (async () => {
            try {
              if (enabled) {
                await syncPushTokenWithApi('reminder_toggle');
              }
              await updateReminder.mutateAsync({
                daysBefore: reminder.daysBefore,
                enabled,
              });
            } catch (error) {
              const message =
                error instanceof ApiClientError
                  ? error.message
                  : t.subscriptions.reminderUpdateError;
              showAppAlert(message);
            }
          })();
        };

        const handleDaysChange = (daysBefore: number) => {
          void updateReminder
            .mutateAsync({ daysBefore, enabled: true })
            .catch((error) => {
              const message =
                error instanceof ApiClientError
                  ? error.message
                  : t.subscriptions.reminderUpdateError;
              showAppAlert(message);
            });
        };

        const statusLabel = reminder.enabled
          ? t.settings.daysBefore.replace('{days}', String(reminder.daysBefore))
          : t.subscriptions.reminderOff;

        return (
          <View style={styles.row}>
            <View style={styles.iconWrap}>
              <Ionicons name="notifications-outline" size={18} color={colors.inkTertiary} />
            </View>
            <View style={styles.body}>
              <View style={styles.header}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>{t.subscriptions.reminderTitle}</Text>
                  <Text style={styles.value}>{statusLabel}</Text>
                </View>
                <Switch
                  value={reminder.enabled}
                  onValueChange={handleToggle}
                  disabled={updateReminder.isPending}
                  trackColor={{ false: colors.inkTertiary, true: colors.indigo }}
                  thumbColor={colors.surfaceSolid}
                />
              </View>
              {reminder.enabled ? (
                <View style={styles.chips}>
                  <ReminderDayChips
                    options={options}
                    selected={reminder.daysBefore}
                    onSelect={handleDaysChange}
                    disabled={updateReminder.isPending}
                  />
                </View>
              ) : null}
            </View>
          </View>
        );
      }}
    </QueryStateView>
  );
}
