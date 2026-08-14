import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock, bossSend } = vi.hoisted(() => {
  const bossSend = vi.fn();
  const prismaMock = {
    pushDevice: { upsert: vi.fn(), deleteMany: vi.fn() },
    user: { findUniqueOrThrow: vi.fn(), update: vi.fn(), findUnique: vi.fn() },
    subscription: { findUnique: vi.fn(), findFirst: vi.fn(), findMany: vi.fn() },
    reminderPreference: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
      create: vi.fn(),
    },
    notification: {
      create: vi.fn(),
      updateMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  };
  return { prismaMock, bossSend };
});

vi.mock('../../lib/prisma.js', () => ({
  prisma: prismaMock,
}));

vi.mock('../../jobs/boss.js', () => ({
  getBoss: vi.fn().mockResolvedValue({ send: bossSend }),
  RENEWAL_REMINDER_JOB: 'renewal-reminder',
}));

import { ReminderService } from './reminder.service.js';

describe('ReminderService', () => {
  const pushProvider = { send: vi.fn() };
  let service: ReminderService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ReminderService('postgresql://test', pushProvider);
    prismaMock.notification.updateMany.mockResolvedValue({ count: 0 });
  });

  it('does not schedule when reminder preference is disabled', async () => {
    const futureRenewal = new Date(Date.now() + 30 * 86_400_000);

    prismaMock.subscription.findUnique.mockResolvedValue({
      id: 'sub-1',
      status: 'active',
      nextRenewalDate: futureRenewal,
      amount: 99,
      currency: 'TRY',
      provider: { name: 'Spotify' },
      customName: null,
      user: { id: 'user-1', defaultReminderDaysBefore: 3 },
      reminderPreferences: [],
    });
    prismaMock.reminderPreference.findUnique.mockResolvedValue({
      subscriptionId: 'sub-1',
      daysBefore: 3,
      enabled: false,
      channel: 'push',
    });

    await service.syncForSubscription('sub-1');

    expect(prismaMock.notification.create).not.toHaveBeenCalled();
    expect(bossSend).not.toHaveBeenCalled();
  });

  it('schedules notification for active subscription with enabled preference', async () => {
    const futureRenewal = new Date('2026-12-20T12:00:00.000Z');

    prismaMock.subscription.findUnique.mockResolvedValue({
      id: 'sub-1',
      status: 'active',
      nextRenewalDate: futureRenewal,
      amount: 99,
      currency: 'TRY',
      provider: { name: 'Spotify' },
      customName: null,
      user: { id: 'user-1', defaultReminderDaysBefore: 3 },
      reminderPreferences: [],
    });
    prismaMock.reminderPreference.findUnique.mockResolvedValue({
      subscriptionId: 'sub-1',
      daysBefore: 3,
      enabled: true,
      channel: 'push',
    });
    prismaMock.notification.create.mockResolvedValue({ id: 'notif-1' });

    await service.syncForSubscription('sub-1');

    expect(prismaMock.notification.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          subscriptionId: 'sub-1',
          type: 'renewal_reminder',
          status: 'scheduled',
        }),
      }),
    );
    expect(bossSend).toHaveBeenCalledWith(
      'renewal-reminder',
      { notificationId: 'notif-1' },
      expect.objectContaining({ startAfter: expect.any(Date) }),
    );
  });

  it('marks notification sent when push succeeds', async () => {
    const scheduledFor = new Date(Date.now() - 60_000);

    prismaMock.notification.findUnique.mockResolvedValue({
      id: 'notif-1',
      status: 'scheduled',
      scheduledFor,
      payload: {
        title: 'Yenileme yaklaşıyor',
        body: 'Spotify 3 gün sonra ₺99 için yenilenecek.',
        subscriptionId: 'sub-1',
      },
      user: {
        pushDevices: [{ expoPushToken: 'ExponentPushToken[abc]' }],
      },
    });
    pushProvider.send.mockResolvedValue(undefined);
    prismaMock.notification.update.mockResolvedValue({});

    await service.processDueNotification('notif-1');

    expect(pushProvider.send).toHaveBeenCalledWith(
      ['ExponentPushToken[abc]'],
      expect.objectContaining({
        title: 'Yenileme yaklaşıyor',
        body: 'Spotify 3 gün sonra ₺99 için yenilenecek.',
      }),
    );
    expect(prismaMock.notification.update).toHaveBeenCalledWith({
      where: { id: 'notif-1' },
      data: { status: 'sent', sentAt: expect.any(Date) },
    });
  });

  it('skips push when user has no registered devices', async () => {
    const scheduledFor = new Date(Date.now() - 60_000);

    prismaMock.notification.findUnique.mockResolvedValue({
      id: 'notif-1',
      status: 'scheduled',
      scheduledFor,
      payload: { title: 'Yenileme yaklaşıyor', body: 'Test' },
      user: { pushDevices: [] },
    });
    prismaMock.notification.update.mockResolvedValue({});

    await service.processDueNotification('notif-1');

    expect(pushProvider.send).not.toHaveBeenCalled();
    expect(prismaMock.notification.update).toHaveBeenCalledWith({
      where: { id: 'notif-1' },
      data: { status: 'sent', sentAt: expect.any(Date) },
    });
  });
});
