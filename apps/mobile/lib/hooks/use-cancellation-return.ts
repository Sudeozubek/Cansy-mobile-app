import type { CancellationDestinationResponse } from '@cansy/shared-types';
import { useEffect, useRef } from 'react';
import { AppState, InteractionManager } from 'react-native';
import {
  peekPendingCancellationReturn,
  setPendingCancellationStep,
} from '@/lib/cancellation-flow';

interface UseCancellationReturnOptions {
  subscriptionId: string | undefined;
  onReturned: (cancelData: CancellationDestinationResponse) => void;
}

function scheduleReturn(
  subscriptionId: string,
  onReturned: (cancelData: CancellationDestinationResponse) => void,
): void {
  const pending = peekPendingCancellationReturn(subscriptionId);
  if (!pending?.awaitingExternalReturn) {
    return;
  }

  setPendingCancellationStep(subscriptionId, 'confirm');

  InteractionManager.runAfterInteractions(() => {
    onReturned(pending.cancelData);
  });
}

/**
 * When the user leaves for an external cancel URL and comes back (Expo / app switcher),
 * advance to the confirm step after the native view hierarchy has repainted.
 */
export function useCancellationReturn({
  subscriptionId,
  onReturned,
}: UseCancellationReturnOptions): void {
  const onReturnedRef = useRef(onReturned);
  onReturnedRef.current = onReturned;

  useEffect(() => {
    if (!subscriptionId) {
      return;
    }

    const handleActive = () => {
      scheduleReturn(subscriptionId, (data) => onReturnedRef.current(data));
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
  }, [subscriptionId]);
}
