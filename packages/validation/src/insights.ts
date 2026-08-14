import { z } from 'zod';

export const savingsInsightsResponseSchema = z.object({
  summary: z.string().trim().min(1).max(500),
  highlights: z.array(z.string().trim().min(1).max(200)).max(5),
});

export type SavingsInsightsResponse = z.infer<typeof savingsInsightsResponseSchema>;
