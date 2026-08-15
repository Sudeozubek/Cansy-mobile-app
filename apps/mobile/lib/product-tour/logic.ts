import type { ProductTourPersistedState } from './types';
import { TOUR_STEP_COUNT } from './types';

export function shouldAutoStartTour(state: ProductTourPersistedState): boolean {
  return state.eligible && state.status === 'not_started';
}

export function shouldShowResumePrompt(state: ProductTourPersistedState): boolean {
  return state.eligible && state.status === 'in_progress' && state.step > 0;
}

export function shouldShowActiveTour(state: ProductTourPersistedState): boolean {
  return (
    state.eligible &&
    state.status === 'in_progress' &&
    state.step >= 0 &&
    state.step < TOUR_STEP_COUNT
  );
}

export function isTourFinished(state: ProductTourPersistedState): boolean {
  return state.status === 'completed' || state.status === 'skipped';
}

export function getNextTourStep(currentStep: number): number | null {
  const next = currentStep + 1;
  return next < TOUR_STEP_COUNT ? next : null;
}

export function getPreviousTourStep(currentStep: number): number | null {
  const previous = currentStep - 1;
  return previous >= 0 ? previous : null;
}

export function isLastTourStep(step: number): boolean {
  return step === TOUR_STEP_COUNT - 1;
}
