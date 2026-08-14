import { useCallback, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import type { BillingCycle, CancellationDestinationResponse } from '@cansy/shared-types';
import { BILLING_CYCLES } from '@cansy/shared-types';
import { getCansyScoreBand } from '@cansy/domain';
import { Ionicons } from '@expo/vector-icons';
import { AtmosphereBackground } from '@/components/ui/AtmosphereBackground';
import {
  CANSY_SCORE_GAUGE_ARC_SPAN,
  CANSY_SCORE_GAUGE_WIDTH,
  CansyScoreArc,
} from '@/components/CansyScoreArc';
import { ProviderLogo } from '@/components/ProviderLogo';
import { SubscriptionReminderSection } from '@/components/SubscriptionReminderSection';
import { RenewalCountdownBadge } from '@/components/RenewalCountdownBadge';
import {
  CancellationSheet,
  type CancellationSheetStep,
} from '@/components/CancellationSheet';
import { CancellationSuccessSheet } from '@/components/CancellationSuccessSheet';
import { ThemedActionSheet } from '@/components/ThemedActionSheet';
import { DangerButton } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import {
  formatBillingCycle,
  formatLongDate,
  formatMoney,
  formatPriceWithCycle,
} from '@/lib/format';
import {
  clearPendingCancellationReturn,
  markAwaitingCancellationReturn,
  peekPendingCancellationReturn,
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
import {
  trackCancellationConfirmed,
  trackCancellationFailed,
  trackCancellationFailedFromError,
  trackCancellationOpened,
  trackCancellationUrlOpened,
  trackSubscriptionDeleted,
} from '@/lib/analytics-events';
import { showAppAlert } from '@/lib/app-alert';
import { leaveSubscriptionDetail, normalizeNavigationOrigin } from '@/lib/navigation';
import { openCancellationUrl } from '@/lib/open-external-url';
import { waitForUiSettle } from '@/lib/wait-for-ui-settle';
import { t } from '@/lib/i18n';
import { typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

type EditField = 'amount' | 'renewal' | 'cycle';

export default function SubscriptionDetailScreen() {
  const { id, origin: originParam } = useLocalSearchParams<{
    id: string;
    origin?: string | string[];
  }>();
  const subscriptionId = id ?? '';
  const origin = normalizeNavigationOrigin(originParam);
  const { data, isPending, isError, refetch } = useSubscription(subscriptionId);
  const deleteSubscription = useDeleteSubscription();
  const updateSubscription = useUpdateSubscription(subscriptionId);
  const { open, confirm } = useCancelSubscription(subscriptionId);
  const suggestCatalog = useSuggestCatalog();
  const [sheetVisible, setSheetVisible] = useState(false);
  const [cancelStep, setCancelStep] = useState<CancellationSheetStep>('destination');
  const [cancelData, setCancelData] = useState<CancellationDestinationResponse | null>(null);
  const [editField, setEditField] = useState<EditField | null>(null);
  const [draftAmount, setDraftAmount] = useState('');
  const [draftRenewal, setDraftRenewal] = useState('');
  const [draftCycle, setDraftCycle] = useState<BillingCycle>('monthly');
  const [openingBrowser, setOpeningBrowser] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [suggestConfirmVisible, setSuggestConfirmVisible] = useState(false);
  const [cancelSuccess, setCancelSuccess] = useState<{
    amount: number;
    currency: string;
    providerName: string;
  } | null>(null);
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 16);
  const styles = useThemedStyles((c) => ({
    root: { flex: 1 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    safe: { flex: 1, paddingHorizontal: 20 },
    body: { flex: 1 },
    scroll: { flexGrow: 1, paddingBottom: 8 },
    footer: { paddingTop: 10, marginTop: 'auto' },
    hero: {
      alignItems: 'center',
      paddingBottom: 12,
    },
    heroGlow: {
      position: 'absolute',
      top: 0,
      width: 160,
      height: 80,
      borderRadius: 80,
      backgroundColor: c.atmosphereIndigo,
    },
    heroName: {
      marginTop: 8,
      fontSize: typography.h1.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
      textAlign: 'center',
    },
    heroSubtitle: {
      marginTop: 4,
      fontSize: typography.body.fontSize,
      color: c.inkSecondary,
      textAlign: 'center',
    },
    heroMeta: { marginTop: 8 },
    scoreSection: {
      alignItems: 'center',
      paddingBottom: 12,
      marginBottom: 2,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },
    scoreLabel: {
      alignSelf: 'stretch',
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      marginBottom: 4,
    },
    scoreGaugeWrap: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    cycleChipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
    cycleChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.surfaceSolid,
    },
    cycleChipActive: { backgroundColor: c.indigo, borderColor: c.indigo },
    cycleChipText: { fontSize: typography.caption.fontSize, color: c.inkNavy },
    cycleChipTextActive: { color: c.onPrimary, fontWeight: '600' },
    inlineInput: {
      marginTop: 6,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
      fontSize: typography.body.fontSize,
      color: c.inkNavy,
      backgroundColor: c.surfaceSolid,
    },
    inlineActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
    inlineActionBtn: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: c.indigo,
    },
    inlineActionGhost: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: c.border,
    },
    inlineActionText: { color: c.onPrimary, fontSize: typography.caption.fontSize, fontWeight: '600' },
    inlineActionGhostText: { color: c.inkSecondary, fontSize: typography.caption.fontSize },
  }));

  const showConfirmAfterReturn = useCallback((result: CancellationDestinationResponse) => {
    setCancelData(result);
    setCancelStep('confirm');
    setSheetVisible(true);
  }, []);

  useCancellationReturn({
    subscriptionId,
    origin,
    onReturned: showConfirmAfterReturn,
  });

  const closeCancelSheet = () => {
    setSheetVisible(false);
    setCancelStep('destination');
    setOpeningBrowser(false);
    clearPendingCancellationReturn(subscriptionId);
  };

  const resumeCancelSheet = () => {
    const pending = peekPendingCancellationReturn(subscriptionId);
    setCancelStep(pending?.step ?? 'destination');
    setSheetVisible(true);
  };

  const handleBack = () => leaveSubscriptionDetail(origin);

  const handleMenu = () => {
    if (!data) return;
    setMenuVisible(true);
  };

  const confirmSuggestCatalog = () => {
    if (!data || data.providerId) return;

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
        showAppAlert(t.subscriptions.suggestCatalogSuccess);
        void refetch();
      })
      .catch((error) => {
        const message =
          error instanceof ApiClientError ? error.message : t.errors.suggestFailed;
        showAppAlert(message);
      });
  };

  const confirmDelete = () => {
    void deleteSubscription.mutateAsync(subscriptionId, {
      onSuccess: () => {
        trackSubscriptionDeleted({
          subscriptionId,
          source: 'detail_menu',
          wasCancelled: data?.status === 'cancelled',
        });
        leaveSubscriptionDetail('subscriptions');
      },
    });
  };

  const startEdit = (field: EditField) => {
    if (!data) return;
    setEditField(field);
    setDraftAmount(String(data.amount));
    setDraftRenewal(data.nextRenewalDate.slice(0, 10));
    setDraftCycle(data.billingCycle);
  };

  const cancelEdit = () => setEditField(null);

  const saveField = (field: EditField) => {
    if (!data) return;

    if (field === 'amount') {
      const amount = Number(draftAmount.replace(',', '.'));
      if (!Number.isFinite(amount) || amount <= 0) {
        showAppAlert(t.errors.invalidAmount);
        return;
      }
      void updateSubscription
        .mutateAsync({ amount })
        .then(() => {
          setEditField(null);
          void refetch();
        })
        .catch(showUpdateError);
      return;
    }

    if (field === 'renewal') {
      void updateSubscription
        .mutateAsync({ nextRenewalDate: draftRenewal })
        .then(() => {
          setEditField(null);
          void refetch();
        })
        .catch(showUpdateError);
      return;
    }

    void updateSubscription
      .mutateAsync({ billingCycle: draftCycle })
      .then(() => {
        setEditField(null);
        void refetch();
      })
      .catch(showUpdateError);
  };

  const showUpdateError = (error: unknown) => {
    const message =
      error instanceof ApiClientError ? error.message : t.errors.updateFailed;
    showAppAlert(message);
  };

  const handleCancelPress = async () => {
    if (openingBrowser) return;

    if (cancelData) {
      resumeCancelSheet();
      return;
    }

    try {
      const result = await open.mutateAsync();
      setCancelData(result);
      setCancelStep('destination');
      setSheetVisible(true);
      if (data) {
        trackCancellationOpened({
          subscriptionId: data.id,
          providerName: data.providerName,
        });
      }
    } catch (error) {
      const message =
        error instanceof ApiClientError ? error.message : t.errors.cancelStart;
      trackCancellationFailedFromError({ subscriptionId, stage: 'start' }, error);
      showAppAlert(message);
    }
  };

  const handleProceed = async () => {
    if (!cancelData || !data || openingBrowser) return;

    const url = cancelData.destination.url;
    if (!url) {
      setCancelStep('confirm');
      return;
    }

    setOpeningBrowser(true);
    setSheetVisible(false);

    try {
      const openResult = await openCancellationUrl(url, {
        prepareHost: async () => {
          setSheetVisible(false);
          await waitForUiSettle(400);
        },
      });

      trackCancellationUrlOpened({
        subscriptionId,
        providerName: data.providerName,
        browser: openResult,
      });

      if (openResult === 'in_app_browser') {
        clearPendingCancellationReturn(subscriptionId);
        setCancelStep('confirm');
        setSheetVisible(true);
        return;
      }

      markAwaitingCancellationReturn(subscriptionId, cancelData);
      setCancelStep('waiting');
      setSheetVisible(true);
    } catch (error) {
      clearPendingCancellationReturn(subscriptionId);
      setCancelStep('destination');
      setSheetVisible(true);
      trackCancellationFailed({ subscriptionId, stage: 'open_url', errorCode: 'open_failed' });
      showAppAlert(t.errors.cancelPageOpen);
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
      trackCancellationConfirmed({
        subscriptionId,
        result,
        savingsAmount: response.savingsAmount,
      });
      setCancelData(null);
      closeCancelSheet();
      void refetch();

      if (result === 'cancelled' && response.savingsAmount && data) {
        setCancelSuccess({
          amount: response.savingsAmount,
          currency: data.currency,
          providerName: data.providerName,
        });
      }
    } catch (error) {
      const message =
        error instanceof ApiClientError ? error.message : t.errors.cancelSave;
      trackCancellationFailedFromError({ subscriptionId, stage: 'confirm' }, error);
      showAppAlert(message);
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
  const canSuggestCatalog =
    !data.providerId && !data.catalogSuggestionSent && data.status !== 'cancelled';
  const scoreBand =
    data.cansScore != null ? getCansyScoreBand(data.cansScore) : null;
  const heroSubtitle = data.planName
    ? `${data.planName} · ${formatPriceWithCycle(data.amount, data.currency, data.billingCycle)}`
    : formatPriceWithCycle(data.amount, data.currency, data.billingCycle);

  return (
    <View style={styles.root}>
      <AtmosphereBackground style={styles.root}>
        <SafeAreaView style={[styles.safe, { paddingBottom: bottomInset }]} edges={['top']}>
          <ScreenHeader onBack={handleBack} onMenuPress={handleMenu} />

          <View style={styles.body}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scroll}
            >
              <View style={styles.hero}>
                <View style={styles.heroGlow} />
                <ProviderLogo
                  name={data.providerName}
                  slug={data.providerSlug}
                  logoUrl={data.providerLogoUrl}
                  size={64}
                  muted={isCancelled}
                />
                <Text style={styles.heroName}>{data.providerName}</Text>
                <Text style={styles.heroSubtitle}>{heroSubtitle}</Text>
                <View style={styles.heroMeta}>
                  <RenewalCountdownBadge
                    daysUntilRenewal={data.daysUntilRenewal}
                    cancelled={isCancelled}
                  />
                </View>
              </View>

              <GlassCard contentPadding={14}>
                {!isCancelled && data.cansScore != null && scoreBand ? (
                  <View style={styles.scoreSection}>
                    <Text style={styles.scoreLabel}>Cansy Score</Text>
                    <View style={styles.scoreGaugeWrap}>
                      <CansyScoreArc
                        score={data.cansScore}
                        band={scoreBand}
                        width={CANSY_SCORE_GAUGE_WIDTH}
                        arcSpan={CANSY_SCORE_GAUGE_ARC_SPAN}
                        showScore
                      />
                    </View>
                  </View>
                ) : null}

                <DetailRow
                  icon="albums-outline"
                  label={t.subscriptions.detailPlan}
                  value={data.planName ?? '—'}
                />

                <DetailRow
                  icon="calendar-outline"
                  label={t.subscriptions.detailRenewal}
                  value={formatLongDate(data.nextRenewalDate)}
                  editable={!isCancelled}
                  isEditing={editField === 'renewal'}
                  onEdit={() => startEdit('renewal')}
                  editContent={
                    <>
                      <TextInput
                        value={draftRenewal}
                        onChangeText={setDraftRenewal}
                        placeholder={t.add.dateFormatPlaceholder}
                        autoCapitalize="none"
                        style={styles.inlineInput}
                        placeholderTextColor={colors.inkTertiary}
                      />
                      <InlineEditActions
                        onSave={() => saveField('renewal')}
                        onCancel={cancelEdit}
                        loading={updateSubscription.isPending}
                      />
                    </>
                  }
                />

                <DetailRow
                  icon="repeat-outline"
                  label={t.subscriptions.detailCycle}
                  value={formatBillingCycle(data.billingCycle)}
                  editable={!isCancelled}
                  isEditing={editField === 'cycle'}
                  onEdit={() => startEdit('cycle')}
                  editContent={
                    <>
                      <View style={styles.cycleChipRow}>
                        {BILLING_CYCLES.map((cycle) => {
                          const active = draftCycle === cycle;
                          return (
                            <Pressable
                              key={cycle}
                              style={[styles.cycleChip, active && styles.cycleChipActive]}
                              onPress={() => setDraftCycle(cycle)}
                            >
                              <Text
                                style={[
                                  styles.cycleChipText,
                                  active && styles.cycleChipTextActive,
                                ]}
                              >
                                {formatBillingCycle(cycle)}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                      <InlineEditActions
                        onSave={() => saveField('cycle')}
                        onCancel={cancelEdit}
                        loading={updateSubscription.isPending}
                      />
                    </>
                  }
                />

                <DetailRow
                  icon="cash-outline"
                  label={t.subscriptions.detailAmount}
                  value={formatMoney(data.amount, data.currency)}
                  editable={!isCancelled}
                  isEditing={editField === 'amount'}
                  onEdit={() => startEdit('amount')}
                  editContent={
                    <>
                      <TextInput
                        value={draftAmount}
                        onChangeText={setDraftAmount}
                        keyboardType="decimal-pad"
                        style={styles.inlineInput}
                        placeholderTextColor={colors.inkTertiary}
                      />
                      <InlineEditActions
                        onSave={() => saveField('amount')}
                        onCancel={cancelEdit}
                        loading={updateSubscription.isPending}
                      />
                    </>
                  }
                />

                <DetailRow
                  icon="time-outline"
                  label={t.subscriptions.detailStart}
                  value={formatLongDate(data.startDate)}
                  isLast={isCancelled}
                />

                {!isCancelled ? (
                  <SubscriptionReminderSection subscriptionId={data.id} />
                ) : null}
              </GlassCard>
            </ScrollView>

            {!isCancelled ? (
              <View style={styles.footer}>
                <DangerButton
                  label={t.subscriptions.cancel}
                  onPress={() => void handleCancelPress()}
                  loading={open.isPending && !cancelData}
                />
              </View>
            ) : null}
          </View>
        </SafeAreaView>
      </AtmosphereBackground>

      <CancellationSheet
        visible={sheetVisible}
        step={cancelStep}
        data={cancelData}
        openingBrowser={openingBrowser}
        confirming={confirm.isPending}
        onClose={closeCancelSheet}
        onProceed={() => void handleProceed()}
        onWaitingDone={handleWaitingDone}
        onConfirm={(result) => void handleConfirm(result)}
      />

      <CancellationSuccessSheet
        visible={cancelSuccess !== null}
        amount={cancelSuccess?.amount ?? 0}
        currency={cancelSuccess?.currency ?? 'TRY'}
        providerName={cancelSuccess?.providerName}
        onClose={() => setCancelSuccess(null)}
      />

      <ThemedActionSheet
        visible={menuVisible}
        title={t.subscriptions.moreActions}
        options={[
          ...(canSuggestCatalog
            ? [
                {
                  label: t.subscriptions.suggestCatalog,
                  onPress: () => setSuggestConfirmVisible(true),
                },
              ]
            : []),
          {
            label: t.subscriptions.delete,
            onPress: () => setDeleteConfirmVisible(true),
            destructive: true,
          },
        ]}
        cancelLabel={t.common.cancel}
        onClose={() => setMenuVisible(false)}
      />

      <ThemedActionSheet
        visible={suggestConfirmVisible}
        title={t.subscriptions.suggestCatalog}
        message={t.subscriptions.suggestCatalogConfirm.replace('{name}', data.providerName)}
        options={[{ label: t.subscriptions.suggestCatalog, onPress: confirmSuggestCatalog }]}
        cancelLabel={t.common.cancel}
        onClose={() => setSuggestConfirmVisible(false)}
      />

      <ThemedActionSheet
        visible={deleteConfirmVisible}
        title="Cansy"
        message={t.subscriptions.deleteConfirm}
        options={[{ label: t.subscriptions.delete, onPress: confirmDelete, destructive: true }]}
        cancelLabel={t.common.cancel}
        onClose={() => setDeleteConfirmVisible(false)}
      />
    </View>
  );
}

function InlineEditActions({
  onSave,
  onCancel,
  loading,
}: {
  onSave: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  const styles = useThemedStyles((c) => ({
    row: { flexDirection: 'row', gap: 8, marginTop: 8 },
    save: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: c.indigo,
      opacity: loading ? 0.6 : 1,
    },
    cancel: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: c.border,
    },
    saveText: { color: c.onPrimary, fontSize: typography.caption.fontSize, fontWeight: '600' },
    cancelText: { color: c.inkSecondary, fontSize: typography.caption.fontSize },
  }));

  return (
    <View style={styles.row}>
      <Pressable style={styles.save} onPress={onSave} disabled={loading}>
        <Text style={styles.saveText}>{t.subscriptions.saveChanges}</Text>
      </Pressable>
      <Pressable style={styles.cancel} onPress={onCancel} disabled={loading}>
        <Text style={styles.cancelText}>{t.common.cancel}</Text>
      </Pressable>
    </View>
  );
}

function DetailRow({
  icon,
  label,
  value,
  editable = false,
  isEditing = false,
  onEdit,
  editContent,
  isLast = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  editable?: boolean;
  isEditing?: boolean;
  onEdit?: () => void;
  editContent?: ReactNode;
  isLast?: boolean;
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles((c) => ({
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
      paddingVertical: 9,
      borderBottomWidth: isLast ? 0 : 1,
      borderBottomColor: c.border,
    },
    iconWrap: { width: 28, alignItems: 'center', paddingTop: 2 },
    copy: { flex: 1 },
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
    editBtn: { padding: 4, marginTop: 2 },
  }));

  return (
    <View style={styles.row}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={18} color={colors.inkTertiary} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.label}>{label}</Text>
        {isEditing ? (
          editContent
        ) : (
          <Text style={styles.value}>{value}</Text>
        )}
      </View>
      {editable && !isEditing ? (
        <Pressable onPress={onEdit} style={styles.editBtn} hitSlop={8}>
          <Ionicons name="pencil" size={16} color={colors.indigo} />
        </Pressable>
      ) : null}
    </View>
  );
}
