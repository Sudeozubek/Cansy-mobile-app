import { describe, expect, it } from 'vitest';
import { loginBodySchema, registerBodySchema } from './auth.js';

describe('registerBodySchema', () => {
  it('accepts valid registration payload', () => {
    const result = registerBodySchema.safeParse({
      email: 'sude@example.com',
      password: 'securepass',
      displayName: 'Sude',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid email', () => {
    const result = registerBodySchema.safeParse({
      email: 'not-an-email',
      password: 'securepass',
    });
    expect(result.success).toBe(false);
  });

  it('rejects short password', () => {
    const result = registerBodySchema.safeParse({
      email: 'sude@example.com',
      password: 'short',
    });
    expect(result.success).toBe(false);
  });
});

describe('loginBodySchema', () => {
  it('requires password', () => {
    const result = loginBodySchema.safeParse({ email: 'sude@example.com' });
    expect(result.success).toBe(false);
  });
});
