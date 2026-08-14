import {
  calculateConfirmedSavings,
  resolveCancellationDestination,
  savingsPeriodMonths,
} from '@cansy/domain';
import type { CancelConfirmBody } from '@cansy/validation';
import { loadApiEnv } from '@cansy/config';
import { AppError } from '../../lib/errors.js';
import { decimalToNumber, toSubscriptionPublic } from '../../lib/mappers.js';
import { prisma } from '../../lib/prisma.js';
import { getReminderService } from '../reminders/reminder.service.js';
import { SubscriptionsService } from '../subscriptions/subscriptions.service.js';

export class CancellationService {
  async open(userId: string, subscriptionId: string) {
    const subscription = await this.getOwnedSubscription(userId, subscriptionId);

    if (subscription.status === 'cancelled') {
      throw new AppError('CONFLICT', 'Bu abonelik zaten iptal edilmiş.', 409);
    }

    const providerName =
      subscription.provider?.name ?? subscription.customName ?? 'Abonelik';

    const event = await prisma.cancellationEvent.create({
      data: {
        subscriptionId: subscription.id,
        userId,
      },
    });

    const projectedAmount = calculateConfirmedSavings(
      decimalToNumber(subscription.amount),
      subscription.billingCycle,
    );

    await prisma.$transaction([
      prisma.subscription.update({
        where: { id: subscriptionId },
        data: { status: 'pending_cancel' },
      }),
      prisma.savingsEvent.deleteMany({
        where: { subscriptionId, reason: 'projected_cancel' },
      }),
      prisma.savingsEvent.create({
        data: {
          userId,
          subscriptionId,
          amount: projectedAmount,
          currency: subscription.currency,
          periodMonths: savingsPeriodMonths(subscription.billingCycle),
          reason: 'projected_cancel',
        },
      }),
    ]);

    const destination = resolveCancellationDestination({
      method: subscription.cancellationMethod,
      url: subscription.cancellationUrl,
      instructions: subscription.plan?.cancellationInstructions ?? null,
      providerName,
    });

    const publicSub = toSubscriptionPublic(subscription);

    return {
      eventId: event.id,
      destination,
      subscription: {
        id: publicSub.id,
        providerName: publicSub.providerName,
        planName: publicSub.planName,
        amount: publicSub.amount,
        currency: publicSub.currency,
        nextRenewalDate: publicSub.nextRenewalDate,
        daysUntilRenewal: publicSub.daysUntilRenewal,
      },
    };
  }

  async confirm(userId: string, subscriptionId: string, input: CancelConfirmBody) {
    const subscription = await this.getOwnedSubscription(userId, subscriptionId);

    const event = await prisma.cancellationEvent.findFirst({
      where: {
        id: input.eventId,
        subscriptionId,
        userId,
      },
    });

    if (!event) {
      throw new AppError('NOT_FOUND', 'İptal oturumu bulunamadı.', 404);
    }

    await prisma.cancellationEvent.update({
      where: { id: event.id },
      data: {
        result: input.result,
        confirmedAt: new Date(),
      },
    });

    let savingsAmount: number | null = null;

    if (input.result === 'cancelled') {
      savingsAmount = calculateConfirmedSavings(
        decimalToNumber(subscription.amount),
        subscription.billingCycle,
      );

      await prisma.$transaction([
        prisma.subscription.update({
          where: { id: subscriptionId },
          data: { status: 'cancelled' },
        }),
        prisma.savingsEvent.deleteMany({
          where: { subscriptionId, reason: 'projected_cancel' },
        }),
        prisma.savingsEvent.create({
          data: {
            userId,
            subscriptionId,
            amount: savingsAmount,
            currency: subscription.currency,
            periodMonths: savingsPeriodMonths(subscription.billingCycle),
            reason: 'confirmed_cancel',
          },
        }),
      ]);

      const refreshService = new SubscriptionsService();
      await refreshService.refreshScores(userId);

      const env = loadApiEnv();
      await getReminderService(env.DATABASE_URL).cancelForSubscription(subscriptionId);
    } else {
      await prisma.$transaction([
        prisma.subscription.update({
          where: { id: subscriptionId },
          data: { status: 'active' },
        }),
        prisma.savingsEvent.deleteMany({
          where: { subscriptionId, reason: 'projected_cancel' },
        }),
      ]);
    }

    const updated = await prisma.subscription.findFirst({
      where: { id: subscriptionId, userId },
      include: { provider: true, plan: true },
    });

    if (!updated) {
      throw new AppError('NOT_FOUND', 'Abonelik bulunamadı.', 404);
    }

    return {
      subscription: toSubscriptionPublic(updated),
      savingsAmount,
    };
  }

  private async getOwnedSubscription(userId: string, subscriptionId: string) {
    const subscription = await prisma.subscription.findFirst({
      where: { id: subscriptionId, userId },
      include: { provider: true, plan: true },
    });

    if (!subscription) {
      throw new AppError('NOT_FOUND', 'Abonelik bulunamadı.', 404);
    }

    return subscription;
  }
}
