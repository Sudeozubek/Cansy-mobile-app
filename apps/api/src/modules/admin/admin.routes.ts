import type { FastifyInstance } from 'fastify';
import { adminAuditLogQuerySchema, adminUsersQuerySchema } from '@cansy/validation';
import { assertAdminActor, requireAdmin, requireAdminOnly } from '../../middleware/require-admin.js';
import { AdminService } from './admin.service.js';

export async function registerAdminRoutes(app: FastifyInstance): Promise<void> {
  const service = new AdminService();

  app.get('/admin/session', { preHandler: requireAdmin }, async (request) => {
    return service.getSession(assertAdminActor(request));
  });

  app.get('/admin/dashboard/overview', { preHandler: requireAdmin }, async () => {
    return service.getDashboardOverview();
  });

  app.get('/admin/users', { preHandler: requireAdmin }, async (request) => {
    const query = adminUsersQuerySchema.parse(request.query);
    return service.listUsers(query);
  });

  app.get('/admin/users/:id', { preHandler: requireAdmin }, async (request) => {
    const { id } = request.params as { id: string };
    return service.getUser(id);
  });

  app.post('/admin/users/:id/suspend', { preHandler: requireAdminOnly }, async (request) => {
    const { id } = request.params as { id: string };
    return service.suspendUser(assertAdminActor(request), id);
  });

  app.post('/admin/users/:id/unsuspend', { preHandler: requireAdminOnly }, async (request) => {
    const { id } = request.params as { id: string };
    return service.unsuspendUser(assertAdminActor(request), id);
  });

  app.post('/admin/users/:id/restore', { preHandler: requireAdminOnly }, async (request) => {
    const { id } = request.params as { id: string };
    return service.restoreUser(assertAdminActor(request), id);
  });

  app.post('/admin/users/:id/reset-onboarding', { preHandler: requireAdminOnly }, async (request) => {
    const { id } = request.params as { id: string };
    return service.resetOnboarding(assertAdminActor(request), id);
  });

  app.delete('/admin/users/:id', { preHandler: requireAdminOnly }, async (request, reply) => {
    const { id } = request.params as { id: string };
    await service.softDeleteUser(assertAdminActor(request), id);
    return reply.status(204).send();
  });

  app.get('/admin/audit-log', { preHandler: requireAdmin }, async (request) => {
    const query = adminAuditLogQuerySchema.parse(request.query);
    return service.listAuditLog(query);
  });
}
