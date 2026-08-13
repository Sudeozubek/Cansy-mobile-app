/** Unicode letters plus spaces, hyphens, apostrophes — no digits or symbols. */
export const PERSON_NAME_PATTERN = /^[\p{L}][\p{L}\s'-]*$/u;

export function sanitizePersonNameInput(value: string): string {
  return value.replace(/[^\p{L}\s'-]/gu, '');
}
