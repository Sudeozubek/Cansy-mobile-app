import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { FastifyInstance } from 'fastify';

const PRIVACY_HTML_PATH = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../static/privacy.html',
);

let privacyHtmlCache: string | null = null;

async function loadPrivacyHtml(): Promise<string> {
  if (privacyHtmlCache) return privacyHtmlCache;
  privacyHtmlCache = await readFile(PRIVACY_HTML_PATH, 'utf8');
  return privacyHtmlCache;
}

export async function registerLegalRoutes(app: FastifyInstance): Promise<void> {
  app.get('/privacy', async (_request, reply) => {
    const html = await loadPrivacyHtml();
    return reply.type('text/html; charset=utf-8').send(html);
  });
}
