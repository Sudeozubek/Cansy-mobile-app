import type { ProviderCategory } from '@cansy/shared-types';
import { getCatalogLogoUrl } from '@cansy/config';

export interface CatalogPlan {
  name: string;
  defaultAmount: number;
  billingCycle: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  cancellationMethod: 'website' | 'app_store' | 'google_play' | 'direct_url';
  cancellationUrl?: string;
}

export interface CatalogProvider {
  name: string;
  slug: string;
  category: ProviderCategory;
  description: string;
  logoUrl: string;
  plans: CatalogPlan[];
}

/** Turkey list prices (TRY) — verify on provider sites when prices change. */
export const CATALOG_PROVIDERS: CatalogProvider[] = [
  {
    name: 'Netflix',
    slug: 'netflix',
    category: 'Streaming',
    description: 'Film ve dizi platformu',
    logoUrl: getCatalogLogoUrl('netflix'),
    plans: [
      {
        name: 'Temel',
        defaultAmount: 189.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.netflix.com/cancelplan',
      },
      {
        name: 'Standart',
        defaultAmount: 289.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.netflix.com/cancelplan',
      },
      {
        name: 'Premium',
        defaultAmount: 379.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.netflix.com/cancelplan',
      },
    ],
  },
  {
    name: 'Spotify',
    slug: 'spotify',
    category: 'Music',
    description: 'Müzik streaming',
    logoUrl: getCatalogLogoUrl('spotify'),
    plans: [
      {
        name: 'Premium Öğrenci',
        defaultAmount: 55,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.spotify.com/account/subscription/',
      },
      {
        name: 'Premium Bireysel',
        defaultAmount: 99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.spotify.com/account/subscription/',
      },
      {
        name: 'Premium Duo',
        defaultAmount: 135,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.spotify.com/account/subscription/',
      },
      {
        name: 'Premium Aile',
        defaultAmount: 165,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.spotify.com/account/subscription/',
      },
    ],
  },
  {
    name: 'YouTube Premium',
    slug: 'youtube-premium',
    category: 'Streaming',
    description: 'Reklamsız video ve müzik',
    logoUrl: getCatalogLogoUrl('youtube-premium'),
    plans: [
      {
        name: 'Öğrenci',
        defaultAmount: 79.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.youtube.com/paid_memberships',
      },
      {
        name: 'Lite',
        defaultAmount: 79.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.youtube.com/paid_memberships',
      },
      {
        name: 'Bireysel',
        defaultAmount: 119.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.youtube.com/paid_memberships',
      },
      {
        name: 'Aile',
        defaultAmount: 239.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.youtube.com/paid_memberships',
      },
    ],
  },
  {
    name: 'Disney+',
    slug: 'disney-plus',
    category: 'Streaming',
    description: 'Disney, Marvel, Star Wars içerikleri',
    logoUrl: getCatalogLogoUrl('disney-plus'),
    plans: [
      {
        name: 'Reklamlı',
        defaultAmount: 249.9,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.disneyplus.com/commerce/subscription',
      },
      {
        name: 'Reklamsız',
        defaultAmount: 449.9,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.disneyplus.com/commerce/subscription',
      },
    ],
  },
  {
    name: 'ChatGPT',
    slug: 'chatgpt-plus',
    category: 'AI',
    description: 'OpenAI yapay zeka asistanı',
    logoUrl: getCatalogLogoUrl('chatgpt-plus'),
    plans: [
      {
        name: 'Go',
        defaultAmount: 249.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://chat.openai.com/#settings/Account',
      },
      {
        name: 'Plus',
        defaultAmount: 999.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://chat.openai.com/#settings/Account',
      },
      {
        name: 'Pro',
        defaultAmount: 9999.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://chat.openai.com/#settings/Account',
      },
    ],
  },
  {
    name: 'Canva',
    slug: 'canva-pro',
    category: 'Design',
    description: 'Tasarım ve görsel düzenleme',
    logoUrl: getCatalogLogoUrl('canva-pro'),
    plans: [
      {
        name: 'Pro',
        defaultAmount: 240,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.canva.com/settings/billing-and-teams',
      },
      {
        name: 'Business',
        defaultAmount: 340,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.canva.com/settings/billing-and-teams',
      },
    ],
  },
  {
    name: 'iCloud+',
    slug: 'icloud-plus',
    category: 'Cloud',
    description: 'Apple bulut depolama',
    logoUrl: getCatalogLogoUrl('icloud-plus'),
    plans: [
      {
        name: '50 GB',
        defaultAmount: 49.99,
        billingCycle: 'monthly',
        cancellationMethod: 'app_store',
      },
      {
        name: '200 GB',
        defaultAmount: 169.99,
        billingCycle: 'monthly',
        cancellationMethod: 'app_store',
      },
      {
        name: '2 TB',
        defaultAmount: 549.99,
        billingCycle: 'monthly',
        cancellationMethod: 'app_store',
      },
      {
        name: '6 TB',
        defaultAmount: 1699.99,
        billingCycle: 'monthly',
        cancellationMethod: 'app_store',
      },
      {
        name: '12 TB',
        defaultAmount: 3399.99,
        billingCycle: 'monthly',
        cancellationMethod: 'app_store',
      },
    ],
  },
  {
    name: 'Microsoft 365',
    slug: 'microsoft-365',
    category: 'Productivity',
    description: 'Office uygulamaları ve bulut',
    logoUrl: getCatalogLogoUrl('microsoft-365'),
    plans: [
      {
        name: 'Bireysel',
        defaultAmount: 329.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://account.microsoft.com/services',
      },
      {
        name: 'Aile',
        defaultAmount: 409.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://account.microsoft.com/services',
      },
      {
        name: 'Premium',
        defaultAmount: 719.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://account.microsoft.com/services',
      },
    ],
  },
  {
    name: 'Notion',
    slug: 'notion',
    category: 'Productivity',
    description: 'Not alma ve proje yönetimi',
    logoUrl: getCatalogLogoUrl('notion'),
    plans: [
      {
        name: 'Plus',
        defaultAmount: 399.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.notion.so/help/cancel-subscription',
      },
      {
        name: 'Business',
        defaultAmount: 799.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.notion.so/help/cancel-subscription',
      },
    ],
  },
  {
    name: 'Exxen',
    slug: 'exxen',
    category: 'Streaming',
    description: 'Türk yapım içerik platformu',
    logoUrl: getCatalogLogoUrl('exxen'),
    plans: [
      {
        name: 'Reklamlı',
        defaultAmount: 275,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.exxen.com/tr/account',
      },
      {
        name: 'Reklamsız',
        defaultAmount: 388,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.exxen.com/tr/account',
      },
      {
        name: 'ExxenSpor Reklamlı',
        defaultAmount: 486,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.exxen.com/tr/account',
      },
      {
        name: 'ExxenSpor Reklamsız',
        defaultAmount: 599,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.exxen.com/tr/account',
      },
    ],
  },
];
