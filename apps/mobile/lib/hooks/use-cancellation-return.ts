import type { CancellationDestinationResponse } from '@cansy/shared-types';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { AppState, InteractionManager } from 'react-native';
import {
  peekPendingCancellationReturn,
  setPendingCancellationStep,
} from '@/lib/cancellation-flow';
import { consumeExternalBrowserSession, peekExternalBrowserSession } from '@/lib/external-browser-session';
import { recoverAppSurfaceAfterExternalBrowser } from '@/lib/recover-app-surface';
import type { SubscriptionDetailOrigin } from '@/lib/navigation';

interface UseCancellationReturnOptions {
  subscriptionId: string | undefined;
  origin?: SubscriptionDetailOrigin;
  onReturned: (cancelData: CancellationDestinationResponse) => void;
}

async function scheduleReturn(
  subscriptionId: string,
  origin: SubscriptionDetailOrigin | undefined,
  onReturned: (cancelData: CancellationDestinationResponse) => void,
): Promise<void> {
  const pending = peekPendingCancellationReturn(subscriptionId);
  if (!pending?.awaitingExternalReturn) {
    return;
  }

  setPendingCancellationStep(subscriptionId, 'confirm');

  const needsSurfaceRecovery = peekExternalBrowserSession();
  if (needsSurfaceRecovery) {
    await recoverAppSurfaceAfterExternalBrowser();
    consumeExternalBrowserSession();
    router.replace({
      pathname: '/subscription/[id]',
      params: {
        id: subscriptionId,
        origin: origin ?? 'subscriptions',
      },
    });
  }

  InteractionManager.runAfterInteractions(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        onReturned(pending.cancelData);
      });
    });
  });
}

/**
 * When the user leaves for an external cancel URL and comes back (Expo / app switcher),
 * recover the native surface, remount the detail route if needed, then advance to confirm.
 */
export function useCancellationReturn({
  subscriptionId,
  origin,
  onReturned,
}: UseCancellationReturnOptions): void {
  const onReturnedRef = useRef(onReturned);
  onReturnedRef.current = onReturned;

  useEffect(() => {
    if (!subscriptionId) {
      return;
    }

    const handleActive = () => {
      void scheduleReturn(subscriptionId, origin, (data) => onReturnedRef.current(data));
    };

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        handleActive();
      }
    });

    if (AppState.currentState === 'active') {
      const pending = peekPendingCancellationReturn(subscriptionId);
      if (pending?.awaitingExternalReturn) {
        handleActive();
      }
    }

    return () => subscription.remove();
  }, [subscriptionId, origin]);
}
