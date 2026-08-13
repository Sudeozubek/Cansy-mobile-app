import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { CancellationDestinationResponse } from '@cansy/shared-types';
import { DangerButton, GhostButton, PrimaryButton } from '@/components/ui/Button';
import { formatMoney, formatRenewalLabel } from '@/lib/format';
import { colors as colorTokens, radius, typography } from '@/lib/theme';
import { useAppColorScheme } from '@/lib/use-app-color-scheme';
import { t } from '@/lib/i18n';

export type CancellationSheetStep = 'destination' | 'waiting' | 'confirm';

interface CancellationSheetProps {
  visible: boolean;
  step: CancellationSheetStep;
  data: CancellationDestinationResponse | null;
  loading?: boolean;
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
  loading,
  openingBrowser,
  confirming,
  onClose,
  onProceed,
  onWaitingDone,
  onConfirm,
}: CancellationSheetProps) {
  const insets = useSafeAreaInsets();
  const scheme = useAppColorScheme();
  const c = colorTokens[scheme];

  if (!visible || !data) {
    return null;
  }

  const sub = data.subscription;

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <View style={[styles.root, { backgroundColor: 'rgba(17,24,39,0.55)' }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel={t.common.cancel}
        />
        <View
          style={[
            styles.sheet,
            {
              paddingBottom: Math.max(insets.bottom, 20) + 12,
              backgroundColor: c.bg,
              borderColor: c.borderGlass,
            },
          ]}
        >
          {step === 'destination' ? (
            <>
              <View style={[styles.card, { backgroundColor: c.surfaceSolid, borderColor: c.borderGlass }]}>
                <Text style={[styles.title, { color: c.inkNavy }]}>{t.subscriptions.cancelTitle}</Text>
                <Text style={[styles.provider, { color: c.inkNavy }]}>{sub.providerName}</Text>
                <Text style={[styles.meta, { color: c.inkSecondary }]}>
                  {formatMoney(sub.amount, sub.currency)} ·{' '}
                  {formatRenewalLabel(sub.daysUntilRenewal)}
                </Text>
                <Text style={[styles.hint, { color: c.inkSecondary }]}>{data.destination.hint}</Text>
                {data.destination.instructions ? (
                  <Text style={[styles.instructions, { color: c.inkTertiary }]}>
                    {data.destination.instructions}
                  </Text>
                ) : null}
              </View>

              <DangerButton
                label={data.destination.buttonLabel}
                onPress={onProceed}
                loading={loading || openingBrowser}
                disabled={openingBrowser}
                style={styles.proceed}
              />
              <GhostButton label={t.common.cancel} onPress={onClose} />
            </>
          ) : null}

          {step === 'waiting' ? (
            <>
              <View style={[styles.card, { backgroundColor: c.surfaceSolid, borderColor: c.borderGlass }]}>
                <Text style={[styles.title, { color: c.inkNavy }]}>
                  {t.subscriptions.cancelWaitingTitle}
                </Text>
                <Text style={[styles.provider, { color: c.inkNavy }]}>{sub.providerName}</Text>
                <Text style={[styles.hint, { color: c.inkSecondary }]}>
                  {t.subscriptions.cancelWaitingHint}
                </Text>
              </View>

              <PrimaryButton
                label={t.subscriptions.cancelWaitingDone}
                onPress={onWaitingDone}
                style={styles.proceed}
              />
              <GhostButton label={t.common.cancel} onPress={onClose} />
            </>
          ) : null}

          {step === 'confirm' ? (
            <>
              <View style={[styles.card, { backgroundColor: c.surfaceSolid, borderColor: c.borderGlass }]}>
                <Text style={[styles.title, { color: c.inkNavy }]}>
                  {t.subscriptions.cancelConfirmTitle}
                </Text>
                <Text style={[styles.provider, { color: c.inkNavy }]}>{sub.providerName}</Text>
                <Text style={[styles.confirmHint, { color: c.inkSecondary }]}>
                  {formatMoney(sub.amount, sub.currency)} ·{' '}
                  {formatRenewalLabel(sub.daysUntilRenewal)}
                </Text>
              </View>

              <DangerButton
                label={t.subscriptions.cancelConfirmYes}
                onPress={() => onConfirm('cancelled')}
                loading={confirming}
                style={styles.proceed}
              />
              <GhostButton
                label={t.subscriptions.cancelConfirmNotYet}
                onPress={() => onConfirm('not_cancelled')}
                disabled={confirming}
              />
              <GhostButton
                label={t.subscriptions.cancelConfirmKeep}
                onPress={() => onConfirm('unknown')}
                disabled={confirming}
              />
            </>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    elevation: 100,
  },
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 12,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderBottomWidth: 0,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 16,
  },
  title: {
    fontSize: typography.h2.fontSize,
    fontWeight: '600',
    marginBottom: 8,
  },
  provider: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
  },
  meta: {
    marginTop: 4,
    fontSize: typography.caption.fontSize,
  },
  hint: {
    marginTop: 12,
    fontSize: typography.body.fontSize,
    lineHeight: 22,
  },
  instructions: {
    marginTop: 8,
    fontSize: typography.caption.fontSize,
    lineHeight: 18,
  },
  confirmHint: {
    fontSize: typography.body.fontSize,
    lineHeight: 22,
    marginBottom: 4,
  },
  proceed: { width: '100%' },
});
