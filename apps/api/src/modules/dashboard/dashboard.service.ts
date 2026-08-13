import type { DashboardResponse } from '@cansy/shared-types';
import { annualize, getCansyScoreBand, roundMoney, toMonthlyAmount } from '@cansy/domain';
import { decimalToNumber, toSubscriptionPublic } from '../../lib/mappers.js';
import { prisma } from '../../lib/prisma.js';
import { SubscriptionsService } from '../subscriptions/subscriptions.service.js';

export class DashboardService {
  async get(userId: string): Promise<DashboardResponse> {
    const [subscriptions, savingsEvents] = await Promise.all([
      prisma.subscription.findMany({
        where: { userId },
        include: { provider: true, plan: true },
        orderBy: { nextRenewalDate: 'asc' },
      }),
      prisma.savingsEvent.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
    ]);

    const active = subscriptions.filter((sub) => sub.status === 'active');
    const monthlySpend = roundMoney(
      active.reduce(
        (sum, sub) => sum + toMonthlyAmount(decimalToNumber(sub.amount), sub.billingCycle),
        0,
      ),
    );
    const annualizedSpend = roundMoney(
      active.reduce(
        (sum, sub) => sum + annualize(decimalToNumber(sub.amount), sub.billingCycle),
        0,
      ),
    );

    const scored = active.filter((sub) => sub.cansScore !== null);
    const cansScore =
      scored.length > 0
        ? Math.round(scored.reduce((sum, sub) => sum + (sub.cansScore ?? 0), 0) / scored.length)
        : 100;

    const attentionCount = scored.filter((sub) => (sub.cansScore ?? 100) < 50).length;

    const upcomingItems = active
      .map(toSubscriptionPublic)
      .filter((sub) => sub.daysUntilRenewal >= 0 && sub.daysUntilRenewal <= 7)
      .map((sub) => ({
        subscriptionId: sub.id,
        providerName: sub.providerName,
        amount: sub.amount,
        currency: sub.currency,
        nextRenewalDate: sub.nextRenewalDate,
        daysUntilRenewal: sub.daysUntilRenewal,
      }));

    const upcomingTotal = roundMoney(
      upcomingItems.reduce((sum, item) => sum + item.amount, 0),
    );

    const confirmedSavings = roundMoney(
      savingsEvents
        .filter((event) => event.reason === 'confirmed_cancel')
        .reduce((sum, event) => sum + decimalToNumber(event.amount), 0),
    );

    const potentialSavings = roundMoney(
      savingsEvents
        .filter((event) => event.reason === 'projected_cancel')
        .reduce((sum, event) => sum + decimalToNumber(event.amount), 0),
    );

    const recentActivity = subscriptions
      .slice()
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 5)
      .map((sub) => ({
        id: sub.id,
        type: 'subscription_created' as const,
        label: `${sub.provider?.name ?? sub.customName ?? 'Abonelik'} eklendi`,
        createdAt: sub.createdAt.toISOString(),
      }));

    return {
      monthlySpend,
      annualizedSpend,
      periodChange: 0,
      activeCount: active.length,
      cansScore,
      cansScoreBand: getCansyScoreBand(cansScore),
      attentionCount,
      upcomingThisWeek: {
        total: upcomingTotal,
        items: upcomingItems,
      },
      confirmedSavings,
      potentialSavings,
      recentActivity,
    };
  }
}
