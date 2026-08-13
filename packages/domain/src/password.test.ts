import { describe, expect, it } from 'vitest';
import {
  assessPasswordStrength,
  isPasswordStrongEnoughForRegister,
} from './password.js';

describe('assessPasswordStrength', () => {
  it('returns empty for blank input', () => {
    expect(assessPasswordStrength('')).toEqual({ level: 'empty', score: 0 });
  });

  it('marks short simple passwords as weak', () => {
    expect(assessPasswordStrength('1234567').level).toBe('weak');
    expect(assessPasswordStrength('abcdefgh').level).toBe('weak');
  });

  it('marks mixed 8+ char passwords as at least fair', () => {
    expect(assessPasswordStrength('abcdefgh1').level).toBe('fair');
  });

  it('marks complex passwords as good or strong', () => {
    expect(assessPasswordStrength('Sude1234').level).toBe('good');
    expect(assessPasswordStrength('Sude1234!').level).toBe('strong');
  });
});

describe('isPasswordStrongEnoughForRegister', () => {
  it('rejects weak passwords', () => {
    expect(isPasswordStrongEnoughForRegister('password')).toBe(false);
  });

  it('accepts fair+ passwords', () => {
    expect(isPasswordStrongEnoughForRegister('abcdefgh1')).toBe(true);
  });
});
