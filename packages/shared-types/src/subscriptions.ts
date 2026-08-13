import type { BillingCycle, CancellationMethod, SubscriptionSource, SubscriptionStatus } from './index.js';

export const PROVIDER_CATEGORIES = [
  'Streaming',
  'Music',
  'AI',
  'Productivity',
  'Cloud',
  'Design',
  'Fitness',
  'Education',
  'Gaming',
  'News',
  'Software',
  'Other',
] as const;

export type ProviderCategory = (typeof PROVIDER_CATEGORIES)[number];

export interface ProviderPublic {
  id: string;
  name: string;
  slug: string;
  category: ProviderCategory;
  logoUrl: string | null;
  description: string | null;
}

export interface PlanPublic {
  id: string;
  providerId: string;
  name: string;
  defaultAmount: number;
  defaultCurrency: string;
  billingCycle: BillingCycle;
  cancellationMethod: CancellationMethod;
  cancellationUrl: string | null;
  cancellationInstructions: string | null;
}

export interface ProviderDetail extends ProviderPublic {
  plans: PlanPublic[];
}

export interface SubscriptionPublic {
  id: string;
  providerId: string | null;
  planId: string | null;
  providerName: string;
  providerSlug: string | null;
  providerLogoUrl: string | null;
  planName: string | null;
  customName: string | null;
  amount: number;
  currency: string;
  billingCycle: BillingCycle;
  startDate: string;
  nextRenewalDate: string;
  daysUntilRenewal: number;
  status: SubscriptionStatus;
  cancellationMethod: CancellationMethod;
  cancellationUrl: string | null;
  notes: string | null;
  source: SubscriptionSource;
  cansScore: number | null;
  cansScoreVersion: number | null;
  createdAt: string;
  updatedAt: string;
  catalogSuggestionSent: boolean;
}

export interface CatalogSuggestionResponse {
  id: string;
  status: 'pending' | 'approved' | 'rejected';
  providerName: string;
  createdAt: string;
}

export interface RenewalItem {
  subscriptionId: string;
  providerName: string;
  providerSlug: string | null;
  providerLogoUrl: string | null;
  amount: number;
  currency: string;
  nextRenewalDate: string;
  daysUntilRenewal: number;
}

export interface MonthlySpendPoint {
  month: string;
  amount: number;
}

export interface DashboardActivityItem {
  id: string;
  type: 'subscription_created';
  label: string;
  createdAt: string;
}

export interface DashboardResponse {
  monthlySpend: number;
  annualizedSpend: number;
  periodChange: number;
  activeCount: number;
  cansScore: number;
  cansScoreBand: 'good' | 'review' | 'attention';
  attentionCount: number;
  upcomingThisWeek: {
    /** Total amount due this week (TRY or user currency mix — MVP sums raw amounts). */
    total: number;
    items: RenewalItem[];
  };
  confirmedSavings: number;
  potentialSavings: number;
  monthlySpendHistory: MonthlySpendPoint[];
  recentActivity: DashboardActivityItem[];
}

export interface CancellationDestinationResponse {
  eventId: string;
  destination: {
    type: 'url' | 'app_store' | 'google_play' | 'instructions';
    url: string | null;
    instructions: string | null;
    hint: string;
    buttonLabel: string;
  };
  subscription: {
    id: string;
    providerName: string;
    planName: string | null;
    amount: number;
    currency: string;
    nextRenewalDate: string;
    daysUntilRenewal: number;
  };
}

export interface CancelConfirmResponse {
  subscription: SubscriptionPublic;
  savingsAmount: number | null;
}
