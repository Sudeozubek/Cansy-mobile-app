import type { CansyScoreBand } from '@cansy/domain';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import {
  CANSY_SCORE_GAUGE_ARC_SPAN,
  CANSY_SCORE_GAUGE_WIDTH,
  CansyScoreArc,
} from '@/components/CansyScoreArc';
import { GlassCard } from '@/components/ui/GlassCard';
import { typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

interface HomeCansyScoreCardProps {
  score: number;
  band: CansyScoreBand;
  title: string;
  onPress: () => void;
  onInfoPress: () => void;
}

const CARD_SIZE = 176;

export function HomeCansyScoreCard({
  score,
  band,
  title,
  onPress,
  onInfoPress,
}: HomeCansyScoreCardProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles((c) => ({
    card: {
      width: CARD_SIZE,
      minHeight: CARD_SIZE,
    },
    inner: {
      flex: 1,
      width: '100%',
      minHeight: CARD_SIZE - 28,
      justifyContent: 'space-between',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    title: {
      flex: 1,
      fontSize: typography.caption.fontSize,
      fontWeight: '500',
      color: c.inkSecondary,
    },
    infoBtn: {
      width: 22,
      height: 22,
      borderRadius: 11,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.surfaceSolid,
      borderWidth: 1,
      borderColor: c.border,
    },
    gaugeWrap: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 4,
      paddingBottom: 2,
    },
  }));

  return (
    <Pressable onPress={onPress}>
      <GlassCard contentPadding={14} style={styles.card}>
        <View style={styles.inner}>
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            <Pressable
              style={styles.infoBtn}
              onPress={(event) => {
                event.stopPropagation();
                onInfoPress();
              }}
              accessibilityLabel={title}
              hitSlop={8}
            >
              <Ionicons name="information-circle-outline" size={14} color={colors.inkTertiary} />
            </Pressable>
          </View>
          <View style={styles.gaugeWrap}>
            <CansyScoreArc
              score={score}
              band={band}
              width={CANSY_SCORE_GAUGE_WIDTH}
              arcSpan={CANSY_SCORE_GAUGE_ARC_SPAN}
              showScore
            />
          </View>
        </View>
      </GlassCard>
    </Pressable>
  );
}
