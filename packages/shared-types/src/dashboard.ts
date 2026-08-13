import type { RenewalItem } from './subscriptions.js';

export interface RenewalsResponse {
  totalUpcomingAmount: number;
  items: RenewalItem[];
}

export interface ScoreSubscriptionItem {
  subscriptionId: string;
  providerName: string;
  providerSlug: string | null;
  providerLogoUrl: string | null;
  score: number;
  band: 'good' | 'review' | 'attention';
  reasons: string[];
}

export interface ScoreDetailResponse {
  score: number;
  band: 'good' | 'review' | 'attention';
  version: number;
  subscriptions: ScoreSubscriptionItem[];
}
