export const BILLING_CYCLES = ['weekly', 'monthly', 'quarterly', 'yearly'] as const;
export type BillingCycle = (typeof BILLING_CYCLES)[number];

export const SUBSCRIPTION_STATUSES = [
  'active',
  'pending_cancel',
  'cancelled',
  'paused',
] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const SUBSCRIPTION_SOURCES = ['manual', 'pdf', 'image', 'imported'] as const;
export type SubscriptionSource = (typeof SUBSCRIPTION_SOURCES)[number];

export const CANCELLATION_METHODS = [
  'direct_url',
  'app_store',
  'google_play',
  'website',
  'support',
  'manual_instruction',
] as const;
export type CancellationMethod = (typeof CANCELLATION_METHODS)[number];

export const THEME_PREFERENCES = ['system', 'light', 'dark'] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

export const SUPPORTED_CURRENCIES = ['TRY', 'USD', 'EUR'] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export const CANCELLATION_RESULTS = ['cancelled', 'not_cancelled', 'unknown'] as const;
export type CancellationResult = (typeof CANCELLATION_RESULTS)[number];

export const SAVINGS_REASONS = ['confirmed_cancel', 'projected_cancel'] as const;
export type SavingsReason = (typeof SAVINGS_REASONS)[number];

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR';

export interface ApiErrorBody {
  error: {
    code: ApiErrorCode;
    message: string;
    details?: Record<string, string[]>;
  };
}

export interface UserPublic {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  preferredCurrency: SupportedCurrency;
  timezone: string;
  themePreference: ThemePreference;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthResponse {
  user: UserPublic;
  tokens: AuthTokens;
}

export interface HealthResponse {
  status: 'ok';
  version: string;
  timestamp: string;
}

export * from './subscriptions.js';
export * from './dashboard.js';
export * from './reminders.js';
export * from './import.js';
export * from './user.js';
export * from './insights.js';
export * from './admin.js';
export * from './support.js';
