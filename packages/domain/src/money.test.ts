import { describe, expect, it } from 'vitest';
import {
  annualize,
  calculateCansyScore,
  daysUntil,
  getCountdownUrgency,
  getCansyScoreBand,
  getCansyScoreReasons,
  toMonthlyAmount,
} from './money.js';

describe('toMonthlyAmount', () => {
  it('converts yearly to monthly', () => {
    expect(toMonthlyAmount(1200, 'yearly')).toBe(100);
  });

  it('converts weekly to monthly', () => {
    expect(toMonthlyAmount(100, 'weekly')).toBeCloseTo(433.33, 1);
  });
});

describe('annualize', () => {
  it('annualizes monthly subscription', () => {
    expect(annualize(299, 'monthly')).toBe(3588);
  });
});

describe('daysUntil', () => {
  it('returns whole days until renewal', () => {
    const now = new Date('2026-08-13T15:00:00');
    const renewal = new Date('2026-08-16T09:00:00');
    expect(daysUntil(renewal, now)).toBe(3);
  });
});

describe('getCountdownUrgency', () => {
  it('marks 3 days as danger', () => {
    expect(getCountdownUrgency(3)).toBe('danger');
  });
});

describe('calculateCansyScore', () => {
  it('returns high score for low-cost healthy subscription', () => {
    const score = calculateCansyScore({
      amount: 99,
      cycle: 'monthly',
      portfolioMonthlyTotal: 1000,
      daysUntilRenewal: 20,
    });
    expect(score).toBeGreaterThanOrEqual(80);
    expect(getCansyScoreBand(score)).toBe('good');
  });

  it('penalizes user-marked review subscriptions', () => {
    const base = calculateCansyScore({
      amount: 99,
      cycle: 'monthly',
      portfolioMonthlyTotal: 1000,
      daysUntilRenewal: 20,
    });
    const marked = calculateCansyScore({
      amount: 99,
      cycle: 'monthly',
      portfolioMonthlyTotal: 1000,
      daysUntilRenewal: 20,
      userMarkedForReview: true,
    });
    expect(marked).toBeLessThan(base);
  });
});

describe('getCansyScoreReasons', () => {
  it('returns default reason for balanced subscription', () => {
    const reasons = getCansyScoreReasons({
      amount: 99,
      cycle: 'monthly',
      portfolioMonthlyTotal: 1000,
      daysUntilRenewal: 20,
    });
    expect(reasons).toContain('Dengeli görünüyor.');
  });

  it('flags imminent renewal', () => {
    const reasons = getCansyScoreReasons({
      amount: 99,
      cycle: 'monthly',
      portfolioMonthlyTotal: 1000,
      daysUntilRenewal: 2,
    });
    expect(reasons).toContain('Yenileme 3 gün içinde.');
  });
});
