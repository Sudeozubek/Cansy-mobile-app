import { formatScoreBandLabel } from '@/lib/score-i18n';
import type { CansyScoreBand } from '@cansy/domain';
import Svg, { Circle, Path } from 'react-native-svg';
import { Text, View } from 'react-native';
import { typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

/** Shared gauge sizing — home dashboard and subscription detail stay in sync. */
export const CANSY_SCORE_GAUGE_WIDTH = 148;
export const CANSY_SCORE_GAUGE_ARC_SPAN = 220;
export const CANSY_SCORE_GAUGE_STROKE = 9;

interface CansyScoreArcProps {
  score: number;
  width?: number;
  band?: CansyScoreBand;
  /** Show score + band label inside the arc (home dashboard). */
  showScore?: boolean;
  /** Visible arc span in degrees — 220° reads more premium than a flat semicircle. */
  arcSpan?: number;
}

function polar(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function describeArc(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
): string {
  const start = polar(cx, cy, radius, startAngle);
  const end = polar(cx, cy, radius, endAngle);
  const span = endAngle - startAngle;
  const largeArc = span > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

function arcLength(radius: number, spanDegrees: number): number {
  return (2 * Math.PI * radius * spanDegrees) / 360;
}

/** Premium gauge arc — dashboard uses ~220° span; detail stays compact. */
export function CansyScoreArc({
  score,
  width = 76,
  band,
  showScore = false,
  arcSpan,
}: CansyScoreArcProps) {
  const { colors } = useTheme();
  const stroke = showScore
    ? CANSY_SCORE_GAUGE_STROKE
    : Math.max(6, Math.round(width * 0.058));
  const radius = (width - stroke * 2) / 2;
  const span = Math.min(
    250,
    Math.max(160, arcSpan ?? (showScore ? CANSY_SCORE_GAUGE_ARC_SPAN : 180)),
  );
  const startAngle = -span / 2;
  const endAngle = span / 2;
  const cx = width / 2;
  const cy = showScore ? width * 0.52 : radius + stroke / 2;
  const viewHeight = showScore ? width * 0.68 : radius + stroke / 2;
  const trackPath = describeArc(cx, cy, radius, startAngle, endAngle);
  const trackLen = arcLength(radius, span);
  const progress = Math.min(100, Math.max(0, score)) / 100;
  const dashOffset = trackLen * (1 - progress);
  const progressAngle = startAngle + span * progress;
  const thumbPoint = polar(cx, cy, radius, progressAngle);
  const thumbRadius = stroke / 2 + 1.5;

  const styles = useThemedStyles((c) => ({
    score: {
      fontSize: showScore ? 30 : typography.h1.fontSize,
      lineHeight: showScore ? 34 : typography.h1.lineHeight,
      fontWeight: '600',
      color: c.inkNavy,
      textAlign: 'center',
    },
    label: {
      fontSize: typography.caption.fontSize,
      color: c.inkSecondary,
      textAlign: 'center',
      marginTop: 2,
    },
    scoreOverlay: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: showScore ? 4 : 0,
      alignItems: 'center',
    },
    wrap: {
      width,
      height: viewHeight,
      alignItems: 'center',
      justifyContent: 'flex-end',
    },
  }));

  return (
    <View style={styles.wrap}>
      <Svg width={width} height={viewHeight}>
        <Path
          d={trackPath}
          stroke={colors.lavenderSoft}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d={trackPath}
          stroke={colors.indigo}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={`${trackLen} ${trackLen}`}
          strokeDashoffset={dashOffset}
        />
        {showScore && progress > 0.02 ? (
          <Circle
            cx={thumbPoint.x}
            cy={thumbPoint.y}
            r={thumbRadius}
            fill={colors.onPrimary}
            stroke={colors.indigo}
            strokeWidth={2}
          />
        ) : null}
      </Svg>
      {showScore && band ? (
        <View style={styles.scoreOverlay} pointerEvents="none">
          <Text style={styles.score}>{score}</Text>
          <Text style={styles.label}>{formatScoreBandLabel(band)}</Text>
        </View>
      ) : null}
    </View>
  );
}
