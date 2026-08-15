import { describe, expect, it } from 'vitest';
import { LOCAL_DEV_CORS_ORIGINS, loadApiEnv } from './api-env.js';

const baseEnv = {
  DATABASE_URL: 'postgresql://cansy:cansy_dev@localhost:5432/cansy',
  JWT_SECRET: 'test-secret-key-at-least-32-characters-long',
};

describe('loadApiEnv', () => {
  it('parses valid environment', () => {
    const env = loadApiEnv({
      ...baseEnv,
      NODE_ENV: 'production',
      CORS_ORIGINS: 'http://a.com,http://b.com',
    });
    expect(env.API_PORT).toBe(3000);
    expect(env.corsOrigins).toEqual(['http://a.com', 'http://b.com']);
  });

  it('merges local dev CORS origins in development', () => {
    const env = loadApiEnv({
      ...baseEnv,
      NODE_ENV: 'development',
      CORS_ORIGINS: 'http://localhost:8081',
    });
    expect(env.corsOrigins).toContain('http://localhost:8081');
    expect(env.corsOrigins).toContain('http://localhost:5180');
    for (const origin of LOCAL_DEV_CORS_ORIGINS) {
      expect(env.corsOrigins).toContain(origin);
    }
  });

  it('does not merge extra origins in production', () => {
    const env = loadApiEnv({
      ...baseEnv,
      NODE_ENV: 'production',
      CORS_ORIGINS: 'https://cansy.app',
    });
    expect(env.corsOrigins).toEqual(['https://cansy.app']);
  });

  it('throws on missing JWT_SECRET', () => {
    expect(() => loadApiEnv({ DATABASE_URL: baseEnv.DATABASE_URL })).toThrow();
  });
});
