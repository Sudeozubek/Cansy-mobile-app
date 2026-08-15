import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { loadApiEnv } from '@cansy/config';
import { registerNotificationRoutes } from './modules/notifications/notifications.routes.js';
import Fastify from 'fastify';
import { errorHandler } from './plugins/error-handler.js';
import jwtPlugin from './plugins/jwt.js';
import { registerAuthRoutes } from './modules/auth/auth.routes.js';
import { registerCancellationRoutes } from './modules/cancellation/cancellation.routes.js';
import { registerDashboardRoutes } from './modules/dashboard/dashboard.routes.js';
import { registerImportRoutes } from './modules/import/import.routes.js';
import { registerAnalyticsRoutes } from './modules/analytics/analytics.routes.js';
import { registerProviderRoutes } from './modules/providers/providers.routes.js';
import { registerLegalRoutes } from './modules/legal/legal.routes.js';
import { registerSubscriptionRoutes } from './modules/subscriptions/subscriptions.routes.js';
import { registerAdminRoutes } from './modules/admin/admin.routes.js';
import { registerSupportRoutes } from './modules/support/support.routes.js';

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

  app.get('/health/ai', async () => {
    const { getAIRouterStatus } = await import('./lib/ai.js');
    return {
      status: 'ok' as const,
      providers: getAIRouterStatus(env),
    };
  });

  await registerLegalRoutes(app);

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
    await registerNotificationRoutes(apiScope, env.DATABASE_URL);
    await registerImportRoutes(apiScope);
    const { registerInsightsRoutes } = await import('./modules/ai/insights.routes.js');
    await registerInsightsRoutes(apiScope);
    await registerAnalyticsRoutes(apiScope);
    await registerSupportRoutes(apiScope);
    await registerAdminRoutes(apiScope);
  });

  return app;
}
