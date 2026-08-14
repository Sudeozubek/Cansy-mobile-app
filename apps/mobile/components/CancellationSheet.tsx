import { Text, View } from 'react-native';
import type { CancellationDestinationResponse } from '@cansy/shared-types';
import { DangerButton, PrimaryButton, SecondaryButton } from '@/components/ui/Button';
import { GlassBottomSheet } from '@/components/ui/GlassBottomSheet';
import { formatMoney, formatRenewalLabel } from '@/lib/format';
import { radius, typography } from '@/lib/theme';
import { useThemedStyles } from '@/lib/use-theme';
import { useTranslation } from '@/lib/i18n/use-translation';

export type CancellationSheetStep = 'destination' | 'waiting' | 'confirm';

interface CancellationSheetProps {
  visible: boolean;
  step: CancellationSheetStep;
  data: CancellationDestinationResponse | null;
  openingBrowser?: boolean;
  confirming?: boolean;
  onClose: () => void;
  onProceed: () => void;
  onWaitingDone: () => void;
  onConfirm: (result: 'cancelled' | 'not_cancelled' | 'unknown') => void;
}

export function CancellationSheet({
  visible,
  step,
  data,
  openingBrowser,
  confirming,
  onClose,
  onProceed,
  onWaitingDone,
  onConfirm,
}: CancellationSheetProps) {
  const { t } = useTranslation();
  const styles = useThemedStyles((c) => ({
    card: {
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: c.borderGlass,
      backgroundColor: c.surfaceSolid,
      padding: 16,
    },
    title: {
      fontSize: typography.h2.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
      marginBottom: 8,
    },
    provider: {
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
    },
    meta: {
      marginTop: 4,
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
    },
    hint: {
      marginTop: 12,
      fontSize: typography.body.fontSize,
      lineHeight: 22,
      color: c.inkSecondary,
    },
    instructions: {
      marginTop: 8,
      fontSize: typography.caption.fontSize,
      lineHeight: 18,
      color: c.inkTertiary,
    },
    confirmHint: {
      fontSize: typography.body.fontSize,
      lineHeight: 22,
      marginBottom: 4,
      color: c.inkSecondary,
    },
    cardAction: {
      marginTop: 14,
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor: c.border,
    },
    cardActionBtn: { width: '100%' },
    proceed: { width: '100%' },
    dismiss: { width: '100%' },
  }));

  if (!visible || !data) {
    return null;
  }

  const sub = data.subscription;

  return (
    <GlassBottomSheet visible={visible} onClose={onClose} dismissLabel={t.common.cancel}>
      {step === 'destination' ? (
        <>
          <View style={styles.card}>
            <Text style={styles.title}>{t.subscriptions.cancelTitle}</Text>
            <Text style={styles.provider}>{sub.providerName}</Text>
            <Text style={styles.meta}>
              {formatMoney(sub.amount, sub.currency)} · {formatRenewalLabel(sub.daysUntilRenewal)}
            </Text>
            <Text style={styles.hint}>{data.destination.hint}</Text>
            {data.destination.instructions ? (
              <Text style={styles.instructions}>{data.destination.instructions}</Text>
            ) : null}
          </View>

          <DangerButton
            label={data.destination.buttonLabel}
            onPress={onProceed}
            loading={openingBrowser}
            disabled={openingBrowser}
            style={styles.proceed}
          />
          <SecondaryButton label={t.common.cancel} onPress={onClose} style={styles.dismiss} />
        </>
      ) : null}

      {step === 'waiting' ? (
        <>
          <View style={styles.card}>
            <Text style={styles.title}>{t.subscriptions.cancelWaitingTitle}</Text>
            <Text style={styles.provider}>{sub.providerName}</Text>
            <Text style={styles.hint}>{t.subscriptions.cancelWaitingHint}</Text>
          </View>

          <PrimaryButton
            label={t.subscriptions.cancelWaitingDone}
            onPress={onWaitingDone}
            style={styles.proceed}
          />
          <SecondaryButton label={t.common.cancel} onPress={onClose} style={styles.dismiss} />
        </>
      ) : null}

      {step === 'confirm' ? (
        <>
          <View style={styles.card}>
            <Text style={styles.title}>{t.subscriptions.cancelConfirmTitle}</Text>
            <Text style={styles.provider}>{sub.providerName}</Text>
            <Text style={styles.confirmHint}>
              {formatMoney(sub.amount, sub.currency)} · {formatRenewalLabel(sub.daysUntilRenewal)}
            </Text>
            <View style={styles.cardAction}>
              <SecondaryButton
                label={t.subscriptions.cancelConfirmNotYet}
                onPress={() => onConfirm('not_cancelled')}
                disabled={confirming}
                style={styles.cardActionBtn}
              />
            </View>
          </View>

          <DangerButton
            label={t.subscriptions.cancelConfirmYes}
            onPress={() => onConfirm('cancelled')}
            loading={confirming}
            style={styles.proceed}
          />
        </>
      ) : null}
    </GlassBottomSheet>
  );
}
