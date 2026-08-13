import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from './app.js';

describe('API integration', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health returns ok', async () => {
    const response = await app.inject({ method: 'GET', url: '/health' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ status: 'ok' });
  });

  it('POST /auth/register validates body', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: 'bad', password: '123' },
    });
    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe('VALIDATION_ERROR');
  });

  it('GET /me requires authentication', async () => {
    const response = await app.inject({ method: 'GET', url: '/me' });
    expect(response.statusCode).toBe(401);
  });

  it('DELETE /me requires authentication', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: '/me',
      payload: { password: 'testpass' },
    });
    expect(response.statusCode).toBe(401);
  });

  it('GET /providers requires authentication', async () => {
    const response = await app.inject({ method: 'GET', url: '/providers' });
    expect(response.statusCode).toBe(401);
  });

  it('GET /dashboard requires authentication', async () => {
    const response = await app.inject({ method: 'GET', url: '/dashboard' });
    expect(response.statusCode).toBe(401);
  });

  it('POST /analytics/events requires authentication', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/analytics/events',
      payload: {
        events: [{ event: 'screen_view', screen: '/home' }],
      },
    });
    expect(response.statusCode).toBe(401);
  });
});
