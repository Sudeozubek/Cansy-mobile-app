export interface UserNameFields {
  firstName: string | null;
  lastName: string | null;
  email: string;
}

/** Dashboard greeting — first name only (e.g. "Merhaba, Sude"). */
export function getUserGreetingName(user: UserNameFields): string {
  const first = user.firstName?.trim();
  if (first) return first;
  return user.email.split('@')[0] ?? '';
}

export function getUserFullName(user: UserNameFields): string {
  return [user.firstName?.trim(), user.lastName?.trim()].filter(Boolean).join(' ');
}
