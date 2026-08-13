import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { loadApiEnv } from '@cansy/config';
import Fastify from 'fastify';
import { errorHandler } from './plugins/error-handler.js';
import jwtPlugin from './plugins/jwt.js';
import { registerAuthRoutes } from './modules/auth/auth.routes.js';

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

  return app;
}
