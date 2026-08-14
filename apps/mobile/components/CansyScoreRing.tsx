import Svg, { Circle } from 'react-native-svg';
import { Text, View } from 'react-native';
import { formatScoreBandLabel } from '@/lib/score-i18n';
import type { CansyScoreBand } from '@cansy/domain';
import { typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

interface CansyScoreRingProps {
  score: number;
  band: CansyScoreBand;
  size?: number;
}

export function CansyScoreRing({ score, band, size = 88 }: CansyScoreRingProps) {
  const stroke = Math.max(5, Math.round(size * 0.09));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(100, Math.max(0, score)) / 100;
  const offset = circumference * (1 - progress);
  const { colors } = useTheme();
  const styles = useThemedStyles((c) => ({
    wrap: {
      width: size,
      height: size,
      alignItems: 'center',
      justifyContent: 'center',
    },
    center: {
      position: 'absolute',
      alignItems: 'center',
    },
    score: {
      fontSize: size >= 72 ? typography.h1.fontSize : typography.h2.fontSize,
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
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.lavenderSoft}
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.indigo}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          rotation={-90}
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={styles.score}>{score}</Text>
        <Text style={styles.label}>{formatScoreBandLabel(band)}</Text>
      </View>
    </View>
  );
}
