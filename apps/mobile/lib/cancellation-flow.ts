import type { CancellationDestinationResponse } from '@cansy/shared-types';

export type CancellationFlowStep = 'destination' | 'waiting' | 'confirm';

interface PendingCancellationReturn {
  subscriptionId: string;
  cancelData: CancellationDestinationResponse;
  step: CancellationFlowStep;
  awaitingExternalReturn: boolean;
}

let pending: PendingCancellationReturn | null = null;

export function markAwaitingCancellationReturn(
  subscriptionId: string,
  cancelData: CancellationDestinationResponse,
): void {
  pending = {
    subscriptionId,
    cancelData,
    step: 'waiting',
    awaitingExternalReturn: true,
  };
}

export function peekPendingCancellationReturn(
  subscriptionId: string,
): PendingCancellationReturn | null {
  if (pending?.subscriptionId !== subscriptionId) {
    return null;
  }
  return pending;
}

export function consumePendingCancellationReturn(
  subscriptionId: string,
): PendingCancellationReturn | null {
  if (pending?.subscriptionId !== subscriptionId) {
    return null;
  }
  const snapshot = pending;
  pending = null;
  return snapshot;
}

export function clearPendingCancellationReturn(subscriptionId: string): void {
  if (pending?.subscriptionId === subscriptionId) {
    pending = null;
  }
}

export function setPendingCancellationStep(
  subscriptionId: string,
  step: CancellationFlowStep,
): void {
  if (pending?.subscriptionId !== subscriptionId) {
    return;
  }
  pending = { ...pending, step, awaitingExternalReturn: false };
}

/** Test helper */
export function resetCancellationFlowForTests(): void {
  pending = null;
}
