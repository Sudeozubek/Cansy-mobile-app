import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import type { CancellationDestinationResponse } from '@cansy/shared-types';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { CancellationSheet } from '@/components/CancellationSheet';
import { DangerButton, GhostButton, PrimaryButton } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { TextField } from '@/components/ui/TextField';
import { ScreenTitle } from '@/components/ui/Typography';
import { formatMoney, formatRenewalLabel } from '@/lib/format';
import { useCancelSubscription } from '@/lib/hooks/use-cancellation';
import {
  useDeleteSubscription,
  useSubscription,
  useUpdateSubscription,
} from '@/lib/hooks/use-subscriptions';
import { ApiClientError } from '@/lib/api-client';
import { colors, typography } from '@/lib/theme';
import { t } from '@/lib/i18n';

export default function SubscriptionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading, refetch } = useSubscription(id ?? '');
  const deleteSubscription = useDeleteSubscription();
  const updateSubscription = useUpdateSubscription(id ?? '');
  const { open, confirm } = useCancelSubscription(id ?? '');
  const [sheetVisible, setSheetVisible] = useState(false);
  const [cancelData, setCancelData] = useState<CancellationDestinationResponse | null>(null);
  const [editing, setEditing] = useState(false);
  const [amountInput, setAmountInput] = useState('');
  const [renewalInput, setRenewalInput] = useState('');

  const handleDelete = () => {
    Alert.alert('Cansy', t.subscriptions.deleteConfirm, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: t.subscriptions.delete,
        style: 'destructive',
        onPress: () => {
          void deleteSubscription.mutateAsync(id!, {
            onSuccess: () => router.replace('/(tabs)/subscriptions'),
          });
        },
      },
    ]);
  };

  const handleCancelPress = async () => {
    try {
      const result = await open.mutateAsync();
      setCancelData(result);
      setSheetVisible(true);
    } catch (error) {
      const message =
        error instanceof ApiClientError ? error.message : 'İptal başlatılamadı.';
      Alert.alert('Cansy', message);
    }
  };

  const handleProceed = async () => {
    if (!cancelData) return;

    const url = cancelData.destination.url;
    if (url) {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      }
    }

    setSheetVisible(false);

    Alert.alert(t.subscriptions.cancelConfirmTitle, undefined, [
      {
        text: t.subscriptions.cancelConfirmYes,
        onPress: () => {
          void confirm
            .mutateAsync({ eventId: cancelData.eventId, result: 'cancelled' })
            .then((res) => {
              void refetch();
              if (res.savingsAmount) {
                Alert.alert(
                  'Cansy',
                  t.subscriptions.cancelSuccess.replace(
                    '{amount}',
                    formatMoney(res.savingsAmount),
                  ),
                );
              }
            });
        },
      },
      {
        text: t.subscriptions.cancelConfirmNotYet,
        onPress: () => {
          void confirm.mutateAsync({
            eventId: cancelData.eventId,
            result: 'not_cancelled',
          });
        },
      },
      {
        text: t.subscriptions.cancelConfirmKeep,
        style: 'cancel',
        onPress: () => {
          void confirm.mutateAsync({
            eventId: cancelData.eventId,
            result: 'unknown',
          });
        },
      },
    ]);
  };

  if (isLoading || !data) {
    return (
      <AtmosphereBackground style={styles.center}>
        <ActivityIndicator color={colors.light.indigo} />
      </AtmosphereBackground>
    );
  }

  const isCancelled = data.status === 'cancelled';

  const startEditing = () => {
    setAmountInput(String(data.amount));
    setRenewalInput(data.nextRenewalDate.slice(0, 10));
    setEditing(true);
  };

  const handleSave = () => {
    const amount = Number(amountInput.replace(',', '.'));
    if (!Number.isFinite(amount) || amount <= 0) {
      Alert.alert('Cansy', 'Geçerli bir tutar gir.');
      return;
    }

    void updateSubscription
      .mutateAsync({
        amount,
        nextRenewalDate: renewalInput,
      })
      .then(() => {
        setEditing(false);
        void refetch();
      })
      .catch((error) => {
        const message =
          error instanceof ApiClientError ? error.message : 'Güncelleme başarısız.';
        Alert.alert('Cansy', message);
      });
  };

  return (
    <AtmosphereBackground>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader />
        <ScreenTitle>
          {isCancelled ? `${data.providerName} · ${t.subscriptions.cancelledBadge}` : data.providerName}
        </ScreenTitle>

        <GlassCard>
          <DetailRow label="Plan" value={data.planName ?? '—'} />
          {editing ? (
            <>
              <TextField
                label={t.subscriptions.amountLabel}
                value={amountInput}
                onChangeText={setAmountInput}
                keyboardType="decimal-pad"
              />
              <TextField
                label={t.subscriptions.renewalLabel}
                value={renewalInput}
                onChangeText={setRenewalInput}
                autoCapitalize="none"
              />
            </>
          ) : (
            <>
              <DetailRow label="Tutar" value={formatMoney(data.amount, data.currency)} />
              <DetailRow label="Döngü" value={data.billingCycle} />
              <DetailRow label="Yenileme" value={formatRenewalLabel(data.daysUntilRenewal)} />
            </>
          )}
          {data.cansScore !== null ? (
            <DetailRow label="Cansy Score" value={String(data.cansScore)} />
          ) : null}
        </GlassCard>

        {!isCancelled && !editing ? (
          <GhostButton
            label={t.subscriptions.edit}
            onPress={startEditing}
            style={styles.action}
          />
        ) : null}

        {!isCancelled && editing ? (
          <PrimaryButton
            label={t.subscriptions.saveChanges}
            onPress={handleSave}
            loading={updateSubscription.isPending}
            style={styles.action}
          />
        ) : null}

        {!isCancelled && !editing ? (
          <DangerButton
            label={t.subscriptions.cancel}
            onPress={() => void handleCancelPress()}
            loading={open.isPending}
            style={styles.action}
          />
        ) : null}

        <GhostButton
          label={t.subscriptions.delete}
          onPress={handleDelete}
          loading={deleteSubscription.isPending}
          style={styles.action}
        />

        <CancellationSheet
          visible={sheetVisible}
          data={cancelData}
          loading={open.isPending}
          onClose={() => setSheetVisible(false)}
          onProceed={() => void handleProceed()}
        />
      </SafeAreaView>
    </AtmosphereBackground>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  safe: { flex: 1, padding: 20, paddingBottom: 120 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  label: { color: colors.light.inkSecondary, fontSize: typography.caption.fontSize },
  value: {
    color: colors.light.inkNavy,
    fontSize: typography.body.fontSize,
    fontWeight: '500',
  },
  action: { marginTop: 16 },
});
