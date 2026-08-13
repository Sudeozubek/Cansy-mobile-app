import { describe, expect, it } from 'vitest';
import { createRefreshToken, hashRefreshToken, parseDurationToMs } from './tokens.js';

describe('tokens', () => {
  it('creates unique refresh tokens', () => {
    expect(createRefreshToken()).not.toBe(createRefreshToken());
  });

  it('hashes refresh tokens deterministically', () => {
    const token = 'abc';
    expect(hashRefreshToken(token)).toBe(hashRefreshToken(token));
  });

  it('parses duration strings', () => {
    expect(parseDurationToMs('15m')).toBe(900_000);
    expect(parseDurationToMs('30d')).toBe(30 * 86_400_000);
  });
});
