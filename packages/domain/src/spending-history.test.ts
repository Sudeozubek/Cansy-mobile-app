import { describe, expect, it } from 'vitest';
import {
  computeMonthlySpendHistory,
  computePeriodChange,
  type SubscriptionSpendSnapshot,
} from './spending-history.js';

const now = new Date('2026-08-13T12:00:00');

function sub(
  partial: Partial<SubscriptionSpendSnapshot> & Pick<SubscriptionSpendSnapshot, 'createdAt' | 'amount'>,
): SubscriptionSpendSnapshot {
  return {
    billingCycle: 'monthly',
    cancelledAt: null,
    ...partial,
  };
}

describe('computeMonthlySpendHistory', () => {
  it('returns zero for months before subscription existed', () => {
    const history = computeMonthlySpendHistory(
      [sub({ createdAt: new Date('2026-07-01'), amount: 299 })],
      now,
      3,
    );
    expect(history).toHaveLength(3);
    expect(history[0]?.amount).toBe(0);
    expect(history[1]?.amount).toBe(299);
    expect(history[2]?.amount).toBe(299);
  });

  it('excludes spend after cancellation month', () => {
    const history = computeMonthlySpendHistory(
      [
        sub({
          createdAt: new Date('2026-06-01'),
          amount: 100,
          cancelledAt: new Date('2026-07-15'),
        }),
      ],
      now,
      4,
    );
    expect(history.map((p) => p.amount)).toEqual([0, 100, 100, 0]);
  });

  it('sums multiple active subscriptions', () => {
    const history = computeMonthlySpendHistory(
      [
        sub({ createdAt: new Date('2026-01-01'), amount: 200 }),
        sub({ createdAt: new Date('2026-03-01'), amount: 99 }),
      ],
      now,
      2,
    );
    expect(history[1]?.amount).toBe(299);
  });
});

describe('computePeriodChange', () => {
  it('returns difference between last two months', () => {
    expect(
      computePeriodChange([
        { month: '2026-06', amount: 100 },
        { month: '2026-07', amount: 189 },
        { month: '2026-08', amount: 1247 },
      ]),
    ).toBe(1058);
  });
});
