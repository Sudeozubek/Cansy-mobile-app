import { describe, expect, it } from 'vitest';
import { deleteMeBodySchema, loginBodySchema, registerBodySchema } from './auth.js';

describe('registerBodySchema', () => {
  it('accepts valid registration payload', () => {
    const result = registerBodySchema.safeParse({
      email: 'sude@example.com',
      password: 'securepass',
      firstName: 'Sude',
    lastName: 'Özübek',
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

  it('rejects names with digits', () => {
    const result = registerBodySchema.safeParse({
      email: 'sude@example.com',
      password: 'securepass',
      firstName: 'Sude123',
      lastName: 'Özübek',
    });
    expect(result.success).toBe(false);
  });

  it('accepts Turkish letters in names', () => {
    const result = registerBodySchema.safeParse({
      email: 'sude@example.com',
      password: 'securepass',
      firstName: 'İbrahim',
      lastName: 'Öztürk',
    });
    expect(result.success).toBe(true);
  });
});

describe('loginBodySchema', () => {
  it('requires password', () => {
    const result = loginBodySchema.safeParse({ email: 'sude@example.com' });
    expect(result.success).toBe(false);
  });
});

describe('deleteMeBodySchema', () => {
  it('requires password', () => {
    const result = deleteMeBodySchema.safeParse({});
    expect(result.success).toBe(false);
  });
});
