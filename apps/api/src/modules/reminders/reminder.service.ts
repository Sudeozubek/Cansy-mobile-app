import {
  buildRenewalReminderMessage,
  calculateReminderScheduledFor,
  daysUntil,
  REMINDER_DAY_OPTIONS,
} from '@cansy/domain';
import type PgBoss from 'pg-boss';
import { getBoss, RENEWAL_REMINDER_JOB } from '../../jobs/boss.js';
import { AppError } from '../../lib/errors.js';
import { decimalToNumber } from '../../lib/mappers.js';
import { prisma } from '../../lib/prisma.js';
import {
  ExpoPushProvider,
  type PushNotificationProvider,
} from '../notifications/expo-push.provider.js';

export class ReminderService {
  constructor(
    private readonly connectionString: string,
    private readonly pushProvider: PushNotificationProvider,
  ) {}

  async registerPushToken(userId: string, expoPushToken: string, platform: string) {
    await prisma.pushDevice.upsert({
      where: { expoPushToken },
      create: { userId, expoPushToken, platform },
      update: { userId, platform },
    });
  }

  async removePushToken(userId: string, expoPushToken: string) {
    await prisma.pushDevice.deleteMany({
      where: { userId, expoPushToken },
    });
  }

  async getSettings(userId: string) {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    return {
      defaultReminderDaysBefore: user.defaultReminderDaysBefore,
      options: [...REMINDER_DAY_OPTIONS],
    };
  }

  async updateSettings(userId: string, defaultReminderDaysBefore: number) {
    await prisma.user.update({
      where: { id: userId },
      data: { defaultReminderDaysBefore },
    });

    const subscriptions = await prisma.subscription.findMany({
      where: { userId, status: 'active' },
      select: { id: true },
    });

    await Promise.all(subscriptions.map((sub) => this.syncForSubscription(sub.id)));

    return this.getSettings(userId);
  }

  async getSubscriptionReminder(userId: string, subscriptionId: string) {
    await this.assertOwned(userId, subscriptionId);
    const preference = await this.getOrCreatePreference(subscriptionId, userId);
    return {
      subscriptionId,
      daysBefore: preference.daysBefore,
      enabled: preference.enabled,
      channel: 'push' as const,
    };
  }

  async updateSubscriptionReminder(
    userId: string,
    subscriptionId: string,
    daysBefore: number,
    enabled: boolean,
  ) {
    await this.assertOwned(userId, subscriptionId);

    await prisma.reminderPreference.upsert({
      where: { subscriptionId },
      create: { subscriptionId, daysBefore, enabled, channel: 'push' },
      update: { daysBefore, enabled },
    });

    await this.syncForSubscription(subscriptionId);
    return this.getSubscriptionReminder(userId, subscriptionId);
  }

  async syncForSubscription(subscriptionId: string): Promise<void> {
    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: {
        provider: true,
        reminderPreferences: true,
        user: true,
      },
    });

    if (!subscription) return;

    await this.cancelPendingForSubscription(subscriptionId);

    if (subscription.status !== 'active') return;

    const preference = await this.getOrCreatePreference(subscriptionId, subscription.userId);

    if (!preference.enabled) return;

    const scheduledFor = calculateReminderScheduledFor(
      subscription.nextRenewalDate,
      preference.daysBefore,
    );

    if (scheduledFor.getTime() <= Date.now()) return;

    const providerName =
      subscription.provider?.name ?? subscription.customName ?? 'Abonelik';
    const amount = decimalToNumber(subscription.amount);
    const daysLeft = daysUntil(subscription.nextRenewalDate);
    const body = buildRenewalReminderMessage(
      providerName,
      amount,
      subscription.currency,
      daysLeft,
    );

    const notification = await prisma.notification.create({
      data: {
        userId: subscription.userId,
        subscriptionId,
        type: 'renewal_reminder',
        channel: 'push',
        scheduledFor,
        status: 'scheduled',
        payload: {
          title: 'Yenileme yaklaşıyor',
          body,
          subscriptionId,
        },
      },
    });

    const boss = await getBoss(this.connectionString);
    await boss.send(
      RENEWAL_REMINDER_JOB,
      { notificationId: notification.id },
      { startAfter: scheduledFor },
    );
  }

  async cancelForSubscription(subscriptionId: string): Promise<void> {
    await this.cancelPendingForSubscription(subscriptionId);
  }

  async processDueNotification(notificationId: string): Promise<void> {
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
      include: {
        user: { include: { pushDevices: true } },
      },
    });

    if (!notification || notification.status !== 'scheduled') return;
    if (notification.scheduledFor.getTime() > Date.now()) return;

    const payload = notification.payload as {
      title?: string;
      body?: string;
      subscriptionId?: string;
    };

    const tokens = notification.user.pushDevices.map((device) => device.expoPushToken);

    try {
      if (tokens.length > 0) {
        await this.pushProvider.send(tokens, {
          title: payload.title ?? 'Yenileme yaklaşıyor',
          body: payload.body ?? '',
          data: payload.subscriptionId
            ? { subscriptionId: payload.subscriptionId }
            : undefined,
        });
      }

      await prisma.notification.update({
        where: { id: notificationId },
        data: { status: 'sent', sentAt: new Date() },
      });
    } catch {
      await prisma.notification.update({
        where: { id: notificationId },
        data: { status: 'failed' },
      });
    }
  }

  async startWorker(boss: PgBoss): Promise<void> {
    await boss.work(RENEWAL_REMINDER_JOB, async (jobs) => {
      for (const job of jobs) {
        const notificationId = (job.data as { notificationId: string }).notificationId;
        await this.processDueNotification(notificationId);
      }
    });
  }

  private async cancelPendingForSubscription(subscriptionId: string) {
    await prisma.notification.updateMany({
      where: { subscriptionId, status: 'scheduled' },
      data: { status: 'cancelled' },
    });
  }

  private async getOrCreatePreference(subscriptionId: string, userId: string) {
    const existing = await prisma.reminderPreference.findUnique({
      where: { subscriptionId },
    });
    if (existing) return existing;

    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    return prisma.reminderPreference.create({
      data: {
        subscriptionId,
        daysBefore: user.defaultReminderDaysBefore,
        channel: 'push',
        enabled: true,
      },
    });
  }

  private async assertOwned(userId: string, subscriptionId: string) {
    const subscription = await prisma.subscription.findFirst({
      where: { id: subscriptionId, userId },
    });
    if (!subscription) {
      throw new AppError('NOT_FOUND', 'Abonelik bulunamadı.', 404);
    }
  }
}

let reminderServiceInstance: ReminderService | null = null;

export function getReminderService(connectionString: string): ReminderService {
  if (!reminderServiceInstance) {
    reminderServiceInstance = new ReminderService(connectionString, new ExpoPushProvider());
  }
  return reminderServiceInstance;
}
