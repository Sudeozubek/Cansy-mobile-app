import { z } from 'zod';

const REMINDER_DAY_OPTIONS = [1, 3, 7, 14] as const;

export const registerPushTokenBodySchema = z.object({
  expoPushToken: z.string().min(1),
  platform: z.enum(['ios', 'android']),
});

export type RegisterPushTokenBody = z.infer<typeof registerPushTokenBodySchema>;

export const updateReminderSettingsBodySchema = z.object({
  defaultReminderDaysBefore: z
    .number()
    .int()
    .refine((value) => (REMINDER_DAY_OPTIONS as readonly number[]).includes(value), {
      message: 'Geçersiz hatırlatma süresi.',
    }),
});

export type UpdateReminderSettingsBody = z.infer<typeof updateReminderSettingsBodySchema>;

export const updateSubscriptionReminderBodySchema = z.object({
  daysBefore: z
    .number()
    .int()
    .refine((value) => (REMINDER_DAY_OPTIONS as readonly number[]).includes(value), {
      message: 'Geçersiz hatırlatma süresi.',
    }),
  enabled: z.boolean(),
});

export type UpdateSubscriptionReminderBody = z.infer<typeof updateSubscriptionReminderBodySchema>;
