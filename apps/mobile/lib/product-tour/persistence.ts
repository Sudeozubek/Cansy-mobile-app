import type { ProductTourPersistedState, ProductTourStatus } from './types';
import { TOUR_STEP_COUNT } from './types';

export const PRODUCT_TOUR_STORAGE_KEY = 'cansy.productTour';

export function createInitialTourState(now = new Date()): ProductTourPersistedState {
  return {
    userId: null,
    status: 'not_started',
    step: 0,
    eligible: false,
    updatedAt: now.toISOString(),
  };
}

export function parseProductTourState(
  raw: string | null,
  now = new Date(),
): ProductTourPersistedState {
  if (!raw) {
    return createInitialTourState(now);
  }

  try {
    const parsed = JSON.parse(raw) as Partial<ProductTourPersistedState>;
    const userId = typeof parsed.userId === 'string' ? parsed.userId : null;
    const status = isTourStatus(parsed.status) ? parsed.status : 'not_started';
    const step = clampTourStep(typeof parsed.step === 'number' ? parsed.step : 0);
    const eligible = parsed.eligible === true;
    const updatedAt =
      typeof parsed.updatedAt === 'string' && parsed.updatedAt.length > 0
        ? parsed.updatedAt
        : now.toISOString();

    return { userId, status, step, eligible, updatedAt };
  } catch {
    return createInitialTourState(now);
  }
}

export function serializeProductTourState(state: ProductTourPersistedState): string {
  return JSON.stringify({
    userId: state.userId,
    status: state.status,
    step: clampTourStep(state.step),
    eligible: state.eligible,
    updatedAt: state.updatedAt,
  });
}

export function clampTourStep(step: number): number {
  if (!Number.isFinite(step)) {
    return 0;
  }
  return Math.min(Math.max(0, Math.floor(step)), TOUR_STEP_COUNT - 1);
}

function isTourStatus(value: unknown): value is ProductTourStatus {
  return (
    value === 'not_started' ||
    value === 'in_progress' ||
    value === 'completed' ||
    value === 'skipped'
  );
}
