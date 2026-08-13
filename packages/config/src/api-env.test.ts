import { describe, expect, it } from 'vitest';
import { loadApiEnv } from './api-env.js';

const baseEnv = {
  DATABASE_URL: 'postgresql://cansy:cansy_dev@localhost:5432/cansy',
  JWT_SECRET: 'test-secret-key-at-least-32-characters-long',
};

describe('loadApiEnv', () => {
  it('parses valid environment', () => {
    const env = loadApiEnv({ ...baseEnv, CORS_ORIGINS: 'http://a.com,http://b.com' });
    expect(env.API_PORT).toBe(3000);
    expect(env.corsOrigins).toEqual(['http://a.com', 'http://b.com']);
  });

  it('throws on missing JWT_SECRET', () => {
    expect(() => loadApiEnv({ DATABASE_URL: baseEnv.DATABASE_URL })).toThrow();
  });
});
