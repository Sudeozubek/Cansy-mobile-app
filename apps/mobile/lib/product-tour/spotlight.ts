import { SCREEN_HORIZONTAL_PADDING } from '@/lib/tab-bar';
import type { LayoutRect, SpotlightRect, TourStepId } from './types';
import { SPOTLIGHT_BORDER_RADIUS, SPOTLIGHT_PADDING } from './geometry';

type SpotlightInsets = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

/** Per-step padding tuned to match v4 dashboard mockups and large display type. */
const STEP_SPOTLIGHT_INSETS: Record<TourStepId, SpotlightInsets> = {
  hero: { top: 18, right: 12, bottom: 14, left: 12 },
  score: { top: 10, right: 10, bottom: 10, left: 10 },
  upcoming: { top: 14, right: 8, bottom: 18, left: 8 },
  savings: { top: 12, right: 8, bottom: 12, left: 8 },
  'tab-add': { top: 8, right: 8, bottom: 8, left: 8 },
  'tab-subscriptions': { top: 6, right: 6, bottom: 6, left: 6 },
  'tab-savings': { top: 6, right: 6, bottom: 6, left: 6 },
  'tab-settings': { top: 6, right: 6, bottom: 6, left: 6 },
};

const FULL_WIDTH_STEPS = new Set<TourStepId>(['upcoming', 'savings']);

function defaultInsets(): SpotlightInsets {
  const p = SPOTLIGHT_PADDING;
  return { top: p, right: p, bottom: p, left: p };
}

export function expandRectForTourStep(stepId: TourStepId, rect: LayoutRect): SpotlightRect {
  const insets = STEP_SPOTLIGHT_INSETS[stepId] ?? defaultInsets();

  return {
    x: rect.x - insets.left,
    y: rect.y - insets.top,
    width: rect.width + insets.left + insets.right,
    height: rect.height + insets.top + insets.bottom,
    borderRadius: SPOTLIGHT_BORDER_RADIUS,
  };
}

/** Full-width card framing for “Bu hafta” header — matches home content column. */
export function adjustSpotlightForTourStep(
  stepId: TourStepId,
  spotlight: SpotlightRect,
  screenWidth: number,
): SpotlightRect {
  if (!FULL_WIDTH_STEPS.has(stepId)) {
    return spotlight;
  }

  const inset = SCREEN_HORIZONTAL_PADDING;
  return {
    ...spotlight,
    x: inset,
    width: screenWidth - inset * 2,
  };
}
