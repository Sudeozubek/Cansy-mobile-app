import { BILLING_CYCLES, SUBSCRIPTION_SOURCES, SUBSCRIPTION_STATUSES } from '@cansy/shared-types';
import { z } from 'zod';

const isoDateSchema = z.string().datetime({ offset: true }).or(z.string().date());

export const createSubscriptionBodySchema = z
  .object({
    providerId: z.string().cuid().optional(),
    planId: z.string().cuid().optional(),
    customName: z.string().trim().min(1).max(120).optional(),
    amount: z.number().positive().max(1_000_000),
    currency: z.string().length(3).default('TRY'),
    billingCycle: z.enum(BILLING_CYCLES).default('monthly'),
    startDate: isoDateSchema,
    nextRenewalDate: isoDateSchema,
    notes: z.string().trim().max(500).optional(),
    source: z.enum(SUBSCRIPTION_SOURCES).optional(),
  })
  .refine((data) => data.providerId || data.customName, {
    message: 'Sağlayıcı veya özel isim gerekli.',
    path: ['customName'],
  });

export const updateSubscriptionBodySchema = z.object({
  customName: z.string().trim().min(1).max(120).optional(),
  amount: z.number().positive().max(1_000_000).optional(),
  currency: z.string().length(3).optional(),
  billingCycle: z.enum(BILLING_CYCLES).optional(),
  nextRenewalDate: isoDateSchema.optional(),
  status: z.enum(SUBSCRIPTION_STATUSES).optional(),
  notes: z.string().trim().max(500).nullable().optional(),
});

export type CreateSubscriptionBody = z.infer<typeof createSubscriptionBodySchema>;
export type UpdateSubscriptionBody = z.infer<typeof updateSubscriptionBodySchema>;
