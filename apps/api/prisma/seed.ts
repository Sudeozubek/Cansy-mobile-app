import type { ProviderCategory } from '@cansy/shared-types';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface SeedPlan {
  name: string;
  defaultAmount: number;
  billingCycle: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  cancellationMethod: 'website' | 'app_store' | 'google_play' | 'direct_url';
  cancellationUrl?: string;
}

interface SeedProvider {
  name: string;
  slug: string;
  category: ProviderCategory;
  description: string;
  plans: SeedPlan[];
}

const providers: SeedProvider[] = [
  {
    name: 'Netflix',
    slug: 'netflix',
    category: 'Streaming',
    description: 'Film ve dizi platformu',
    plans: [
      {
        name: 'Standart',
        defaultAmount: 229.99,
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
    plans: [
      {
        name: 'Premium Bireysel',
        defaultAmount: 59.99,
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
    plans: [
      {
        name: 'Bireysel',
        defaultAmount: 79.99,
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
    plans: [
      {
        name: 'Standart',
        defaultAmount: 149.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.disneyplus.com/commerce/subscription',
      },
    ],
  },
  {
    name: 'ChatGPT Plus',
    slug: 'chatgpt-plus',
    category: 'AI',
    description: 'OpenAI yapay zeka asistanı',
    plans: [
      {
        name: 'Plus',
        defaultAmount: 649.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://chat.openai.com/#settings/Account',
      },
    ],
  },
  {
    name: 'Canva Pro',
    slug: 'canva-pro',
    category: 'Design',
    description: 'Tasarım ve görsel düzenleme',
    plans: [
      {
        name: 'Pro',
        defaultAmount: 299.99,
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
    plans: [
      {
        name: '200 GB',
        defaultAmount: 39.99,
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
    plans: [
      {
        name: 'Personal',
        defaultAmount: 199.99,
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
    plans: [
      {
        name: 'Plus',
        defaultAmount: 199.99,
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
    plans: [
      {
        name: 'Standart',
        defaultAmount: 149.99,
        billingCycle: 'monthly',
        cancellationMethod: 'website',
        cancellationUrl: 'https://www.exxen.com/tr/account',
      },
    ],
  },
];

async function main(): Promise<void> {
  for (const provider of providers) {
    const created = await prisma.subscriptionProvider.upsert({
      where: { slug: provider.slug },
      update: {
        name: provider.name,
        category: provider.category,
        description: provider.description,
        isActive: true,
      },
      create: {
        name: provider.name,
        slug: provider.slug,
        category: provider.category,
        description: provider.description,
        isActive: true,
      },
    });

    for (const plan of provider.plans) {
      const existing = await prisma.subscriptionPlan.findFirst({
        where: { providerId: created.id, name: plan.name },
      });

      if (existing) {
        await prisma.subscriptionPlan.update({
          where: { id: existing.id },
          data: {
            defaultAmount: plan.defaultAmount,
            billingCycle: plan.billingCycle,
            cancellationMethod: plan.cancellationMethod,
            cancellationUrl: plan.cancellationUrl ?? null,
          },
        });
      } else {
        await prisma.subscriptionPlan.create({
          data: {
            providerId: created.id,
            name: plan.name,
            defaultAmount: plan.defaultAmount,
            defaultCurrency: 'TRY',
            billingCycle: plan.billingCycle,
            cancellationMethod: plan.cancellationMethod,
            cancellationUrl: plan.cancellationUrl ?? null,
          },
        });
      }
    }
  }

  console.log(`Seeded ${providers.length} providers`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
