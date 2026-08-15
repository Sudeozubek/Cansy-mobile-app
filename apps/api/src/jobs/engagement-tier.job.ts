import type PgBoss from 'pg-boss';
import { ENGAGEMENT_TIER_JOB } from './boss.js';
import { getEngagementTierService } from '../modules/engagement/engagement-tier.service.js';

const DAILY_CRON = '0 3 * * *';

export async function startEngagementTierWorker(boss: PgBoss): Promise<void> {
  await boss.createQueue(ENGAGEMENT_TIER_JOB);

  await boss.work(ENGAGEMENT_TIER_JOB, async () => {
    return getEngagementTierService().recomputeAll();
  });

  await boss.schedule(ENGAGEMENT_TIER_JOB, DAILY_CRON, {}, { tz: 'Europe/Istanbul' });
}
