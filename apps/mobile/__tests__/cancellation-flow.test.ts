import type { CancellationDestinationResponse } from '@cansy/shared-types';
import { describe, expect, it, beforeEach } from '@jest/globals';
import {
  clearPendingCancellationReturn,
  consumePendingCancellationReturn,
  markAwaitingCancellationReturn,
  peekPendingCancellationReturn,
  resetCancellationFlowForTests,
  setPendingCancellationStep,
} from '../lib/cancellation-flow';

const sampleCancelData = {
  eventId: 'evt_1',
  destination: {
    type: 'url' as const,
    url: 'https://example.com/cancel',
    instructions: null,
    hint: 'hint',
    buttonLabel: 'Git',
  },
  subscription: {
    id: 'sub_1',
    providerName: 'ChatGPT Plus',
    planName: 'Plus',
    amount: 649.99,
    currency: 'TRY',
    nextRenewalDate: '2026-09-01T00:00:00.000Z',
    daysUntilRenewal: 14,
  },
} satisfies CancellationDestinationResponse;

describe('cancellation-flow', () => {
  beforeEach(() => {
    resetCancellationFlowForTests();
  });

  it('tracks awaiting external return per subscription', () => {
    markAwaitingCancellationReturn('sub_1', sampleCancelData);

    const pending = peekPendingCancellationReturn('sub_1');
    expect(pending?.awaitingExternalReturn).toBe(true);
    expect(pending?.step).toBe('waiting');
  });

  it('ignores peek for other subscriptions', () => {
    markAwaitingCancellationReturn('sub_1', sampleCancelData);
    expect(peekPendingCancellationReturn('sub_2')).toBeNull();
  });

  it('clears pending return on consume', () => {
    markAwaitingCancellationReturn('sub_1', sampleCancelData);
    const consumed = consumePendingCancellationReturn('sub_1');

    expect(consumed?.cancelData.eventId).toBe('evt_1');
    expect(peekPendingCancellationReturn('sub_1')).toBeNull();
  });

  it('updates step when user returns', () => {
    markAwaitingCancellationReturn('sub_1', sampleCancelData);
    setPendingCancellationStep('sub_1', 'confirm');

    const pending = peekPendingCancellationReturn('sub_1');
    expect(pending?.step).toBe('confirm');
    expect(pending?.awaitingExternalReturn).toBe(false);
  });

  it('clears pending for subscription', () => {
    markAwaitingCancellationReturn('sub_1', sampleCancelData);
    clearPendingCancellationReturn('sub_1');
    expect(peekPendingCancellationReturn('sub_1')).toBeNull();
  });
});
