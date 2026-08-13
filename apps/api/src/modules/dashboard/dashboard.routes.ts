import type { FastifyInstance } from 'fastify';
import { authenticate } from '../../middleware/authenticate.js';
import { DashboardService } from './dashboard.service.js';

export async function registerDashboardRoutes(app: FastifyInstance): Promise<void> {
  const service = new DashboardService();

  app.get('/dashboard', { preHandler: authenticate }, async (request) => {
    return service.get(request.user.sub);
  });
}
