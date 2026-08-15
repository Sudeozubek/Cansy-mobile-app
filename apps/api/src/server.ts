import './load-env.js';
import { loadApiEnv } from '@cansy/config';
import { buildApp } from './app.js';
import { startJobWorkers } from './jobs/start-workers.js';

async function main() {
  const env = loadApiEnv();
  const app = await buildApp(env);

  try {
    await app.listen({ port: env.API_PORT, host: env.API_HOST });
    app.log.info(`Cansy API listening on http://${env.API_HOST}:${env.API_PORT}`);
    try {
      await startJobWorkers();
    } catch (error) {
      app.log.error({ err: error }, 'Job workers failed to start — API remains up');
    }
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}

void main();
