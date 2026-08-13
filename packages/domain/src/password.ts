export type PasswordStrengthLevel = 'empty' | 'weak' | 'fair' | 'good' | 'strong';

export interface PasswordStrengthResult {
  level: PasswordStrengthLevel;
  /** 0–4 for UI meter segments */
  score: number;
}

function hasLowercase(value: string): boolean {
  return /[a-z]/.test(value);
}

function hasUppercase(value: string): boolean {
  return /[A-Z]/.test(value);
}

function hasDigit(value: string): boolean {
  return /\d/.test(value);
}

function hasSpecialChar(value: string): boolean {
  return /[^A-Za-z0-9]/.test(value);
}

function countCharacterClasses(value: string): number {
  return [hasLowercase(value), hasUppercase(value), hasDigit(value), hasSpecialChar(value)].filter(
    Boolean,
  ).length;
}

/** Deterministic password strength — UI hint only; API still enforces min length. */
export function assessPasswordStrength(password: string): PasswordStrengthResult {
  const trimmed = password.trim();
  if (!trimmed) {
    return { level: 'empty', score: 0 };
  }

  if (trimmed.length < 8) {
    return { level: 'weak', score: 1 };
  }

  const classes = countCharacterClasses(trimmed);

  if (classes <= 1) {
    return { level: 'weak', score: 1 };
  }
  if (classes === 2) {
    return { level: 'fair', score: 2 };
  }
  if (classes === 3) {
    if (trimmed.length >= 12) {
      return { level: 'strong', score: 4 };
    }
    return { level: 'good', score: 3 };
  }

  return { level: 'strong', score: 4 };
}

export function isPasswordStrongEnoughForRegister(password: string): boolean {
  const { level } = assessPasswordStrength(password);
  return level === 'fair' || level === 'good' || level === 'strong';
}
