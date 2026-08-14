import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import type { CancellationDestinationResponse } from '@cansy/shared-types';
import { getCansyScoreBand } from '@cansy/domain';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import { CansyScoreRing } from '@/components/CansyScoreRing';
import { ProviderLogo } from '@/components/ProviderLogo';
import { RenewalCountdownBadge } from '@/components/RenewalCountdownBadge';
import {
  CancellationSheet,
  type CancellationSheetStep,
} from '@/components/CancellationSheet';
import { DangerButton, GhostButton, PrimaryButton } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { TextField } from '@/components/ui/TextField';
import { formatMoney, formatShortDate } from '@/lib/format';
import {
  clearPendingCancellationReturn,
  markAwaitingCancellationReturn,
  setPendingCancellationStep,
} from '@/lib/cancellation-flow';
import { useCancelSubscription } from '@/lib/hooks/use-cancellation';
import { useCancellationReturn } from '@/lib/hooks/use-cancellation-return';
import { useSuggestCatalog } from '@/lib/hooks/use-suggest-catalog';
import {
  useDeleteSubscription,
  useSubscription,
  useUpdateSubscription,
} from '@/lib/hooks/use-subscriptions';
import { ApiClientError } from '@/lib/api-client';
import { leaveSubscriptionDetail } from '@/lib/navigation';
import { openExternalUrl } from '@/lib/open-external-url';
import { waitForUiSettle } from '@/lib/wait-for-ui-settle';
import { t } from '@/lib/i18n';
import { typography } from '@/lib/theme';
import { useBottomTabInset, useTheme, useThemedStyles } from '@/lib/use-theme';

export default function SubscriptionDetailScreen() {
  const { id, origin } = useLocalSearchParams<{ id: string; origin?: string }>();
  const subscriptionId = id ?? '';
  const { data, isPending, isError, refetch } = useSubscription(subscriptionId);
  const deleteSubscription = useDeleteSubscription();
  const updateSubscription = useUpdateSubscription(subscriptionId);
  const { open, confirm } = useCancelSubscription(subscriptionId);
  const suggestCatalog = useSuggestCatalog();
  const [sheetVisible, setSheetVisible] = useState(false);
  const [cancelStep, setCancelStep] = useState<CancellationSheetStep>('destination');
  const [cancelData, setCancelData] = useState<CancellationDestinationResponse | null>(null);
  const [editing, setEditing] = useState(false);
  const [amountInput, setAmountInput] = useState('');
  const [renewalInput, setRenewalInput] = useState('');
  const [openingBrowser, setOpeningBrowser] = useState(false);
  const { colors } = useTheme();
  const bottomInset = useBottomTabInset();
  const styles = useThemedStyles((c) => ({
    root: { flex: 1 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    safe: { flex: 1, padding: 20 },
    scroll: { paddingBottom: 24 },
    hero: { alignItems: 'center', marginBottom: 20, gap: 12 },
    heroName: {
      fontSize: typography.h1.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
      textAlign: 'center',
    },
    heroMeta: { marginTop: 4 },
    scoreCard: {
      alignItems: 'center',
      paddingVertical: 16,
      paddingHorizontal: 24,
      marginBottom: 16,
      width: '100%',
    },
    scoreHint: {
      marginTop: 8,
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      textAlign: 'center',
    },
    infoCard: { marginBottom: 8 },
    action: { marginTop: 16 },
  }));

  const showConfirmAfterReturn = useCallback((result: CancellationDestinationResponse) => {
    setCancelData(result);
    setCancelStep('confirm');
    setSheetVisible(true);
  }, []);

  useCancellationReturn({
    subscriptionId,
    onReturned: showConfirmAfterReturn,
  });

  const closeCancelSheet = () => {
    setSheetVisible(false);
    setCancelStep('destination');
    clearPendingCancellationReturn(subscriptionId);
  };

  const handleBack = () => leaveSubscriptionDetail(origin);

  const handleSuggestCatalog = () => {
    if (!data || data.providerId) return;

    Alert.alert(
      t.subscriptions.suggestCatalog,
      t.subscriptions.suggestCatalogConfirm.replace('{name}', data.providerName),
      [
        { text: t.common.cancel, style: 'cancel' },
        {
          text: t.subscriptions.suggestCatalog,
          onPress: () => {
            void suggestCatalog
              .mutateAsync({
                subscriptionId: data.id,
                providerName: data.providerName,
                planName: data.planName ?? undefined,
                amount: data.amount,
                currency: data.currency,
                billingCycle: data.billingCycle,
                notes: data.notes ?? undefined,
              })
              .then(() => {
                Alert.alert('Cansy', t.subscriptions.suggestCatalogSuccess);
                void refetch();
              })
              .catch((error) => {
                const message =
                  error instanceof ApiClientError
                    ? error.message
                    : 'Öneri gönderilemedi.';
                Alert.alert('Cansy', message);
              });
          },
        },
      ],
    );
  };

  const handleDelete = () => {
    Alert.alert('Cansy', t.subscriptions.deleteConfirm, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: t.subscriptions.delete,
        style: 'destructive',
        onPress: () => {
          void deleteSubscription.mutateAsync(subscriptionId, {
            onSuccess: () => leaveSubscriptionDetail('subscriptions'),
          });
        },
      },
    ]);
  };

  const handleCancelPress = async () => {
    try {
      const result = await open.mutateAsync();
      setCancelData(result);
      setCancelStep('destination');
      setSheetVisible(true);
    } catch (error) {
      const message =
        error instanceof ApiClientError ? error.message : 'İptal başlatılamadı.';
      Alert.alert('Cansy', message);
    }
  };

  const handleProceed = async () => {
    if (!cancelData || openingBrowser) return;

    const url = cancelData.destination.url;
    if (!url) {
      setCancelStep('confirm');
      return;
    }

    setOpeningBrowser(true);
    setSheetVisible(false);

    try {
      await waitForUiSettle();

      const openResult = await openExternalUrl(url);

      if (openResult === 'in_app_browser') {
        clearPendingCancellationReturn(subscriptionId);
        setCancelStep('confirm');
        setSheetVisible(true);
        return;
      }

      markAwaitingCancellationReturn(subscriptionId, cancelData);
      setCancelStep('waiting');
      setSheetVisible(true);
    } catch {
      clearPendingCancellationReturn(subscriptionId);
      setCancelStep('destination');
      setSheetVisible(true);
      Alert.alert('Cansy', 'İptal sayfası açılamadı.');
    } finally {
      setOpeningBrowser(false);
    }
  };

  const handleWaitingDone = () => {
    if (!cancelData) return;
    setPendingCancellationStep(subscriptionId, 'confirm');
    setCancelStep('confirm');
  };

  const handleConfirm = async (result: 'cancelled' | 'not_cancelled' | 'unknown') => {
    if (!cancelData) return;

    try {
      const response = await confirm.mutateAsync({
        eventId: cancelData.eventId,
        result,
      });
      closeCancelSheet();
      void refetch();

      if (result === 'cancelled' && response.savingsAmount) {
        Alert.alert(
          'Cansy',
          t.subscriptions.cancelSuccess.replace(
            '{amount}',
            formatMoney(response.savingsAmount),
          ),
        );
      }
    } catch (error) {
      const message =
        error instanceof ApiClientError ? error.message : 'İptal kaydedilemedi.';
      Alert.alert('Cansy', message);
    }
  };

  const showInitialLoad = isPending && !data;

  if (showInitialLoad) {
    return (
      <AtmosphereBackground style={styles.center}>
        <ActivityIndicator color={colors.indigo} />
      </AtmosphereBackground>
    );
  }

  if (isError || !data) {
    return (
      <AtmosphereBackground style={styles.center}>
        <ScreenHeader onBack={handleBack} />
        <Text style={{ color: colors.inkSecondary }}>{t.common.loadError}</Text>
      </AtmosphereBackground>
    );
  }

  const isCancelled = data.status === 'cancelled';
  const canSuggestCatalog = !data.providerId && !data.catalogSuggestionSent && !isCancelled;
  const scoreBand =
    data.cansScore != null ? getCansyScoreBand(data.cansScore) : null;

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
    <View style={styles.root}>
      <AtmosphereBackground style={styles.root}>
        <SafeAreaView style={[styles.safe, { paddingBottom: bottomInset }]}>
          <ScreenHeader onBack={handleBack} />
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            <View style={styles.hero}>
              <ProviderLogo
                name={data.providerName}
                slug={data.providerSlug}
                logoUrl={data.providerLogoUrl}
                size={88}
                muted={isCancelled}
              />
              <Text style={styles.heroName}>
                {isCancelled
                  ? `${data.providerName} · ${t.subscriptions.cancelledBadge}`
                  : data.providerName}
              </Text>
              {!isCancelled ? (
                <View style={styles.heroMeta}>
                  <RenewalCountdownBadge daysUntilRenewal={data.daysUntilRenewal} />
                </View>
              ) : null}
            </View>

            {!isCancelled && data.cansScore != null && scoreBand ? (
              <GlassCard style={styles.scoreCard}>
                <CansyScoreRing score={data.cansScore} band={scoreBand} />
                <Text style={styles.scoreHint}>{t.subscriptions.scoreDetailHint}</Text>
              </GlassCard>
            ) : null}

            <GlassCard style={styles.infoCard}>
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
                  <DetailRow
                    label="Yenileme"
                    value={formatShortDate(data.nextRenewalDate)}
                  />
                </>
              )}
            </GlassCard>

            {!isCancelled && !editing ? (
              <GhostButton
                label={t.subscriptions.edit}
                onPress={startEditing}
                style={styles.action}
              />
            ) : null}

            {canSuggestCatalog ? (
              <GhostButton
                label={t.subscriptions.suggestCatalog}
                onPress={handleSuggestCatalog}
                loading={suggestCatalog.isPending}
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
          </ScrollView>
        </SafeAreaView>
      </AtmosphereBackground>

      <CancellationSheet
        visible={sheetVisible}
        step={cancelStep}
        data={cancelData}
        loading={open.isPending}
        openingBrowser={openingBrowser}
        confirming={confirm.isPending}
        onClose={closeCancelSheet}
        onProceed={() => void handleProceed()}
        onWaitingDone={handleWaitingDone}
        onConfirm={(result) => void handleConfirm(result)}
      />
    </View>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  const styles = useThemedStyles((c) => ({
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 16,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },
    label: {
      color: c.inkSecondary,
      fontSize: typography.caption.fontSize,
      flex: 1,
    },
    value: {
      color: c.ink,
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      flex: 1,
      textAlign: 'right',
    },
  }));

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}
