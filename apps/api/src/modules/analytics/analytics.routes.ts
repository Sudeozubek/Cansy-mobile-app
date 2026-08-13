import { analyticsEventsBodySchema } from '@cansy/validation';
import type { FastifyInstance } from 'fastify';
import { authenticate } from '../../middleware/authenticate.js';
import { AnalyticsService } from './analytics.service.js';

export async function registerAnalyticsRoutes(app: FastifyInstance): Promise<void> {
  const analyticsService = new AnalyticsService();

  app.post('/analytics/events', { preHandler: authenticate }, async (request) => {
    const body = analyticsEventsBodySchema.parse(request.body);
    return analyticsService.ingestEvents(request.user.sub, body);
  });
}
