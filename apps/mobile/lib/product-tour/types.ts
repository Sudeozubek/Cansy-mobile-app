export const TOUR_STEP_IDS = [
  'hero',
  'score',
  'upcoming',
  'savings',
  'tab-add',
  'tab-subscriptions',
  'tab-savings',
  'tab-settings',
] as const;

export type TourStepId = (typeof TOUR_STEP_IDS)[number];

export const TOUR_STEP_COUNT = TOUR_STEP_IDS.length;

export type ProductTourStatus = 'not_started' | 'in_progress' | 'completed' | 'skipped';

export type ProductTourPersistedState = {
  userId: string | null;
  status: ProductTourStatus;
  step: number;
  eligible: boolean;
  updatedAt: string;
};

export type LayoutRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type SpotlightRect = LayoutRect & {
  borderRadius: number;
};
