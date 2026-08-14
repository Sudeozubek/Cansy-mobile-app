import type { FastifyInstance } from 'fastify';
import { authenticate } from '../../middleware/authenticate.js';
import { InsightsService } from './insights.service.js';

export async function registerInsightsRoutes(app: FastifyInstance) {
  const insights = new InsightsService();

  app.get('/ai/savings-insights', { preHandler: authenticate }, async (request) => {
    return insights.getSavingsInsights(request.user.sub);
  });
}
