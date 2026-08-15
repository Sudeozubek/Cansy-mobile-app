import { Modal, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/ui/Button';
import { GhostButton } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { useTranslation } from '@/lib/i18n/use-translation';
import { typography } from '@/lib/theme';
import { useThemedStyles } from '@/lib/use-theme';

type ProductTourResumeSheetProps = {
  visible: boolean;
  onContinue: () => void;
  onRestart: () => void;
};

export function ProductTourResumeSheet({
  visible,
  onContinue,
  onRestart,
}: ProductTourResumeSheetProps) {
  const { t } = useTranslation();
  const styles = useThemedStyles((c) => ({
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      justifyContent: 'center',
      padding: 24,
    },
    title: {
      fontSize: typography.h2.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
      marginBottom: 8,
    },
    body: {
      fontSize: typography.body.fontSize,
      lineHeight: typography.body.lineHeight,
      color: c.inkSecondary,
      marginBottom: 20,
    },
    actions: {
      gap: 10,
    },
  }));

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onContinue}>
      <View style={styles.backdrop}>
        <GlassCard contentPadding={20}>
          <Text style={styles.title}>{t.productTour.resumeTitle}</Text>
          <Text style={styles.body}>{t.productTour.resumeBody}</Text>
          <View style={styles.actions}>
            <PrimaryButton label={t.productTour.resumeContinue} onPress={onContinue} />
            <GhostButton label={t.productTour.resumeRestart} onPress={onRestart} />
          </View>
        </GlassCard>
      </View>
    </Modal>
  );
}
