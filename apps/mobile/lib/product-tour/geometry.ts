import type { LayoutRect, SpotlightRect } from './types';

export const SPOTLIGHT_PADDING = 10;
export const SPOTLIGHT_BORDER_RADIUS = 16;
export const TOOLTIP_ESTIMATED_HEIGHT = 268;
export const TOOLTIP_VERTICAL_GAP = 16;

export function expandRect(rect: LayoutRect, padding: number): SpotlightRect {
  return {
    x: rect.x - padding,
    y: rect.y - padding,
    width: rect.width + padding * 2,
    height: rect.height + padding * 2,
    borderRadius: SPOTLIGHT_BORDER_RADIUS,
  };
}

export type DimRect = LayoutRect;

/** Four-rectangle dimming mask around a spotlight hole — efficient on all platforms. */
export function buildDimmingRects(
  screenWidth: number,
  screenHeight: number,
  hole: SpotlightRect,
): DimRect[] {
  const left = Math.max(0, hole.x);
  const top = Math.max(0, hole.y);
  const right = Math.min(screenWidth, hole.x + hole.width);
  const bottom = Math.min(screenHeight, hole.y + hole.height);

  return [
    { x: 0, y: 0, width: screenWidth, height: top },
    { x: 0, y: bottom, width: screenWidth, height: Math.max(0, screenHeight - bottom) },
    { x: 0, y: top, width: left, height: Math.max(0, bottom - top) },
    { x: right, y: top, width: Math.max(0, screenWidth - right), height: Math.max(0, bottom - top) },
  ];
}

export type TooltipPlacement = 'above' | 'below';

export function pickTooltipPlacement(
  hole: SpotlightRect,
  screenHeight: number,
  tooltipHeight = TOOLTIP_ESTIMATED_HEIGHT,
): TooltipPlacement {
  const spaceBelow = screenHeight - (hole.y + hole.height);
  const spaceAbove = hole.y;

  if (spaceBelow >= tooltipHeight + TOOLTIP_VERTICAL_GAP) {
    return 'below';
  }
  if (spaceAbove >= tooltipHeight + TOOLTIP_VERTICAL_GAP) {
    return 'above';
  }
  return spaceBelow >= spaceAbove ? 'below' : 'above';
}

export function computeTooltipTop(
  hole: SpotlightRect,
  placement: TooltipPlacement,
  tooltipHeight: number,
  screenHeight: number,
): number {
  if (placement === 'below') {
    return Math.min(
      hole.y + hole.height + TOOLTIP_VERTICAL_GAP,
      screenHeight - tooltipHeight - 12,
    );
  }
  return Math.max(12, hole.y - tooltipHeight - TOOLTIP_VERTICAL_GAP);
}
