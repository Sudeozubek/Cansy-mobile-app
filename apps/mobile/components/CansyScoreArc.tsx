import Svg, { Circle } from 'react-native-svg';
import { View } from 'react-native';
import { useTheme } from '@/lib/use-theme';

interface CansyScoreArcProps {
  score: number;
  width?: number;
}

/** 180° gauge — visual only, no duplicate score label (mockup v4-03). */
export function CansyScoreArc({ score, width = 76 }: CansyScoreArcProps) {
  const { colors } = useTheme();
  const stroke = 6;
  const radius = (width - stroke) / 2;
  const halfCircumference = Math.PI * radius;
  const progress = Math.min(100, Math.max(0, score)) / 100;
  const dashOffset = halfCircumference * (1 - progress);
  const height = radius + stroke / 2;
  const cx = width / 2;
  const cy = height;

  return (
    <View style={{ width, height, alignItems: 'center' }}>
      <Svg width={width} height={height}>
        <Circle
          cx={cx}
          cy={cy}
          r={radius}
          stroke={colors.lavenderSoft}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${halfCircumference} ${halfCircumference}`}
          rotation={180}
          origin={`${cx}, ${cy}`}
        />
        <Circle
          cx={cx}
          cy={cy}
          r={radius}
          stroke={colors.indigo}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${halfCircumference} ${halfCircumference}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          rotation={180}
          origin={`${cx}, ${cy}`}
        />
      </Svg>
    </View>
  );
}
