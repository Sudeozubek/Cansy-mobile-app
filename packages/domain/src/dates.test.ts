import { describe, expect, it } from 'vitest';
import { filterRenewalsWithinDays, formatShortDate, sumAmounts } from './dates.js';

describe('formatShortDate', () => {
  it('formats ISO date as Turkish short label', () => {
    expect(formatShortDate('2026-08-14')).toBe('14 Ağu');
    expect(formatShortDate('2026-01-03T12:00:00.000Z')).toBe('3 Oca');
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
