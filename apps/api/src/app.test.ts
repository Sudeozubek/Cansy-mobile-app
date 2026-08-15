import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { loadApiEnv } from '@cansy/config';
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

  it('GET /privacy returns HTML policy', async () => {
    const response = await app.inject({ method: 'GET', url: '/privacy' });
    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toContain('text/html');
    expect(response.body).toContain('Cansy Gizlilik Politikası');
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

  it('GET /admin/dashboard/overview requires authentication', async () => {
    const response = await app.inject({ method: 'GET', url: '/admin/dashboard/overview' });
    expect(response.statusCode).toBe(401);
  });

  it('GET /admin/users/:id/logins requires authentication', async () => {
    const response = await app.inject({ method: 'GET', url: '/admin/users/user-1/logins' });
    expect(response.statusCode).toBe(401);
  });

  it('GET /admin/users/:id/sessions requires authentication', async () => {
    const response = await app.inject({ method: 'GET', url: '/admin/users/user-1/sessions' });
    expect(response.statusCode).toBe(401);
  });

  it('GET /admin/segments requires authentication', async () => {
    const response = await app.inject({ method: 'GET', url: '/admin/segments' });
    expect(response.statusCode).toBe(401);
  });

  it('GET /admin/engagement/screens requires authentication', async () => {
    const response = await app.inject({ method: 'GET', url: '/admin/engagement/screens' });
    expect(response.statusCode).toBe(401);
  });

  it('POST /support/tickets requires authentication', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/support/tickets',
      payload: { subject: 'Test', body: 'Test message body' },
    });
    expect(response.statusCode).toBe(401);
  });

  it('GET /admin/support/tickets requires authentication', async () => {
    const response = await app.inject({ method: 'GET', url: '/admin/support/tickets' });
    expect(response.statusCode).toBe(401);
  });

  it('allows CORS preflight from admin dev origin in development', async () => {
    const devApp = await buildApp(
      loadApiEnv({
        DATABASE_URL: process.env.DATABASE_URL!,
        JWT_SECRET: process.env.JWT_SECRET!,
        NODE_ENV: 'development',
        CORS_ORIGINS: 'http://localhost:8081',
      }),
    );
    await devApp.ready();

    const response = await devApp.inject({
      method: 'OPTIONS',
      url: '/auth/login',
      headers: {
        origin: 'http://localhost:5180',
        'access-control-request-method': 'POST',
        'access-control-request-headers': 'content-type',
      },
    });

    expect(response.statusCode).toBe(204);
    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:5180');

    await devApp.close();
  });

  it('GET /settings/reminders requires authentication', async () => {
    const response = await app.inject({ method: 'GET', url: '/settings/reminders' });
    expect(response.statusCode).toBe(401);
  });

  it('PATCH /settings/reminders validates body when authenticated', async () => {
    const token = app.jwt.sign({ sub: 'user-1', email: 'test@example.com' });
    const response = await app.inject({
      method: 'PATCH',
      url: '/settings/reminders',
      headers: { authorization: `Bearer ${token}` },
      payload: { defaultReminderDaysBefore: 5 },
    });
    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe('VALIDATION_ERROR');
  });

  it('POST /notifications/push-token requires authentication', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/notifications/push-token',
      payload: { expoPushToken: 'ExponentPushToken[abc]', platform: 'ios' },
    });
    expect(response.statusCode).toBe(401);
  });

  it('GET /subscriptions/:id/reminder requires authentication', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/subscriptions/sub-1/reminder',
    });
    expect(response.statusCode).toBe(401);
  });

  it('PATCH /subscriptions/:id/reminder validates body when authenticated', async () => {
    const token = app.jwt.sign({ sub: 'user-1', email: 'test@example.com' });
    const response = await app.inject({
      method: 'PATCH',
      url: '/subscriptions/sub-1/reminder',
      headers: { authorization: `Bearer ${token}` },
      payload: { daysBefore: 2, enabled: true },
    });
    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe('VALIDATION_ERROR');
  });
});
