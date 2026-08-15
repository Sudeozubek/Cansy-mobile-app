import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, Mask, Rect } from 'react-native-svg';
import type { SpotlightRect } from '@/lib/product-tour/types';

type ProductTourDimMaskProps = {
  width: number;
  height: number;
  scrimColor: string;
  hole: SpotlightRect;
};

/** Rounded spotlight cutout — avoids square dim corners on light mode. */
export function ProductTourDimMask({ width, height, scrimColor, hole }: ProductTourDimMaskProps) {
  const maskId = useId().replace(/:/g, '');

  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="auto">
      <Defs>
        <Mask id={maskId}>
          <Rect width={width} height={height} fill="white" />
          <Rect
            x={hole.x}
            y={hole.y}
            width={hole.width}
            height={hole.height}
            rx={hole.borderRadius}
            ry={hole.borderRadius}
            fill="black"
          />
        </Mask>
      </Defs>
      <Rect width={width} height={height} fill={scrimColor} mask={`url(#${maskId})`} />
    </Svg>
  );
}
