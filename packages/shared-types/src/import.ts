import type { BillingCycle } from './index.js';

export type ImportJobType = 'pdf' | 'image';
export type ImportJobStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface ImportCandidatePublic {
  id: string;
  merchant: string;
  normalizedProviderId: string | null;
  providerName: string | null;
  amount: number | null;
  currency: string | null;
  billingCycle: BillingCycle | null;
  nextRenewalDate: string | null;
  confidence: number | null;
  selected: boolean;
}

export interface ImportJobPublic {
  id: string;
  type: ImportJobType;
  status: ImportJobStatus;
  extractedCount: number;
  candidateCount: number;
  errorMessage: string | null;
  candidates: ImportCandidatePublic[];
  createdAt: string;
}

export interface ImportConfirmResponse {
  createdCount: number;
  subscriptions: Array<{ id: string; providerName: string }>;
}
