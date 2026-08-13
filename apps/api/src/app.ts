import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { loadApiEnv } from '@cansy/config';
import Fastify from 'fastify';
import { errorHandler } from './plugins/error-handler.js';
import jwtPlugin from './plugins/jwt.js';
import { registerAuthRoutes } from './modules/auth/auth.routes.js';
import { registerCancellationRoutes } from './modules/cancellation/cancellation.routes.js';
import { registerDashboardRoutes } from './modules/dashboard/dashboard.routes.js';
import { registerProviderRoutes } from './modules/providers/providers.routes.js';
import { registerSubscriptionRoutes } from './modules/subscriptions/subscriptions.routes.js';

export async function buildApp(env = loadApiEnv()) {
  const app = Fastify({
    logger: env.NODE_ENV !== 'test',
  });

  app.setErrorHandler(errorHandler);

  await app.register(cors, {
    origin: env.corsOrigins,
    credentials: true,
  });

  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  await app.register(jwtPlugin, { env });

  app.get('/health', async () => ({
    status: 'ok' as const,
    version: '0.1.0',
    timestamp: new Date().toISOString(),
  }));

  await app.register(
    async (authScope) => {
      await authScope.register(rateLimit, {
        max: 20,
        timeWindow: '1 minute',
      });
      await registerAuthRoutes(authScope, env.JWT_REFRESH_EXPIRES_IN);
    },
    { prefix: '/' },
  );

  await app.register(async (apiScope) => {
    await registerProviderRoutes(apiScope);
    await registerSubscriptionRoutes(apiScope);
    await registerCancellationRoutes(apiScope);
    await registerDashboardRoutes(apiScope);
  });

  return app;
}
