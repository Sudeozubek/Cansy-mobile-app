import type {
  PlanPublic,
  ProviderCategory,
  ProviderPublic,
  SubscriptionPublic,
  ThemePreference,
  UserPublic,
} from '@cansy/shared-types';
import {
  CANSY_SCORE_VERSION,
  calculateCansyScore,
  daysUntil,
} from '@cansy/domain';
import type {
  Subscription,
  SubscriptionPlan,
  SubscriptionProvider,
  User,
} from '@prisma/client';
import type { Decimal } from '@prisma/client/runtime/library';

export function toUserPublic(user: User): UserPublic {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    preferredCurrency: user.preferredCurrency as UserPublic['preferredCurrency'],
    timezone: user.timezone,
    themePreference: user.themePreference as ThemePreference,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export function decimalToNumber(value: Decimal | number | null | undefined): number {
  if (value === null || value === undefined) return 0;
  return typeof value === 'number' ? value : Number(value);
}

export function toProviderPublic(provider: SubscriptionProvider): ProviderPublic {
  return {
    id: provider.id,
    name: provider.name,
    slug: provider.slug,
    category: provider.category as ProviderCategory,
    logoUrl: provider.logoUrl,
    description: provider.description,
  };
}

export function toPlanPublic(plan: SubscriptionPlan): PlanPublic {
  return {
    id: plan.id,
    providerId: plan.providerId,
    name: plan.name,
    defaultAmount: decimalToNumber(plan.defaultAmount),
    defaultCurrency: plan.defaultCurrency,
    billingCycle: plan.billingCycle,
    cancellationMethod: plan.cancellationMethod,
    cancellationUrl: plan.cancellationUrl,
    cancellationInstructions: plan.cancellationInstructions,
  };
}

type SubscriptionWithRelations = Subscription & {
  provider: SubscriptionProvider | null;
  plan: SubscriptionPlan | null;
  catalogSuggestion?: { id: string } | null;
};

export function toSubscriptionPublic(subscription: SubscriptionWithRelations): SubscriptionPublic {
  const providerName =
    subscription.provider?.name ?? subscription.customName ?? 'Abonelik';
  const daysLeft = daysUntil(subscription.nextRenewalDate);

  return {
    id: subscription.id,
    providerId: subscription.providerId,
    planId: subscription.planId,
    providerName,
    providerSlug: subscription.provider?.slug ?? null,
    providerLogoUrl: subscription.provider?.logoUrl ?? null,
    planName: subscription.plan?.name ?? null,
    customName: subscription.customName,
    amount: decimalToNumber(subscription.amount),
    currency: subscription.currency,
    billingCycle: subscription.billingCycle,
    startDate: subscription.startDate.toISOString(),
    nextRenewalDate: subscription.nextRenewalDate.toISOString(),
    daysUntilRenewal: daysLeft,
    status: subscription.status,
    cancellationMethod: subscription.cancellationMethod,
    cancellationUrl: subscription.cancellationUrl,
    notes: subscription.notes,
    source: subscription.source,
    cansScore: subscription.cansScore,
    cansScoreVersion: subscription.cansScoreVersion,
    createdAt: subscription.createdAt.toISOString(),
    updatedAt: subscription.updatedAt.toISOString(),
    catalogSuggestionSent: subscription.catalogSuggestion != null,
  };
}

export function computeSubscriptionScore(
  subscription: Pick<Subscription, 'amount' | 'billingCycle' | 'nextRenewalDate'>,
  portfolioMonthlyTotal: number,
): number {
  return calculateCansyScore({
    amount: decimalToNumber(subscription.amount),
    cycle: subscription.billingCycle,
    portfolioMonthlyTotal,
    daysUntilRenewal: daysUntil(subscription.nextRenewalDate),
  });
}

export { CANSY_SCORE_VERSION };
