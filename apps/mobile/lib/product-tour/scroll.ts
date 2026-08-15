import type { TourStepId } from './types';

/** Home scroll targets — savings uses content-offset scroll (see scrollToContentOffset). */
const HOME_SCROLL_STEP_IDS = new Set<TourStepId>(['hero', 'score']);

export function shouldScrollForTourStep(stepId: TourStepId): boolean {
  return HOME_SCROLL_STEP_IDS.has(stepId);
}
