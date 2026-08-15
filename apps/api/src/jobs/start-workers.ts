import { loadApiEnv } from '@cansy/config';
import { getBoss } from './boss.js';
import { startEngagementTierWorker } from './engagement-tier.job.js';
import { getReminderService } from '../modules/reminders/reminder.service.js';

export async function startJobWorkers(): Promise<void> {
  const env = loadApiEnv();
  if (env.NODE_ENV === 'test') return;

  const boss = await getBoss(env.DATABASE_URL);
  const reminders = getReminderService(env.DATABASE_URL);
  await reminders.startWorker(boss);
  await startEngagementTierWorker(boss);
}
