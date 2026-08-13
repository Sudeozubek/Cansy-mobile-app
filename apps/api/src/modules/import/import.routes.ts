import multipart from '@fastify/multipart';
import type { FastifyInstance } from 'fastify';
import { confirmImportBodySchema } from '@cansy/validation';
import { loadApiEnv } from '@cansy/config';
import { authenticate } from '../../middleware/authenticate.js';
import { ImportService } from './import.service.js';

export async function registerImportRoutes(app: FastifyInstance): Promise<void> {
  const env = loadApiEnv();
  const service = new ImportService();

  await app.register(multipart, {
    limits: {
      fileSize: env.UPLOAD_MAX_SIZE_MB * 1024 * 1024,
      files: 1,
    },
  });

  app.post('/import/pdf', { preHandler: authenticate }, async (request, reply) => {
    const file = await request.file();
    if (!file) {
      return reply.status(400).send({
        error: { code: 'VALIDATION_ERROR', message: 'PDF dosyası gerekli.' },
      });
    }

    const buffer = await file.toBuffer();
    const result = await service.processPdf(request.user.sub, buffer);
    return reply.status(201).send(result);
  });

  app.post('/import/image', { preHandler: authenticate }, async (request, reply) => {
    const file = await request.file();
    if (!file) {
      return reply.status(400).send({
        error: { code: 'VALIDATION_ERROR', message: 'Görüntü dosyası gerekli.' },
      });
    }

    const buffer = await file.toBuffer();
    const mimeType = file.mimetype || 'image/jpeg';
    const result = await service.processImage(request.user.sub, buffer, mimeType);
    return reply.status(201).send(result);
  });

  app.get('/import/:id', { preHandler: authenticate }, async (request) => {
    const { id } = request.params as { id: string };
    return service.getJob(request.user.sub, id);
  });

  app.post('/import/:id/confirm', { preHandler: authenticate }, async (request) => {
    const { id } = request.params as { id: string };
    const body = confirmImportBodySchema.parse(request.body);
    return service.confirm(request.user.sub, id, body);
  });
}
