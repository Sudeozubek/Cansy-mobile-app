import { Ionicons } from '@expo/vector-icons';
import { useId } from 'react';
import { Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { GlassCard } from '@/components/ui/GlassCard';
import { formatMoney } from '@/lib/format';
import { useTranslation } from '@/lib/i18n/use-translation';
import { typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

interface SavingsSummaryCardProps {
  confirmedAmount: number;
  potentialAmount: number;
  currency?: string;
}

/** Mockup v4 — unified savings row with green gradient, divider, checkmark. */
export function SavingsSummaryCard({
  confirmedAmount,
  potentialAmount,
  currency = 'TRY',
}: SavingsSummaryCardProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const gradientId = useId().replace(/:/g, '');
  const styles = useThemedStyles((c) => ({
    row: {
      flexDirection: 'row',
      minHeight: 96,
      overflow: 'hidden',
    },
    gradientLayer: {
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      width: '58%',
    },
    half: {
      flex: 1,
      paddingVertical: 16,
      paddingHorizontal: 14,
      justifyContent: 'center',
    },
    confirmedHalf: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    checkCircle: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: c.successSoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 2,
    },
    confirmedBody: { flex: 1 },
    confirmedAmount: {
      fontSize: typography.h1.fontSize,
      lineHeight: typography.h1.lineHeight,
      fontWeight: '700',
      color: c.success,
    },
    confirmedLabel: {
      marginTop: 1,
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.success,
    },
    confirmedHint: {
      marginTop: 4,
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
    },
    divider: {
      width: 1,
      backgroundColor: c.border,
      marginVertical: 14,
    },
    potentialAmount: {
      fontSize: typography.h1.fontSize,
      lineHeight: typography.h1.lineHeight,
      fontWeight: '700',
      color: c.inkNavy,
    },
    potentialLabel: {
      marginTop: 1,
      fontSize: typography.body.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
    },
    potentialHint: {
      marginTop: 4,
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
    },
  }));

  return (
    <GlassCard contentPadding={0}>
      <View style={styles.row}>
        <View style={styles.gradientLayer} pointerEvents="none">
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor={colors.success} stopOpacity={0.14} />
                <Stop offset="0.55" stopColor={colors.success} stopOpacity={0.06} />
                <Stop offset="1" stopColor={colors.success} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill={`url(#${gradientId})`} />
          </Svg>
        </View>

        <View style={[styles.half, styles.confirmedHalf]}>
          <View style={styles.checkCircle}>
            <Ionicons name="checkmark" size={16} color={colors.success} />
          </View>
          <View style={styles.confirmedBody}>
            <Text style={styles.confirmedAmount}>{formatMoney(confirmedAmount, currency)}</Text>
            <Text style={styles.confirmedLabel}>{t.savings.confirmed}</Text>
            <Text style={styles.confirmedHint}>{t.savings.confirmedHint}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.half}>
          <Text style={styles.potentialAmount}>{formatMoney(potentialAmount, currency)}</Text>
          <Text style={styles.potentialLabel}>{t.savings.potential}</Text>
          <Text style={styles.potentialHint}>{t.savings.potentialHint}</Text>
        </View>
      </View>
    </GlassCard>
  );
}
