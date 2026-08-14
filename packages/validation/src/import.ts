import { BILLING_CYCLES } from '@cansy/shared-types';
import { z } from 'zod';

export const importCandidateExtractSchema = z.object({
  merchant: z.string().trim().min(1).max(120),
  amount: z.number().positive().max(1_000_000).optional(),
  currency: z.string().length(3).optional(),
  billingCycle: z.enum(BILLING_CYCLES).optional(),
  nextRenewalDate: z.string().date().optional(),
  confidence: z.number().min(0).max(1).optional(),
});

export const importExtractionResultSchema = z.object({
  candidates: z.array(importCandidateExtractSchema).max(25),
});

export type ImportExtractionResult = z.infer<typeof importExtractionResultSchema>;

export const confirmImportSelectionSchema = z.object({
  candidateId: z.string().cuid(),
  amount: z.number().positive().max(1_000_000).optional(),
  currency: z.string().length(3).optional(),
  billingCycle: z.enum(BILLING_CYCLES).optional(),
  nextRenewalDate: z.string().date().optional(),
});

export const confirmImportBodySchema = z.object({
  selections: z.array(confirmImportSelectionSchema).min(1),
});

export type ConfirmImportSelection = z.infer<typeof confirmImportSelectionSchema>;
export type ConfirmImportBody = z.infer<typeof confirmImportBodySchema>;
