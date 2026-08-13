import { z } from 'zod';

const analyticsPropertyValueSchema = z.union([
  z.string().max(200),
  z.number().finite(),
  z.boolean(),
  z.null(),
]);

const analyticsEventSchema = z.object({
  event: z
    .string()
    .min(1)
    .max(64)
    .regex(/^[a-z][a-z0-9_]*$/, 'Geçersiz olay adı.'),
  screen: z.string().min(1).max(120).optional(),
  occurredAt: z.string().datetime().optional(),
  properties: z.record(analyticsPropertyValueSchema).optional(),
});

export const analyticsEventsBodySchema = z.object({
  sessionId: z.string().min(1).max(64).optional(),
  platform: z.enum(['ios', 'android']).optional(),
  appVersion: z.string().max(32).optional(),
  deviceModel: z.string().max(120).optional(),
  timezone: z.string().max(64).optional(),
  events: z.array(analyticsEventSchema).min(1).max(50),
});

export type AnalyticsEventsBody = z.infer<typeof analyticsEventsBodySchema>;
