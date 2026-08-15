import PgBoss from 'pg-boss';

let bossInstance: PgBoss | null = null;

export const RENEWAL_REMINDER_JOB = 'renewal-reminder';
export const ENGAGEMENT_TIER_JOB = 'engagement-tier-recompute';

export async function getBoss(connectionString: string): Promise<PgBoss> {
  if (!bossInstance) {
    const directUrl = process.env.DIRECT_URL ?? connectionString;
    bossInstance = new PgBoss({
      connectionString: directUrl,
      schema: 'pgboss',
    });
    await bossInstance.start();
  }
  return bossInstance;
}

export async function stopBoss(): Promise<void> {
  if (bossInstance) {
    await bossInstance.stop();
    bossInstance = null;
  }
}
