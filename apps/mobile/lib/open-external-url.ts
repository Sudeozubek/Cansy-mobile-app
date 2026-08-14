import * as WebBrowser from 'expo-web-browser';
import { Linking } from 'react-native';
import { markExternalBrowserSession } from '@/lib/external-browser-session';
import { waitForUiSettle } from '@/lib/wait-for-ui-settle';

export type ExternalOpenResult = 'in_app_browser' | 'system_link';

/** Browser closed before this threshold → presentation likely failed (generic links). */
export const INSTANT_DISMISS_MS = 450;

/** Max wait before falling back when in-app browser never presents (generic links). */
export const BROWSER_PRESENT_TIMEOUT_MS = 2500;

async function openWithSystemLink(url: string): Promise<ExternalOpenResult> {
  const canOpen = await Linking.canOpenURL(url);
  if (!canOpen) {
    throw new Error('URL_OPEN_FAILED');
  }
  await Linking.openURL(url);
  return 'system_link';
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(label)), ms);
    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((error: unknown) => {
        clearTimeout(timer);
        reject(error);
      });
  });
}

async function dismissInAppBrowser(): Promise<void> {
  try {
    await WebBrowser.dismissBrowser?.();
  } catch {
    // ignore — nothing to dismiss
  }
}

type InAppAttempt =
  | { kind: 'success'; elapsed: number }
  | { kind: 'locked' | 'instant_dismiss' | 'timeout' | 'error' };

async function tryInAppBrowser(url: string): Promise<InAppAttempt> {
  const started = Date.now();

  try {
    const result = await withTimeout(
      WebBrowser.openBrowserAsync(url, {
        presentationStyle: WebBrowser.WebBrowserPresentationStyle.OVER_FULL_SCREEN,
        dismissButtonStyle: 'close',
        enableBarCollapsing: true,
        showTitle: true,
      }),
      BROWSER_PRESENT_TIMEOUT_MS,
      'BROWSER_TIMEOUT',
    );

    const elapsed = Date.now() - started;

    if (result.type === WebBrowser.WebBrowserResultType.LOCKED) {
      return { kind: 'locked' };
    }

    if (elapsed < INSTANT_DISMISS_MS) {
      return { kind: 'instant_dismiss' };
    }

    return { kind: 'success', elapsed };
  } catch (error) {
    if (error instanceof Error && error.message === 'BROWSER_TIMEOUT') {
      await dismissInAppBrowser();
      return { kind: 'timeout' };
    }
    return { kind: 'error' };
  }
}

type CancellationInAppResult = 'success' | 'locked' | 'error';

/**
 * Opens cancellation URL in SFSafariViewController without a timeout.
 * Any user dismissal counts as success — they returned to the app.
 */
async function openCancellationInAppBrowser(url: string): Promise<CancellationInAppResult> {
  try {
    const result = await WebBrowser.openBrowserAsync(
      normalizeCancellationBrowserUrl(url),
      {
        presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
        dismissButtonStyle: 'close',
        enableBarCollapsing: false,
        showTitle: true,
      },
    );

    if (result.type === WebBrowser.WebBrowserResultType.LOCKED) {
      return 'locked';
    }

    return 'success';
  } catch {
    return 'error';
  }
}

/** Preserve hash routes and fix providers whose bare hash URLs fail in SFSafariViewController. */
export function normalizeCancellationBrowserUrl(url: string): string {
  const trimmed = url.trim();

  if (
    trimmed === 'https://chat.openai.com/#settings/Account' ||
    trimmed.startsWith('https://chat.openai.com/#')
  ) {
    return 'https://chatgpt.com/#settings/Account';
  }

  try {
    return new URL(trimmed).toString();
  } catch {
    return trimmed;
  }
}

export interface OpenCancellationUrlOptions {
  /** Dismiss host UI (e.g. RN modal) and wait before presenting the browser. */
  prepareHost?: () => Promise<void>;
}

/**
 * Prefer in-app browser (SFSafariViewController / Chrome Custom Tabs).
 * Expo Go stays mounted — avoids white screen when returning from external Safari.
 */
export async function openExternalUrl(url: string): Promise<ExternalOpenResult> {
  const attempt = await tryInAppBrowser(url);

  if (attempt.kind === 'success') {
    return 'in_app_browser';
  }

  return openWithSystemLink(url);
}

/**
 * Cancellation flow: dismiss the sheet first, present in-app Safari once (no
 * auto-timeout), treat close as success. System Safari only if presentation is locked.
 */
export async function openCancellationUrl(
  url: string,
  options?: OpenCancellationUrlOptions,
): Promise<ExternalOpenResult> {
  await options?.prepareHost?.();
  await waitForUiSettle(600);

  const first = await openCancellationInAppBrowser(url);
  if (first === 'success') {
    return 'in_app_browser';
  }

  if (first === 'locked') {
    await dismissInAppBrowser();
    await waitForUiSettle(700);
    const second = await openCancellationInAppBrowser(url);
    if (second === 'success') {
      return 'in_app_browser';
    }
  }

  markExternalBrowserSession();
  return openWithSystemLink(normalizeCancellationBrowserUrl(url));
}
