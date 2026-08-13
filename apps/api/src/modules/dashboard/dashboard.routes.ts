import type { FastifyInstance } from 'fastify';
import { authenticate } from '../../middleware/authenticate.js';
import { DashboardService } from './dashboard.service.js';

export async function registerDashboardRoutes(app: FastifyInstance): Promise<void> {
  const service = new DashboardService();

  app.get('/dashboard', { preHandler: authenticate }, async (request) => {
    return service.get(request.user.sub);
  });

  app.get('/dashboard/renewals', { preHandler: authenticate }, async (request) => {
    return service.getRenewals(request.user.sub);
  });

  app.get('/dashboard/score', { preHandler: authenticate }, async (request) => {
    return service.getScore(request.user.sub);
  });
}
