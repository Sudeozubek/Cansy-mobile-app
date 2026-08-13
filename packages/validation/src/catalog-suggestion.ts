import { BILLING_CYCLES } from '@cansy/shared-types';
import { z } from 'zod';

export const createCatalogSuggestionBodySchema = z.object({
  subscriptionId: z.string().cuid(),
  providerName: z.string().trim().min(1).max(120),
  planName: z.string().trim().max(120).optional(),
  amount: z.number().positive().max(1_000_000),
  currency: z.string().length(3).default('TRY'),
  billingCycle: z.enum(BILLING_CYCLES),
  websiteUrl: z.union([z.string().url().max(500), z.literal('')]).optional(),
  notes: z.string().trim().max(500).optional(),
});

export type CreateCatalogSuggestionBody = z.infer<typeof createCatalogSuggestionBodySchema>;
