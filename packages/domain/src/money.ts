import type { BillingCycle } from '@cansy/shared-types';

const CYCLE_MONTH_MULTIPLIERS: Record<BillingCycle, number> = {
  weekly: 52 / 12,
  monthly: 1,
  quarterly: 1 / 3,
  yearly: 1 / 12,
};

/** Normalize any billing cycle amount to monthly equivalent. */
export function toMonthlyAmount(amount: number, cycle: BillingCycle): number {
  if (amount < 0) throw new Error('Amount cannot be negative');
  return roundMoney(amount * CYCLE_MONTH_MULTIPLIERS[cycle]);
}

/** Annualize a subscription amount from its billing cycle. */
export function annualize(amount: number, cycle: BillingCycle): number {
  return roundMoney(toMonthlyAmount(amount, cycle) * 12);
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function daysUntil(date: Date, now: Date = new Date()): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const start = startOfDay(now).getTime();
  const end = startOfDay(date).getTime();
  return Math.ceil((end - start) / msPerDay);
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export type CountdownUrgency = 'danger' | 'warning' | 'neutral';

export function getCountdownUrgency(daysLeft: number): CountdownUrgency {
  if (daysLeft <= 3) return 'danger';
  if (daysLeft <= 7) return 'warning';
  return 'neutral';
}

export type CansyScoreBand = 'good' | 'review' | 'attention';

export type CansyScoreReasonCode =
  | 'high_spend_share'
  | 'significant_spend_share'
  | 'meaningful_spend_share'
  | 'weekly_billing'
  | 'major_price_increase'
  | 'moderate_price_increase'
  | 'renewal_within_3_days'
  | 'renewal_within_7_days'
  | 'marked_for_review'
  | 'balanced';

export function getCansyScoreBand(score: number): CansyScoreBand {
  if (score >= 80) return 'good';
  if (score >= 50) return 'review';
  return 'attention';
}

export const CANSY_SCORE_VERSION = 1;

export interface CansyScoreInput {
  amount: number;
  cycle: BillingCycle;
  portfolioMonthlyTotal: number;
  daysUntilRenewal: number;
  userMarkedForReview?: boolean;
  recentPriceIncreasePercent?: number;
}

/**
 * Deterministic Cansy Score v1 — explainable, no usage data.
 */
export function calculateCansyScore(input: CansyScoreInput): number {
  let score = 100;
  const monthly = toMonthlyAmount(input.amount, input.cycle);

  if (input.portfolioMonthlyTotal > 0) {
    const share = monthly / input.portfolioMonthlyTotal;
    if (share > 0.35) score -= 25;
    else if (share > 0.2) score -= 15;
    else if (share > 0.1) score -= 8;
  }

  if (input.cycle === 'weekly') score -= 10;

  if (input.recentPriceIncreasePercent !== undefined) {
    if (input.recentPriceIncreasePercent >= 20) score -= 15;
    else if (input.recentPriceIncreasePercent >= 10) score -= 8;
  }

  if (input.daysUntilRenewal <= 3) score -= 10;
  else if (input.daysUntilRenewal <= 7) score -= 5;

  if (input.userMarkedForReview) score -= 20;

  return Math.max(0, Math.min(100, score));
}

/** Deterministic factor codes behind a subscription score (UI translates). */
export function getCansyScoreReasons(input: CansyScoreInput): CansyScoreReasonCode[] {
  const reasons: CansyScoreReasonCode[] = [];
  const monthly = toMonthlyAmount(input.amount, input.cycle);

  if (input.portfolioMonthlyTotal > 0) {
    const share = monthly / input.portfolioMonthlyTotal;
    if (share > 0.35) {
      reasons.push('high_spend_share');
    } else if (share > 0.2) {
      reasons.push('significant_spend_share');
    } else if (share > 0.1) {
      reasons.push('meaningful_spend_share');
    }
  }

  if (input.cycle === 'weekly') {
    reasons.push('weekly_billing');
  }

  if (input.recentPriceIncreasePercent !== undefined) {
    if (input.recentPriceIncreasePercent >= 20) {
      reasons.push('major_price_increase');
    } else if (input.recentPriceIncreasePercent >= 10) {
      reasons.push('moderate_price_increase');
    }
  }

  if (input.daysUntilRenewal <= 3) {
    reasons.push('renewal_within_3_days');
  } else if (input.daysUntilRenewal <= 7) {
    reasons.push('renewal_within_7_days');
  }

  if (input.userMarkedForReview) {
    reasons.push('marked_for_review');
  }

  if (reasons.length === 0) {
    reasons.push('balanced');
  }

  return reasons;
}

/** @deprecated Use mobile i18n (`score.bands`) — kept for legacy callers. */
export function getCansyScoreLabel(band: CansyScoreBand): string {
  switch (band) {
    case 'good':
      return 'İyi';
    case 'review':
      return 'İncele';
    case 'attention':
      return 'Dikkat';
  }
}
