import type { BillingCycle, CancellationMethod } from '@cansy/shared-types';
import { roundMoney } from './money.js';

export type CancellationDestinationType = 'url' | 'app_store' | 'google_play' | 'instructions';

export interface CancellationDestination {
  type: CancellationDestinationType;
  url: string | null;
  instructions: string | null;
  hint: string;
  buttonLabel: string;
}

const APP_STORE_SUBSCRIPTIONS_URL = 'https://apps.apple.com/account/subscriptions';
const GOOGLE_PLAY_SUBSCRIPTIONS_URL = 'https://play.google.com/store/account/subscriptions';

export function resolveCancellationDestination(input: {
  method: CancellationMethod;
  url: string | null;
  instructions: string | null;
  providerName: string;
}): CancellationDestination {
  switch (input.method) {
    case 'app_store':
      return {
        type: 'app_store',
        url: APP_STORE_SUBSCRIPTIONS_URL,
        instructions:
          input.instructions ??
          `${input.providerName} aboneliğini App Store → Abonelikler üzerinden iptal edebilirsin.`,
        hint: 'App Store aboneliklerine yönlendirileceksin.',
        buttonLabel: 'App Store’a git',
      };
    case 'google_play':
      return {
        type: 'google_play',
        url: GOOGLE_PLAY_SUBSCRIPTIONS_URL,
        instructions:
          input.instructions ??
          `${input.providerName} aboneliğini Google Play → Abonelikler üzerinden iptal edebilirsin.`,
        hint: 'Google Play aboneliklerine yönlendirileceksin.',
        buttonLabel: 'Google Play’e git',
      };
    case 'direct_url':
    case 'website':
      return {
        type: 'url',
        url: input.url,
        instructions: input.instructions,
        hint: input.url
          ? 'İptal sayfasına yönlendirileceksin.'
          : 'İptal bağlantısı bulunamadı — sağlayıcı sitesini kontrol et.',
        buttonLabel: 'İptal sayfasına git',
      };
    case 'support':
    case 'manual_instruction':
      return {
        type: 'instructions',
        url: null,
        instructions:
          input.instructions ??
          `${input.providerName} için iptal adımlarını sağlayıcının destek sayfasından takip et.`,
        hint: 'Manuel iptal talimatları',
        buttonLabel: 'Talimatları gör',
      };
  }
}

/**
 * Confirmed savings = one avoided billing charge (next renewal), not annualized.
 * ChatGPT Plus ₺649,99/ay → ₺649,99; yıllık plan → yıllık tutar.
 */
export function calculateConfirmedSavings(amount: number, _cycle: BillingCycle): number {
  return roundMoney(amount);
}

/** Months covered by a single billing charge (for SavingsEvent.periodMonths). */
export function savingsPeriodMonths(cycle: BillingCycle): number {
  switch (cycle) {
    case 'weekly':
      return 1;
    case 'monthly':
      return 1;
    case 'quarterly':
      return 3;
    case 'yearly':
      return 12;
  }
}
