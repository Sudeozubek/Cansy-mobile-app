import type { FastifyInstance } from 'fastify';
import {
  registerPushTokenBodySchema,
  updateReminderSettingsBodySchema,
  updateSubscriptionReminderBodySchema,
} from '@cansy/validation';
import { authenticate } from '../../middleware/authenticate.js';
import { getReminderService } from '../reminders/reminder.service.js';

export async function registerNotificationRoutes(
  app: FastifyInstance,
  databaseUrl: string,
) {
  const reminders = getReminderService(databaseUrl);

  app.post('/notifications/push-token', { preHandler: authenticate }, async (request) => {
    const body = registerPushTokenBodySchema.parse(request.body);
    await reminders.registerPushToken(
      request.user.sub,
      body.expoPushToken,
      body.platform,
    );
    return { ok: true as const };
  });

  app.delete('/notifications/push-token', { preHandler: authenticate }, async (request) => {
    const body = registerPushTokenBodySchema.parse(request.body);
    await reminders.removePushToken(request.user.sub, body.expoPushToken);
    return { ok: true as const };
  });

  app.get('/settings/reminders', { preHandler: authenticate }, async (request) => {
    return reminders.getSettings(request.user.sub);
  });

  app.patch('/settings/reminders', { preHandler: authenticate }, async (request) => {
    const body = updateReminderSettingsBodySchema.parse(request.body);
    return reminders.updateSettings(request.user.sub, body.defaultReminderDaysBefore);
  });

  app.get('/subscriptions/:id/reminder', { preHandler: authenticate }, async (request) => {
    const { id } = request.params as { id: string };
    return reminders.getSubscriptionReminder(request.user.sub, id);
  });

  app.patch('/subscriptions/:id/reminder', { preHandler: authenticate }, async (request) => {
    const { id } = request.params as { id: string };
    const body = updateSubscriptionReminderBodySchema.parse(request.body);
    return reminders.updateSubscriptionReminder(
      request.user.sub,
      id,
      body.daysBefore,
      body.enabled,
    );
  });
}
