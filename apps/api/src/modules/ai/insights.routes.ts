import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { authenticate } from '../../middleware/authenticate.js';
import { parseInsightLocale } from './insights-locale.js';
import { InsightsService } from './insights.service.js';

const savingsInsightsQuerySchema = z.object({
  locale: z.enum(['tr', 'en']).optional(),
});

export async function registerInsightsRoutes(app: FastifyInstance) {
  const insights = new InsightsService();

  app.get('/ai/savings-insights', { preHandler: authenticate }, async (request) => {
    const query = savingsInsightsQuerySchema.parse(request.query);
    const locale = parseInsightLocale(query.locale);
    return insights.getSavingsInsights(request.user.sub, locale);
  });
}
