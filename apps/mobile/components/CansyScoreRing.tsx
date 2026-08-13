import Svg, { Circle } from 'react-native-svg';
import { Text, View } from 'react-native';
import { getCansyScoreLabel } from '@cansy/domain';
import type { CansyScoreBand } from '@cansy/domain';
import { typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

interface CansyScoreRingProps {
  score: number;
  band: CansyScoreBand;
}

const SIZE = 88;
const STROKE = 8;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function CansyScoreRing({ score, band }: CansyScoreRingProps) {
  const progress = Math.min(100, Math.max(0, score)) / 100;
  const offset = CIRCUMFERENCE * (1 - progress);
  const { colors } = useTheme();
  const styles = useThemedStyles((c) => ({
    wrap: {
      width: SIZE,
      height: SIZE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    center: {
      position: 'absolute',
      alignItems: 'center',
    },
    score: {
      fontSize: typography.h1.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
    },
    label: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      marginTop: 2,
    },
  }));

  return (
    <View style={styles.wrap}>
      <Svg width={SIZE} height={SIZE}>
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke={colors.lavenderSoft}
          strokeWidth={STROKE}
          fill="none"
        />
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke={colors.indigo}
          strokeWidth={STROKE}
          fill="none"
          strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          rotation={-90}
          origin={`${SIZE / 2}, ${SIZE / 2}`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={styles.score}>{score}</Text>
        <Text style={styles.label}>{getCansyScoreLabel(band)}</Text>
      </View>
    </View>
  );
}
