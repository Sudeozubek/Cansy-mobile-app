import type { MonthlySpendPoint } from '@cansy/shared-types';
import { useMemo } from 'react';
import { Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { GlassCard } from '@/components/ui/GlassCard';
import { t } from '@/lib/i18n';
import { typography } from '@/lib/theme';
import { useTheme, useThemedStyles } from '@/lib/use-theme';

interface MonthlySpendChartProps {
  points: MonthlySpendPoint[];
}

const CHART_HEIGHT = 168;
const PLOT_LEFT = 8;
const PLOT_RIGHT = 52;
const PLOT_TOP = 12;
const PLOT_BOTTOM = 20;

function formatAxisMoney(amount: number): string {
  if (amount >= 1000) {
    return `₺${(amount / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}k`;
  }
  return `₺${amount.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}`;
}

function buildNiceScale(maxValue: number): { max: number; ticks: number[] } {
  if (maxValue <= 0) {
    return { max: 400, ticks: [0, 100, 200, 300, 400] };
  }
  const rawStep = maxValue / 4;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const normalized = rawStep / magnitude;
  const niceUnit =
    normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  const step = niceUnit * magnitude;
  const max = step * 4;
  return { max, ticks: [0, step, step * 2, step * 3, max] };
}

function toPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  const [first, ...rest] = points;
  const segments = rest.map((point) => `L ${point.x} ${point.y}`).join(' ');
  return `M ${first?.x ?? 0} ${first?.y ?? 0} ${segments}`;
}

function toAreaPath(
  points: Array<{ x: number; y: number }>,
  baselineY: number,
): string {
  if (points.length === 0) return '';
  const line = toPath(points);
  const last = points[points.length - 1];
  const first = points[0];
  if (!last || !first) return '';
  return `${line} L ${last.x} ${baselineY} L ${first.x} ${baselineY} Z`;
}

export function MonthlySpendChart({ points }: MonthlySpendChartProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles((c) => ({
    sectionTitle: {
      fontSize: typography.h2.fontSize,
      fontWeight: '600',
      color: c.inkNavy,
      marginBottom: 12,
    },
    chartWrap: {
      paddingTop: 4,
      paddingBottom: 8,
      paddingHorizontal: 4,
    },
  }));

  const chart = useMemo(() => {
    const width = 320;
    const plotWidth = width - PLOT_LEFT - PLOT_RIGHT;
    const plotHeight = CHART_HEIGHT - PLOT_TOP - PLOT_BOTTOM;
    const baselineY = PLOT_TOP + plotHeight;
    const maxValue = Math.max(...points.map((point) => point.amount), 0);
    const { max, ticks } = buildNiceScale(maxValue);

    const coords = points.map((point, index) => {
      const x =
        points.length === 1
          ? PLOT_LEFT + plotWidth
          : PLOT_LEFT + (index / (points.length - 1)) * plotWidth;
      const y = PLOT_TOP + plotHeight - (point.amount / max) * plotHeight;
      return { x, y, amount: point.amount };
    });

    const linePath = toPath(coords);
    const areaPath = toAreaPath(coords, baselineY);
    const lastPoint = coords[coords.length - 1];

    return { width, max, ticks, linePath, areaPath, lastPoint, baselineY, plotHeight };
  }, [points]);

  if (!points.some((point) => point.amount > 0)) {
    return null;
  }

  return (
    <View>
      <Text style={styles.sectionTitle}>{t.home.monthlySpendChart}</Text>
      <GlassCard>
        <View style={styles.chartWrap}>
          <Svg width="100%" height={CHART_HEIGHT} viewBox={`0 0 ${chart.width} ${CHART_HEIGHT}`}>
            <Defs>
              <LinearGradient id="spendArea" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={colors.indigo} stopOpacity={0.22} />
                <Stop offset="1" stopColor={colors.indigo} stopOpacity={0.02} />
              </LinearGradient>
            </Defs>

            {chart.ticks.map((tick) => {
              const y = chart.baselineY - (tick / chart.max) * chart.plotHeight;
              return (
                <Line
                  key={tick}
                  x1={PLOT_LEFT}
                  y1={y}
                  x2={chart.width - PLOT_RIGHT}
                  y2={y}
                  stroke={colors.border}
                  strokeWidth={1}
                  strokeDasharray="4 6"
                />
              );
            })}

            {chart.areaPath ? <Path d={chart.areaPath} fill="url(#spendArea)" /> : null}
            {chart.linePath ? (
              <Path
                d={chart.linePath}
                stroke={colors.indigo}
                strokeWidth={2.5}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}

            {chart.lastPoint ? (
              <Circle
                cx={chart.lastPoint.x}
                cy={chart.lastPoint.y}
                r={5}
                fill={colors.indigo}
                stroke={colors.surfaceSolid}
                strokeWidth={2}
              />
            ) : null}

            {chart.ticks.map((tick) => {
              const y = chart.baselineY - (tick / chart.max) * chart.plotHeight;
              return (
                <SvgText
                  key={`label-${tick}`}
                  x={chart.width - 6}
                  y={y + 4}
                  fontSize={10}
                  fill={colors.inkTertiary}
                  textAnchor="end"
                >
                  {formatAxisMoney(tick)}
                </SvgText>
              );
            })}
          </Svg>
        </View>
      </GlassCard>
    </View>
  );
}
