import type { LayoutRect } from './types';

const TOP_VISIBLE_MARGIN = 108;
const BOTTOM_VISIBLE_MARGIN = 240;

export function computeScrollOffsetForTarget(params: {
  targetRect: LayoutRect;
  scrollViewportRect: LayoutRect;
  currentOffsetY: number;
}): number {
  const { targetRect, scrollViewportRect, currentOffsetY } = params;
  const visibleTop = scrollViewportRect.y + TOP_VISIBLE_MARGIN;
  const visibleBottom = scrollViewportRect.y + scrollViewportRect.height - BOTTOM_VISIBLE_MARGIN;
  const targetTop = targetRect.y;
  const targetBottom = targetRect.y + targetRect.height;

  if (targetTop < visibleTop) {
    return Math.max(0, currentOffsetY + (targetTop - visibleTop));
  }

  if (targetBottom > visibleBottom) {
    return Math.max(0, currentOffsetY + (targetBottom - visibleBottom));
  }

  return currentOffsetY;
}
