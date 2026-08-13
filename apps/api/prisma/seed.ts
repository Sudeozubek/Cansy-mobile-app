import { PrismaClient } from '@prisma/client';
import { CATALOG_PROVIDERS } from './catalog.js';
import '../src/load-env.js';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log(`Seeding ${CATALOG_PROVIDERS.length} providers…`);

  for (const provider of CATALOG_PROVIDERS) {
    const created = await prisma.subscriptionProvider.upsert({
      where: { slug: provider.slug },
      update: {
        name: provider.name,
        category: provider.category,
        description: provider.description,
        logoUrl: provider.logoUrl,
        isActive: true,
      },
      create: {
        name: provider.name,
        slug: provider.slug,
        category: provider.category,
        description: provider.description,
        logoUrl: provider.logoUrl,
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
    console.log(`  ✓ ${provider.name} (${provider.plans.length} plan)`);
  }

  console.log(`Done. Seeded ${CATALOG_PROVIDERS.length} providers.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
