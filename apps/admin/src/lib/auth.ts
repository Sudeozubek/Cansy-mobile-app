const ACCESS_TOKEN_KEY = 'cansy.admin.accessToken';
const REFRESH_TOKEN_KEY = 'cansy.admin.refreshToken';

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setTokens(accessToken: string, refreshToken: string): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export function clearSession(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

/** @deprecated Use setTokens */
export function setAccessToken(token: string): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

/** @deprecated Use clearSession */
export function clearAccessToken(): void {
  clearSession();
}

export function isAuthenticated(): boolean {
  return Boolean(getAccessToken() || getRefreshToken());
}
