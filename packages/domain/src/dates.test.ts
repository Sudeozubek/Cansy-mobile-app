import { describe, expect, it } from 'vitest';
import {
  filterRenewalsWithinDays,
  formatInsightPeriodLabel,
  formatLongDate,
  formatShortDate,
  getInsightPeriodMonth,
  sumAmounts,
} from './dates.js';

describe('formatShortDate', () => {
  it('formats ISO date as Turkish short label', () => {
    expect(formatShortDate('2026-08-14')).toBe('14 Ağu');
    expect(formatShortDate('2026-01-03T12:00:00.000Z')).toBe('3 Oca');
  });

  it('formats ISO date as Turkish long label', () => {
    expect(formatLongDate('2026-05-23')).toBe('23 Mayıs 2026');
  });

  it('rejects invalid dates', () => {
    expect(() => formatShortDate('not-a-date')).toThrow(/Invalid date/);
    expect(() => formatShortDate('2026-13-01')).toThrow(/Invalid date/);
  });
});

describe('filterRenewalsWithinDays', () => {
  it('keeps renewals within the window', () => {
    const items = [
      { id: 'a', daysUntilRenewal: 0, amount: 10 },
      { id: 'b', daysUntilRenewal: 7, amount: 20 },
      { id: 'c', daysUntilRenewal: 8, amount: 30 },
      { id: 'd', daysUntilRenewal: -1, amount: 40 },
    ];

    expect(filterRenewalsWithinDays(items, 7)).toEqual([
      { id: 'a', daysUntilRenewal: 0, amount: 10 },
      { id: 'b', daysUntilRenewal: 7, amount: 20 },
    ]);
  });
});

describe('sumAmounts', () => {
  it('sums and rounds to two decimals', () => {
    expect(sumAmounts([{ amount: 10.5 }, { amount: 20.333 }])).toBe(30.83);
  });
});

describe('getInsightPeriodMonth', () => {
  it('returns YYYY-MM in the user timezone', () => {
    expect(
      getInsightPeriodMonth(new Date('2026-08-14T12:00:00.000Z'), 'Europe/Istanbul'),
    ).toBe('2026-08');
  });

  it('respects timezone boundaries around month rollover', () => {
    expect(
      getInsightPeriodMonth(new Date('2026-07-31T21:30:00.000Z'), 'Europe/Istanbul'),
    ).toBe('2026-08');
  });
});

describe('formatInsightPeriodLabel', () => {
  it('formats period keys for Turkish UI', () => {
    expect(formatInsightPeriodLabel('2026-08')).toBe('Ağustos 2026');
  });

  it('formats period keys for English UI', () => {
    expect(formatInsightPeriodLabel('2026-08', 'en')).toBe('August 2026');
  });
});
