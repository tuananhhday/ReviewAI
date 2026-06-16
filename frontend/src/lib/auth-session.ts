import { jwtCookieMaxAgeSeconds } from '@/lib/jwt-utils';

export const AUTH_SESSION_KEY = 'reviewai-auth';
export const AUTH_TOKEN_COOKIE = 'reviewai-auth-token';

export interface AuthSession {
  accessToken: string;
  email: string;
  fullName?: string;
  role?: string;
}

export function getAuthSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    return typeof parsed.accessToken === 'string' && parsed.accessToken.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function writeAuthCookie(accessToken: string): void {
  if (typeof document === 'undefined') return;
  const maxAge = jwtCookieMaxAgeSeconds(accessToken);
  const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${AUTH_TOKEN_COOKIE}=${encodeURIComponent(accessToken)}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
}

function clearAuthCookie(): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${AUTH_TOKEN_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}

export function saveAuthSession(session: AuthSession): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
  writeAuthCookie(session.accessToken);
}

export function clearAuthSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(AUTH_SESSION_KEY);
  clearAuthCookie();
}

export function getAccessToken(): string | null {
  return getAuthSession()?.accessToken ?? null;
}
