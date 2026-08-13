import type { BillingCycle } from '@cansy/shared-types';
import { roundMoney, toMonthlyAmount } from './money.js';

export interface SubscriptionSpendSnapshot {
  createdAt: Date;
  amount: number;
  billingCycle: BillingCycle;
  cancelledAt: Date | null;
}

export interface MonthlySpendPoint {
  /** ISO year-month, e.g. 2026-08 */
  month: string;
  amount: number;
}

/** Reconstruct monthly portfolio spend for the last N calendar months. */
export function computeMonthlySpendHistory(
  subscriptions: SubscriptionSpendSnapshot[],
  now: Date = new Date(),
  months = 6,
): MonthlySpendPoint[] {
  const points: MonthlySpendPoint[] = [];

  for (let offset = months - 1; offset >= 0; offset -= 1) {
    const monthStart = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const monthEnd = new Date(
      monthStart.getFullYear(),
      monthStart.getMonth() + 1,
      0,
      23,
      59,
      59,
      999,
    );

    const amount = roundMoney(
      subscriptions.reduce((sum, sub) => {
        if (!wasActiveInMonth(sub, monthStart, monthEnd)) return sum;
        return sum + toMonthlyAmount(sub.amount, sub.billingCycle);
      }, 0),
    );

    const monthKey = `${monthStart.getFullYear()}-${String(monthStart.getMonth() + 1).padStart(2, '0')}`;
    points.push({ month: monthKey, amount });
  }

  return points;
}

function wasActiveInMonth(
  sub: SubscriptionSpendSnapshot,
  monthStart: Date,
  monthEnd: Date,
): boolean {
  if (sub.createdAt > monthEnd) return false;
  if (sub.cancelledAt && sub.cancelledAt < monthStart) return false;
  return true;
}

export function computePeriodChange(points: MonthlySpendPoint[]): number {
  if (points.length < 2) return 0;
  const current = points[points.length - 1]?.amount ?? 0;
  const previous = points[points.length - 2]?.amount ?? 0;
  return roundMoney(current - previous);
}
