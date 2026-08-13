import type { DashboardResponse, RenewalsResponse, ScoreDetailResponse } from '@cansy/shared-types';
import {
  annualize,
  computeMonthlySpendHistory,
  computePeriodChange,
  getCansyScoreBand,
  getCansyScoreReasons,
  roundMoney,
  toMonthlyAmount,
} from '@cansy/domain';
import {
  CANSY_SCORE_VERSION,
  computeSubscriptionScore,
  decimalToNumber,
  toSubscriptionPublic,
} from '../../lib/mappers.js';
import { prisma } from '../../lib/prisma.js';

export class DashboardService {
  async get(userId: string): Promise<DashboardResponse> {
    const [subscriptions, confirmedAgg, potentialAgg] = await Promise.all([
      prisma.subscription.findMany({
        where: { userId },
        include: {
          provider: true,
          plan: true,
          cancellationEvents: {
            where: { result: 'cancelled' },
            orderBy: { confirmedAt: 'desc' },
            take: 1,
          },
        },
        orderBy: { nextRenewalDate: 'asc' },
      }),
      prisma.savingsEvent.aggregate({
        where: { userId, reason: 'confirmed_cancel' },
        _sum: { amount: true },
      }),
      prisma.savingsEvent.aggregate({
        where: { userId, reason: 'projected_cancel' },
        _sum: { amount: true },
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
        providerSlug: sub.providerSlug,
        providerLogoUrl: sub.providerLogoUrl,
        amount: sub.amount,
        currency: sub.currency,
        nextRenewalDate: sub.nextRenewalDate,
        daysUntilRenewal: sub.daysUntilRenewal,
      }));

    const upcomingTotal = roundMoney(
      upcomingItems.reduce((sum, item) => sum + item.amount, 0),
    );

    const confirmedSavings = roundMoney(decimalToNumber(confirmedAgg._sum.amount ?? 0));

    const potentialSavings = roundMoney(decimalToNumber(potentialAgg._sum.amount ?? 0));

    const monthlySpendHistory = computeMonthlySpendHistory(
      subscriptions.map((sub) => ({
        createdAt: sub.createdAt,
        amount: decimalToNumber(sub.amount),
        billingCycle: sub.billingCycle,
        cancelledAt: sub.cancellationEvents[0]?.confirmedAt ?? null,
      })),
    );
    const periodChange = computePeriodChange(monthlySpendHistory);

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
      periodChange,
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
      monthlySpendHistory,
      recentActivity,
    };
  }

  async getRenewals(userId: string): Promise<RenewalsResponse> {
    const subscriptions = await prisma.subscription.findMany({
      where: { userId, status: 'active' },
      include: { provider: true, plan: true },
      orderBy: { nextRenewalDate: 'asc' },
    });

    const items = subscriptions
      .map(toSubscriptionPublic)
      .filter((sub) => sub.daysUntilRenewal >= 0)
      .map((sub) => ({
        subscriptionId: sub.id,
        providerName: sub.providerName,
        providerSlug: sub.providerSlug,
        providerLogoUrl: sub.providerLogoUrl,
        amount: sub.amount,
        currency: sub.currency,
        nextRenewalDate: sub.nextRenewalDate,
        daysUntilRenewal: sub.daysUntilRenewal,
      }));

    return {
      totalUpcomingAmount: roundMoney(items.reduce((sum, item) => sum + item.amount, 0)),
      items,
    };
  }

  async getScore(userId: string): Promise<ScoreDetailResponse> {
    const subscriptions = await prisma.subscription.findMany({
      where: { userId, status: 'active' },
      include: { provider: true, plan: true },
      orderBy: { nextRenewalDate: 'asc' },
    });

    const portfolioMonthlyTotal = subscriptions.reduce(
      (sum, sub) => sum + toMonthlyAmount(decimalToNumber(sub.amount), sub.billingCycle),
      0,
    );

    const scoreItems = subscriptions
      .map((sub) => {
        const publicSub = toSubscriptionPublic(sub);
        const scoreInput = {
          amount: decimalToNumber(sub.amount),
          cycle: sub.billingCycle,
          portfolioMonthlyTotal,
          daysUntilRenewal: publicSub.daysUntilRenewal,
        };
        const score = sub.cansScore ?? computeSubscriptionScore(sub, portfolioMonthlyTotal);

        return {
          subscriptionId: sub.id,
          providerName: publicSub.providerName,
          providerSlug: publicSub.providerSlug,
          providerLogoUrl: publicSub.providerLogoUrl,
          score,
          band: getCansyScoreBand(score),
          reasons: getCansyScoreReasons(scoreInput),
        };
      })
      .sort((a, b) => a.score - b.score);

    const avgScore =
      scoreItems.length > 0
        ? Math.round(scoreItems.reduce((sum, item) => sum + item.score, 0) / scoreItems.length)
        : 100;

    return {
      score: avgScore,
      band: getCansyScoreBand(avgScore),
      version: CANSY_SCORE_VERSION,
      subscriptions: scoreItems,
    };
  }
}
