import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { AUTH_TOKEN_COOKIE } from '@/lib/auth-session';
import { isJwtExpired, isJwtValid } from '@/lib/jwt-utils';

const PUBLIC_PATHS = new Set([
  '/',
  '/login',
  '/register',
  '/forgot-password',
  '/forgot-password/sent',
  '/reset-password',
  '/login/google',
  '/danh-cho-ai',
  '/tich-hop',
  '/demo',
]);

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.has(pathname)) return true;
  if (pathname.startsWith('/api/auth')) return true;
  if (pathname.startsWith('/_next')) return true;
  if (pathname.startsWith('/brand')) return true;
  if (pathname === '/favicon.ico') return true;
  return false;
}

function readToken(request: NextRequest): string | null {
  const cookieToken = request.cookies.get(AUTH_TOKEN_COOKIE)?.value;
  if (cookieToken) return decodeURIComponent(cookieToken);
  return null;
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = readToken(request);
  const hasValidToken = token ? isJwtValid(token) : false;
  const hasExpiredToken = token ? isJwtExpired(token) : false;

  if (pathname === '/login' && hasValidToken) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  if (!token || hasExpiredToken) {
    const loginUrl = new URL('/login', request.url);
    if (hasExpiredToken) {
      loginUrl.searchParams.set('expired', 'true');
    } else {
      const redirectTarget = `${pathname}${search}`;
      loginUrl.searchParams.set('redirect', redirectTarget);
    }
    const response = NextResponse.redirect(loginUrl);
    if (hasExpiredToken) {
      response.cookies.set(AUTH_TOKEN_COOKIE, '', { path: '/', maxAge: 0 });
    }
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)$).*)'],
};
