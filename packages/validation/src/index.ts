import { z } from 'zod';

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.record(z.array(z.string())).optional(),
  }),
});

export * from './auth.js';
export * from './person-name.js';
export * from './providers.js';
export * from './subscriptions.js';
export * from './cancellation.js';
export * from './reminders.js';
export * from './import.js';
export * from './analytics.js';
export * from './catalog-suggestion.js';
export * from './insights.js';
export * from './admin.js';
export * from './support.js';
