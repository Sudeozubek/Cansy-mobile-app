import { z } from 'zod';

export const cancelConfirmBodySchema = z.object({
  eventId: z.string().cuid(),
  result: z.enum(['cancelled', 'not_cancelled', 'unknown']),
});

export type CancelConfirmBody = z.infer<typeof cancelConfirmBodySchema>;
