import { AppState, Platform, type AppStateStatus } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { authenticatedRequest } from '@/lib/authenticated-request';
import { appVersion } from '@/lib/config';
import { useAuthStore } from '@/store/auth-store';

type AnalyticsPropertyValue = string | number | boolean | null;

interface QueuedEvent {
  event: string;
  screen?: string;
  occurredAt?: string;
  properties?: Record<string, AnalyticsPropertyValue>;
}

const FLUSH_INTERVAL_MS = 30_000;
const FLUSH_BATCH_SIZE = 10;
const PENDING_ANALYTICS_KEY = 'cansy.pendingAnalytics';
const MAX_PENDING_EVENTS = 50;

let sessionId: string | null = null;
let queue: QueuedEvent[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let pendingLoaded = false;
let pendingEvents: QueuedEvent[] = [];

function createSessionId(): string {
  return `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function isAuthenticated(): boolean {
  return Boolean(useAuthStore.getState().accessToken);
}

async function loadPendingEvents(): Promise<void> {
  if (pendingLoaded) {
    return;
  }

  pendingLoaded = true;

  try {
    const raw = await SecureStore.getItemAsync(PENDING_ANALYTICS_KEY);
    if (!raw) {
      return;
    }

    const parsed = JSON.parse(raw) as QueuedEvent[];
    if (Array.isArray(parsed)) {
      pendingEvents = parsed.slice(-MAX_PENDING_EVENTS);
    }
  } catch {
    pendingEvents = [];
  }
}

async function persistPendingEvents(): Promise<void> {
  if (pendingEvents.length === 0) {
    await SecureStore.deleteItemAsync(PENDING_ANALYTICS_KEY).catch(() => undefined);
    return;
  }

  await SecureStore.setItemAsync(
    PENDING_ANALYTICS_KEY,
    JSON.stringify(pendingEvents.slice(-MAX_PENDING_EVENTS)),
  );
}

async function enqueuePending(event: QueuedEvent): Promise<void> {
  await loadPendingEvents();
  pendingEvents.push(event);
  pendingEvents = pendingEvents.slice(-MAX_PENDING_EVENTS);
  await persistPendingEvents();
}

export async function replayPendingAnalytics(): Promise<void> {
  if (!isAuthenticated()) {
    return;
  }

  await loadPendingEvents();
  if (pendingEvents.length === 0) {
    return;
  }

  const replay = pendingEvents.splice(0, pendingEvents.length);
  pendingEvents = [];
  await persistPendingEvents();

  queue.unshift(...replay);

  if (queue.length >= FLUSH_BATCH_SIZE) {
    await flushAnalytics();
    return;
  }

  scheduleFlush();
}

function scheduleFlush(): void {
  if (flushTimer) {
    return;
  }

  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flushAnalytics();
  }, FLUSH_INTERVAL_MS);
}

function enqueue(event: QueuedEvent): void {
  if (!isAuthenticated()) {
    void enqueuePending(event);
    return;
  }

  queue.push(event);

  if (queue.length >= FLUSH_BATCH_SIZE) {
    void flushAnalytics();
    return;
  }

  scheduleFlush();
}

export function trackScreen(screenName: string): void {
  enqueue({
    event: 'screen_view',
    screen: screenName,
    occurredAt: new Date().toISOString(),
  });
}

export function trackEvent(
  event: string,
  properties?: Record<string, AnalyticsPropertyValue>,
): void {
  enqueue({
    event,
    occurredAt: new Date().toISOString(),
    properties,
  });
}

export function startAnalyticsSession(): void {
  if (!isAuthenticated()) {
    return;
  }

  sessionId = createSessionId();
  void replayPendingAnalytics().then(() => {
    enqueue({ event: 'session_start', occurredAt: new Date().toISOString() });
    void flushAnalytics();
  });
}

export function endAnalyticsSession(): void {
  if (!sessionId || !isAuthenticated()) {
    return;
  }

  enqueue({ event: 'session_end', occurredAt: new Date().toISOString() });
  void flushAnalytics();
  sessionId = null;
}

export async function flushAnalytics(): Promise<void> {
  if (queue.length === 0 || !isAuthenticated()) {
    return;
  }

  const batch = queue.splice(0, 50);

  try {
    await authenticatedRequest<{ accepted: number }>('/analytics/events', {
      method: 'POST',
      body: {
        sessionId: sessionId ?? undefined,
        platform: Platform.OS === 'ios' ? 'ios' : 'android',
        appVersion,
        events: batch,
      },
    });
  } catch {
    queue.unshift(...batch);
  }
}

export function bindAnalyticsAppState(): () => void {
  const handleChange = (nextState: AppStateStatus) => {
    if (nextState === 'active') {
      startAnalyticsSession();
      return;
    }

    if (nextState === 'background' || nextState === 'inactive') {
      endAnalyticsSession();
    }
  };

  const subscription = AppState.addEventListener('change', handleChange);

  if (AppState.currentState === 'active') {
    startAnalyticsSession();
  }

  return () => subscription.remove();
}

/** @internal Test helper */
export function __resetAnalyticsForTests(): void {
  sessionId = null;
  queue = [];
  pendingEvents = [];
  pendingLoaded = false;
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
}
