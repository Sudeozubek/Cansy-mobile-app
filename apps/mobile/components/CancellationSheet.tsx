import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { CancellationDestinationResponse } from '@cansy/shared-types';
import { DangerButton, GhostButton } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { formatMoney, formatRenewalLabel } from '@/lib/format';
import { colors, typography } from '@/lib/theme';
import { t } from '@/lib/i18n';

interface CancellationSheetProps {
  visible: boolean;
  data: CancellationDestinationResponse | null;
  loading?: boolean;
  onClose: () => void;
  onProceed: () => void;
}

export function CancellationSheet({
  visible,
  data,
  loading,
  onClose,
  onProceed,
}: CancellationSheetProps) {
  if (!data) return null;

  const sub = data.subscription;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <GlassCard>
            <Text style={styles.title}>{t.subscriptions.cancelTitle}</Text>
            <Text style={styles.provider}>{sub.providerName}</Text>
            <Text style={styles.meta}>
              {formatMoney(sub.amount, sub.currency)} · {formatRenewalLabel(sub.daysUntilRenewal)}
            </Text>
            <Text style={styles.hint}>{data.destination.hint}</Text>
            {data.destination.instructions ? (
              <Text style={styles.instructions}>{data.destination.instructions}</Text>
            ) : null}
          </GlassCard>

          <DangerButton
            label={data.destination.buttonLabel}
            onPress={onProceed}
            loading={loading}
            style={styles.proceed}
          />
          <GhostButton label={t.common.cancel} onPress={onClose} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17,24,39,0.35)',
    justifyContent: 'flex-end',
  },
  sheet: {
    padding: 20,
    paddingBottom: 40,
    gap: 12,
  },
  title: {
    fontSize: typography.h2.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
    marginBottom: 8,
  },
  provider: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.light.inkNavy,
  },
  meta: {
    marginTop: 4,
    fontSize: typography.caption.fontSize,
    color: colors.light.inkSecondary,
  },
  hint: {
    marginTop: 12,
    fontSize: typography.body.fontSize,
    color: colors.light.inkSecondary,
  },
  instructions: {
    marginTop: 8,
    fontSize: typography.caption.fontSize,
    color: colors.light.inkTertiary,
    lineHeight: 18,
  },
  proceed: { width: '100%' },
});
