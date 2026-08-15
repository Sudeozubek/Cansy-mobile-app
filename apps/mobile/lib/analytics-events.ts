import { trackEvent } from '@/lib/analytics';
import { getAnalyticsErrorCode } from '@/lib/analytics-error';

export const AnalyticsEvents = {
  CANCELLATION_OPENED: 'cancellation_opened',
  CANCELLATION_URL_OPENED: 'cancellation_url_opened',
  CANCELLATION_CONFIRMED: 'cancellation_confirmed',
  CANCELLATION_FAILED: 'cancellation_failed',
  SUBSCRIPTION_DELETED: 'subscription_deleted',
  IMPORT_STARTED: 'import_started',
  IMPORT_REVIEW_OPENED: 'import_review_opened',
  IMPORT_COMPLETED: 'import_completed',
  IMPORT_FAILED: 'import_failed',
  SUBSCRIPTION_CREATED: 'subscription_created',
  SUBSCRIPTION_CREATE_FAILED: 'subscription_create_failed',
  PUSH_PERMISSION_RESULT: 'push_permission_result',
  ONBOARDING_COMPLETED: 'onboarding_completed',
  PRODUCT_TOUR_STARTED: 'product_tour_started',
  PRODUCT_TOUR_STEP_VIEWED: 'product_tour_step_viewed',
  PRODUCT_TOUR_BACK: 'product_tour_back',
  PRODUCT_TOUR_SKIPPED: 'product_tour_skipped',
  PRODUCT_TOUR_COMPLETED: 'product_tour_completed',
  PRODUCT_TOUR_RESUMED: 'product_tour_resumed',
  PRODUCT_TOUR_RESTARTED: 'product_tour_restarted',
  LOGIN_COMPLETED: 'login_completed',
  REGISTER_COMPLETED: 'register_completed',
} as const;

export type ImportSource = 'pdf' | 'image';
export type CancellationBrowser = 'in_app_browser' | 'system_link';
export type PushPermissionStatus = 'granted' | 'denied' | 'undetermined' | 'unavailable';
export type PushPermissionContext = 'app_launch' | 'reminder_toggle';

export function trackCancellationOpened(properties: {
  subscriptionId: string;
  providerName: string;
}): void {
  trackEvent(AnalyticsEvents.CANCELLATION_OPENED, properties);
}

export function trackCancellationUrlOpened(properties: {
  subscriptionId: string;
  providerName: string;
  browser: CancellationBrowser;
}): void {
  trackEvent(AnalyticsEvents.CANCELLATION_URL_OPENED, properties);
}

export function trackCancellationConfirmed(properties: {
  subscriptionId: string;
  result: 'cancelled' | 'not_cancelled' | 'unknown';
  savingsAmount: number | null;
}): void {
  trackEvent(AnalyticsEvents.CANCELLATION_CONFIRMED, properties);
}

export function trackCancellationFailed(properties: {
  subscriptionId: string;
  stage: 'start' | 'open_url' | 'confirm';
  errorCode: string;
}): void {
  trackEvent(AnalyticsEvents.CANCELLATION_FAILED, properties);
}

export function trackCancellationFailedFromError(
  properties: {
    subscriptionId: string;
    stage: 'start' | 'open_url' | 'confirm';
  },
  error: unknown,
): void {
  trackCancellationFailed({
    ...properties,
    errorCode: getAnalyticsErrorCode(error),
  });
}

export function trackSubscriptionDeleted(properties: {
  subscriptionId: string;
  source: 'list_swipe' | 'detail_menu';
  wasCancelled: boolean;
}): void {
  trackEvent(AnalyticsEvents.SUBSCRIPTION_DELETED, properties);
}

export function trackImportStarted(properties: { source: ImportSource }): void {
  trackEvent(AnalyticsEvents.IMPORT_STARTED, properties);
}

export function trackImportReviewOpened(properties: {
  jobId: string;
  source: ImportSource;
  candidateCount: number;
}): void {
  trackEvent(AnalyticsEvents.IMPORT_REVIEW_OPENED, properties);
}

export function trackImportCompleted(properties: {
  jobId: string;
  createdCount: number;
  selectedCount: number;
}): void {
  trackEvent(AnalyticsEvents.IMPORT_COMPLETED, properties);
}

export function trackImportFailed(properties: {
  stage: 'upload' | 'confirm' | 'permission';
  source?: ImportSource;
  jobId?: string;
  errorCode: string;
}): void {
  trackEvent(AnalyticsEvents.IMPORT_FAILED, properties);
}

export function trackImportFailedFromError(
  properties: {
    stage: 'upload' | 'confirm' | 'permission';
    source?: ImportSource;
    jobId?: string;
  },
  error: unknown,
): void {
  trackImportFailed({
    ...properties,
    errorCode: getAnalyticsErrorCode(error),
  });
}

export function trackSubscriptionCreated(properties: {
  source: 'manual' | 'catalog' | 'import';
  providerName?: string;
}): void {
  trackEvent(AnalyticsEvents.SUBSCRIPTION_CREATED, properties);
}

export function trackSubscriptionCreateFailed(properties: {
  source: 'manual' | 'catalog';
  errorCode: string;
}): void {
  trackEvent(AnalyticsEvents.SUBSCRIPTION_CREATE_FAILED, properties);
}

export function trackSubscriptionCreateFailedFromError(
  properties: { source: 'manual' | 'catalog' },
  error: unknown,
): void {
  trackSubscriptionCreateFailed({
    ...properties,
    errorCode: getAnalyticsErrorCode(error),
  });
}

export function trackPushPermissionResult(properties: {
  status: PushPermissionStatus;
  context: PushPermissionContext;
  requested: boolean;
}): void {
  trackEvent(AnalyticsEvents.PUSH_PERMISSION_RESULT, properties);
}

export function trackOnboardingCompleted(properties: {
  method: 'finished' | 'skipped';
  slidesViewed: number;
}): void {
  trackEvent(AnalyticsEvents.ONBOARDING_COMPLETED, properties);
}

export function trackLoginCompleted(): void {
  trackEvent(AnalyticsEvents.LOGIN_COMPLETED);
}

export function trackRegisterCompleted(): void {
  trackEvent(AnalyticsEvents.REGISTER_COMPLETED);
}

export function trackProductTourStarted(properties: { method: 'auto' | 'settings' }): void {
  trackEvent(AnalyticsEvents.PRODUCT_TOUR_STARTED, properties);
}

export function trackProductTourStepViewed(properties: {
  step: number;
  stepId: string;
}): void {
  trackEvent(AnalyticsEvents.PRODUCT_TOUR_STEP_VIEWED, properties);
}

export function trackProductTourBack(properties: { fromStep: number }): void {
  trackEvent(AnalyticsEvents.PRODUCT_TOUR_BACK, properties);
}

export function trackProductTourSkipped(properties: { step: number; stepId: string }): void {
  trackEvent(AnalyticsEvents.PRODUCT_TOUR_SKIPPED, properties);
}

export function trackProductTourCompleted(properties: { stepsViewed: number }): void {
  trackEvent(AnalyticsEvents.PRODUCT_TOUR_COMPLETED, properties);
}

export function trackProductTourResumed(properties: { step: number }): void {
  trackEvent(AnalyticsEvents.PRODUCT_TOUR_RESUMED, properties);
}

export function trackProductTourRestarted(properties: { fromStep: number }): void {
  trackEvent(AnalyticsEvents.PRODUCT_TOUR_RESTARTED, properties);
}
