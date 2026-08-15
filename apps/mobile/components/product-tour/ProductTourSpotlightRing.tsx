import { StyleSheet } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import type { SpotlightRect } from '@/lib/product-tour/types';

type ProductTourSpotlightRingProps = {
  width: number;
  height: number;
  hole: SpotlightRect;
  ringColor: string;
  glowColor: string;
  glowOpacity: number;
};

const GLOW_INSET = 4;
const RING_WIDTH = 2;
const GLOW_WIDTH = 1;

/** SVG stroke ring — consistent rounded corners in light and dark mode. */
export function ProductTourSpotlightRing({
  width,
  height,
  hole,
  ringColor,
  glowColor,
  glowOpacity,
}: ProductTourSpotlightRingProps) {
  const glowX = hole.x - GLOW_INSET;
  const glowY = hole.y - GLOW_INSET;
  const glowW = hole.width + GLOW_INSET * 2;
  const glowH = hole.height + GLOW_INSET * 2;
  const glowRadius = hole.borderRadius + GLOW_INSET;

  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Rect
        x={glowX}
        y={glowY}
        width={glowW}
        height={glowH}
        rx={glowRadius}
        ry={glowRadius}
        fill="none"
        stroke={glowColor}
        strokeWidth={GLOW_WIDTH}
        opacity={glowOpacity}
      />
      <Rect
        x={hole.x}
        y={hole.y}
        width={hole.width}
        height={hole.height}
        rx={hole.borderRadius}
        ry={hole.borderRadius}
        fill="none"
        stroke={ringColor}
        strokeWidth={RING_WIDTH}
      />
    </Svg>
  );
}
