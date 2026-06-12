import { routes } from '@/config/routes';

export function getPageIdFromPathname(pathname: string): string {
  const normalized = pathname.replace(/\/$/, '') || '/';
  const match = routes.find((r) => r.route === normalized);
  return match?.id ?? 'dashboard';
}

export function routeToAppPath(route: string): string {
  if (route === '/') return '/';
  return route.replace(/^\//, '');
}
