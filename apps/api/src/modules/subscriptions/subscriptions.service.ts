import type { CreateSubscriptionBody, UpdateSubscriptionBody } from '@cansy/validation';
import { toMonthlyAmount } from '@cansy/domain';
import type { CancellationMethod, Subscription } from '@prisma/client';
import { loadApiEnv } from '@cansy/config';
import { AppError } from '../../lib/errors.js';
import {
  CANSY_SCORE_VERSION,
  computeSubscriptionScore,
  decimalToNumber,
  toSubscriptionPublic,
} from '../../lib/mappers.js';
import { prisma } from '../../lib/prisma.js';
import { getReminderService } from '../reminders/reminder.service.js';

function scheduleReminderSync(subscriptionId: string): void {
  const env = loadApiEnv();
  void getReminderService(env.DATABASE_URL)
    .syncForSubscription(subscriptionId)
    .catch(() => undefined);
}

function cancelReminders(subscriptionId: string): void {
  const env = loadApiEnv();
  void getReminderService(env.DATABASE_URL)
    .cancelForSubscription(subscriptionId)
    .catch(() => undefined);
}

function parseDateInput(value: string): Date {
  return new Date(value.includes('T') ? value : `${value}T12:00:00.000Z`);
}

export class SubscriptionsService {
  async list(userId: string) {
    const subscriptions = await prisma.subscription.findMany({
      where: { userId },
      include: { provider: true, plan: true, catalogSuggestion: { select: { id: true } } },
      orderBy: { nextRenewalDate: 'asc' },
    });

    return subscriptions.map(toSubscriptionPublic);
  }

  async getById(userId: string, id: string) {
    const subscription = await this.findOwned(userId, id);
    return toSubscriptionPublic(subscription);
  }

  async create(userId: string, input: CreateSubscriptionBody) {
    let providerId = input.providerId ?? null;
    let planId = input.planId ?? null;
    let customName = input.customName ?? null;
    let amount = input.amount;
    let currency = input.currency;
    let billingCycle = input.billingCycle;
    let cancellationMethod: CancellationMethod = input.providerId
      ? 'website'
      : 'manual_instruction';
    let cancellationUrl: string | null = null;

    if (planId) {
      const plan = await prisma.subscriptionPlan.findUnique({
        where: { id: planId },
        include: { provider: true },
      });

      if (!plan || !plan.provider.isActive) {
        throw new AppError('NOT_FOUND', 'Plan bulunamadı.', 404);
      }

      providerId = plan.providerId;
      amount = decimalToNumber(plan.defaultAmount);
      currency = plan.defaultCurrency;
      billingCycle = plan.billingCycle;
      cancellationMethod = plan.cancellationMethod;
      cancellationUrl = plan.cancellationUrl;
      customName = null;
    } else if (providerId) {
      const provider = await prisma.subscriptionProvider.findFirst({
        where: { id: providerId, isActive: true },
      });

      if (!provider) {
        throw new AppError('NOT_FOUND', 'Sağlayıcı bulunamadı.', 404);
      }
    }

    const subscription = await prisma.subscription.create({
      data: {
        userId,
        providerId,
        planId,
        customName,
        amount,
        currency,
        billingCycle,
        startDate: parseDateInput(input.startDate),
        nextRenewalDate: parseDateInput(input.nextRenewalDate),
        cancellationMethod,
        cancellationUrl,
        notes: input.notes ?? null,
        source: input.source ?? 'manual',
      },
      include: { provider: true, plan: true, catalogSuggestion: { select: { id: true } } },
    });

    await this.refreshScores(userId);

    const updated = await this.findOwned(userId, subscription.id);
    scheduleReminderSync(subscription.id);
    return toSubscriptionPublic(updated);
  }

  async update(userId: string, id: string, input: UpdateSubscriptionBody) {
    await this.findOwned(userId, id);

    await prisma.subscription.update({
      where: { id },
      data: {
        ...(input.customName !== undefined ? { customName: input.customName } : {}),
        ...(input.amount !== undefined ? { amount: input.amount } : {}),
        ...(input.currency !== undefined ? { currency: input.currency } : {}),
        ...(input.billingCycle !== undefined ? { billingCycle: input.billingCycle } : {}),
        ...(input.nextRenewalDate !== undefined
          ? { nextRenewalDate: parseDateInput(input.nextRenewalDate) }
          : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.notes !== undefined ? { notes: input.notes } : {}),
      },
    });

    await this.refreshScores(userId);
    const updated = await this.findOwned(userId, id);
    scheduleReminderSync(id);
    return toSubscriptionPublic(updated);
  }

  async delete(userId: string, id: string): Promise<void> {
    const subscription = await this.findOwned(userId, id);
    cancelReminders(id);
    await prisma.subscription.delete({ where: { id } });

    if (subscription.status !== 'cancelled') {
      await this.refreshScores(userId);
    }
  }

  async refreshScores(userId: string): Promise<void> {
    const active = await prisma.subscription.findMany({
      where: { userId, status: 'active' },
    });

    const portfolioMonthlyTotal = active.reduce(
      (sum, sub) => sum + toMonthlyAmount(decimalToNumber(sub.amount), sub.billingCycle),
      0,
    );

    await Promise.all(
      active.map((sub) => {
        const score = computeSubscriptionScore(sub, portfolioMonthlyTotal);
        return prisma.subscription.update({
          where: { id: sub.id },
          data: { cansScore: score, cansScoreVersion: CANSY_SCORE_VERSION },
        });
      }),
    );
  }

  private async findOwned(userId: string, id: string) {
    const subscription = await prisma.subscription.findFirst({
      where: { id, userId },
      include: { provider: true, plan: true, catalogSuggestion: { select: { id: true } } },
    });

    if (!subscription) {
      throw new AppError('NOT_FOUND', 'Abonelik bulunamadı.', 404);
    }

    return subscription;
  }

  static portfolioMonthlyTotal(subscriptions: Subscription[]): number {
    return subscriptions
      .filter((sub) => sub.status === 'active')
      .reduce(
        (sum, sub) => sum + toMonthlyAmount(decimalToNumber(sub.amount), sub.billingCycle),
        0,
      );
  }
}
