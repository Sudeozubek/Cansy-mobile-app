import {
  clampTourStep,
  createInitialTourState,
  parseProductTourState,
  serializeProductTourState,
} from '@/lib/product-tour/persistence';
import {
  getNextTourStep,
  getPreviousTourStep,
  isLastTourStep,
  isTourFinished,
  shouldAutoStartTour,
  shouldShowActiveTour,
  shouldShowResumePrompt,
} from '@/lib/product-tour/logic';
import {
  buildDimmingRects,
  computeTooltipTop,
  expandRect,
  pickTooltipPlacement,
} from '@/lib/product-tour/geometry';
import { computeScrollOffsetForTarget } from '@/lib/product-tour/scroll-math';
import { adjustSpotlightForTourStep, computeSpotlightBorderRadius, expandRectForTourStep } from '@/lib/product-tour/spotlight';
import { getTourStepContent } from '@/lib/product-tour/step-content';
import { tr } from '@/lib/i18n/tr';

describe('product tour persistence', () => {
  it('returns defaults for missing storage', () => {
    const state = parseProductTourState(null, new Date('2026-08-15T00:00:00.000Z'));
    expect(state).toEqual({
      userId: null,
      status: 'not_started',
      step: 0,
      eligible: false,
      updatedAt: '2026-08-15T00:00:00.000Z',
    });
  });

  it('parses valid persisted state', () => {
    const raw = serializeProductTourState({
      userId: 'user-1',
      status: 'in_progress',
      step: 2,
      eligible: true,
      updatedAt: '2026-08-14T12:00:00.000Z',
    });

    expect(parseProductTourState(raw)).toEqual({
      userId: 'user-1',
      status: 'in_progress',
      step: 2,
      eligible: true,
      updatedAt: '2026-08-14T12:00:00.000Z',
    });
  });

  it('clamps invalid step values', () => {
    expect(clampTourStep(-3)).toBe(0);
    expect(clampTourStep(99)).toBe(7);
    expect(clampTourStep(Number.NaN)).toBe(0);
  });

  it('falls back when JSON is invalid', () => {
    const state = parseProductTourState('{bad json', new Date('2026-08-15T00:00:00.000Z'));
    expect(state.status).toBe('not_started');
    expect(state.eligible).toBe(false);
  });
});

describe('product tour logic', () => {
  const eligibleNotStarted = { ...createInitialTourState(), eligible: true, userId: 'u1' };

  it('auto-starts only for eligible new users', () => {
    expect(shouldAutoStartTour(eligibleNotStarted)).toBe(true);
    expect(shouldAutoStartTour(createInitialTourState())).toBe(false);
  });

  it('shows resume prompt only after first step', () => {
    const inProgress = { ...eligibleNotStarted, status: 'in_progress' as const, step: 2 };
    expect(shouldShowResumePrompt(inProgress)).toBe(true);
    expect(shouldShowResumePrompt({ ...inProgress, step: 0 })).toBe(false);
  });

  it('navigates steps within bounds', () => {
    expect(getNextTourStep(0)).toBe(1);
    expect(getNextTourStep(6)).toBe(7);
    expect(getNextTourStep(7)).toBeNull();
    expect(getPreviousTourStep(0)).toBeNull();
    expect(getPreviousTourStep(3)).toBe(2);
    expect(isLastTourStep(7)).toBe(true);
  });

  it('detects finished tours', () => {
    expect(isTourFinished({ ...eligibleNotStarted, status: 'completed' })).toBe(true);
    expect(isTourFinished({ ...eligibleNotStarted, status: 'skipped' })).toBe(true);
    expect(shouldShowActiveTour({ ...eligibleNotStarted, status: 'in_progress', step: 1 })).toBe(
      true,
    );
  });
});

describe('product tour geometry', () => {
  it('expands spotlight rect with padding', () => {
    expect(expandRect({ x: 20, y: 40, width: 100, height: 50 }, 10)).toEqual({
      x: 10,
      y: 30,
      width: 120,
      height: 70,
      borderRadius: 16,
    });
  });

  it('builds four dimming rects around a hole', () => {
    const rects = buildDimmingRects(400, 800, {
      x: 50,
      y: 100,
      width: 120,
      height: 60,
      borderRadius: 16,
    });

    expect(rects).toHaveLength(4);
    expect(rects[0]?.height).toBe(100);
    expect(rects[1]?.y).toBe(160);
  });

  it('prefers tooltip below when space allows', () => {
    const hole = expandRect({ x: 20, y: 40, width: 100, height: 50 }, 10);
    expect(pickTooltipPlacement(hole, 800)).toBe('below');
    expect(computeTooltipTop(hole, 'below', 200, 800)).toBeGreaterThan(hole.y + hole.height);
  });
});

describe('product tour spotlight', () => {
  it('applies per-step insets for hero and upcoming', () => {
    const rect = { x: 20, y: 100, width: 200, height: 80 };
    const hero = expandRectForTourStep('hero', rect);
    expect(hero.y).toBe(82);
    expect(hero.height).toBe(112);

    const upcoming = expandRectForTourStep('upcoming', rect);
    expect(upcoming.x).toBe(12);
    expect(upcoming.width).toBe(216);
  });

  it('expands upcoming spotlight to full content width', () => {
    const rect = { x: 36, y: 200, width: 180, height: 72 };
    const base = expandRectForTourStep('upcoming', rect);
    const adjusted = adjustSpotlightForTourStep('upcoming', base, 390);
    expect(adjusted.x).toBe(20);
    expect(adjusted.width).toBe(350);

    const savingsBase = expandRectForTourStep('savings', rect);
    const savingsAdjusted = adjustSpotlightForTourStep('savings', savingsBase, 390);
    expect(savingsAdjusted.width).toBe(350);
  });

  it('matches spotlight corners to target shape', () => {
    expect(computeSpotlightBorderRadius('tab-add', 72, 72)).toBe(36);
    expect(computeSpotlightBorderRadius('score', 176, 176)).toBe(18);
    expect(computeSpotlightBorderRadius('tab-settings', 64, 52)).toBe(20);

    const add = expandRectForTourStep('tab-add', { x: 100, y: 500, width: 56, height: 56 });
    expect(add.borderRadius).toBe(36);
  });
});

describe('product tour scroll math', () => {
  it('scrolls down when target is below the visible viewport', () => {
    const next = computeScrollOffsetForTarget({
      targetRect: { x: 20, y: 700, width: 350, height: 96 },
      scrollViewportRect: { x: 0, y: 100, width: 390, height: 700 },
      currentOffsetY: 0,
    });
    expect(next).toBeGreaterThan(0);
  });

  it('keeps offset when target is already visible', () => {
    const next = computeScrollOffsetForTarget({
      targetRect: { x: 20, y: 300, width: 350, height: 96 },
      scrollViewportRect: { x: 0, y: 100, width: 390, height: 700 },
      currentOffsetY: 120,
    });
    expect(next).toBe(120);
  });
});

describe('product tour step content', () => {
  it('returns localized copy for each step id', () => {
    expect(getTourStepContent('hero', tr).title).toBe(tr.productTour.steps.heroTitle);
    expect(getTourStepContent('tab-subscriptions', tr).body).toBe(
      tr.productTour.steps.subscriptionsBody,
    );
  });
});
