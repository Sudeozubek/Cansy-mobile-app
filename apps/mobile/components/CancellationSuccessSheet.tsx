import { Ionicons } from '@expo/vector-icons';
import { useId } from 'react';
import { Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { PrimaryButton } from '@/components/ui/Button';
import { GlassBottomSheet } from '@/components/ui/GlassBottomSheet';
import { formatMoney } from '@/lib/format';
import { useTranslation } from '@/lib/i18n/use-translation';
import { radius, typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

interface CancellationSuccessSheetProps {
  visible: boolean;
  amount: number;
  currency: string;
  providerName?: string;
  onClose: () => void;
}

export function CancellationSuccessSheet({
  visible,
  amount,
  currency,
  providerName,
  onClose,
}: CancellationSuccessSheetProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const gradientId = useId().replace(/:/g, '');
  const styles = useThemedStyles((c) => ({
    card: {
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: c.borderGlass,
      backgroundColor: c.surfaceSolid,
      overflow: 'hidden',
    },
    gradientLayer: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: 0,
      height: 120,
    },
    body: {
      padding: 20,
      alignItems: 'center',
    },
    iconWrap: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: c.successSoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 14,
    },
    amount: {
      fontSize: typography.h1.fontSize,
      lineHeight: typography.h1.lineHeight,
      fontWeight: '700',
      color: c.success,
      textAlign: 'center',
    },
    title: {
      marginTop: 6,
      fontSize: typography.h2.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
      textAlign: 'center',
    },
    message: {
      marginTop: 8,
      fontSize: typography.body.fontSize,
      lineHeight: 22,
      color: c.inkSecondary,
      textAlign: 'center',
    },
    provider: {
      marginTop: 4,
      fontSize: typography.caption.fontSize,
      color: c.inkTertiary,
      textAlign: 'center',
    },
    action: { width: '100%' },
  }));

  if (!visible) {
    return null;
  }

  return (
    <GlassBottomSheet
      visible={visible}
      onClose={onClose}
      dismissLabel={t.subscriptions.cancelSuccessDone}
    >
      <View style={styles.card}>
        <View style={styles.gradientLayer} pointerEvents="none">
          <Svg width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={colors.success} stopOpacity={0.16} />
                <Stop offset="1" stopColor={colors.success} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill={`url(#${gradientId})`} />
          </Svg>
        </View>

        <View style={styles.body}>
          <View style={styles.iconWrap}>
            <Ionicons name="checkmark" size={28} color={colors.success} />
          </View>
          <Text style={styles.amount}>{formatMoney(amount, currency)}</Text>
          <Text style={styles.title}>{t.subscriptions.cancelSuccessTitle}</Text>
          <Text style={styles.message}>{t.subscriptions.cancelSuccessMessage}</Text>
          {providerName ? <Text style={styles.provider}>{providerName}</Text> : null}
        </View>
      </View>

      <PrimaryButton label={t.subscriptions.cancelSuccessDone} onPress={onClose} style={styles.action} />
    </GlassBottomSheet>
  );
}
