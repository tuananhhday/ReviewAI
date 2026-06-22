export const NAV_ICON_ROUTES: Record<string, string> = {
  dashboard: '/dashboard',
  rate_review: '/reviews',
  psychology: '/ai-analysis',
  report_problem: '/recurring-issues',
  trending_up: '/trends',
  compare_arrows: '/competitor',
  priority_high: '/priorities',
  settings: '/settings',
  group: '/users',
  person_add: '/users/new',
  hub: '/integrations',
  description: '/reports',
  analytics: '/reports',
  history: '/reports',
  link: '/integrations',
  leaderboard: '/',
  notifications_active: '/alerts',
  auto_awesome: '/reviews/reply',
  picture_as_pdf: '/reports/export-pdf',
  smart_toy: '/ai-assistant',
};

const TEXT_LINK_ROUTES: [RegExp, string][] = [
  [/^dashboard$/i, '/dashboard'],
  [/^demo$/i, '/demo'],
  [/^reviewai$/i, '/'],
  [/^tích hợp$/i, '/integrations'],
  [/^báo cáo$/i, '/reports'],
  [/^lịch sử báo cáo$/i, '/reports'],
];

function iconRouteFromElement(el: Element): string | null {
  for (const [icon, route] of Object.entries(NAV_ICON_ROUTES)) {
    if (el.querySelector(`[data-icon="${icon}"]`)) return route;
  }
  return null;
}

export function resolveRouteFromAnchor(anchor: HTMLAnchorElement): string | null {
  const href = anchor.getAttribute('href') ?? '';

  if (href.startsWith('http') || href.startsWith('mailto:')) return null;
  if (href.startsWith('/') && href.length > 1) return href;
  if (href.startsWith('#/')) return href.slice(1);

  const iconRoute = iconRouteFromElement(anchor);
  if (iconRoute) return iconRoute;

  const text = anchor.textContent?.trim().replace(/\s+/g, ' ') ?? '';
  for (const [pattern, route] of TEXT_LINK_ROUTES) {
    if (pattern.test(text)) return route;
  }

  if (/đăng nhập/i.test(text) && !/quên mật khẩu/i.test(text)) return '/login';
  if (/dùng thử miễn phí|đăng ký ngay|bắt đầu miễn phí/i.test(text)) return '/register';

  return null;
}

export function resolveRouteFromButton(
  button: HTMLButtonElement,
  pathname: string
): string | null {
  const dataRoute = button.getAttribute('data-route');
  if (dataRoute) return dataRoute;

  const text = button.textContent?.trim().replace(/\s+/g, ' ') ?? '';
  const isDisabled = button.hasAttribute('disabled');

  if (pathname.startsWith('/onboarding/connect')) {
    if (/quay lại/i.test(text)) return '/register';
    if (/tiếp tục/i.test(text)) return '/onboarding/configure';
    if (/kết nối/i.test(text)) return null;
  }

  if (pathname.startsWith('/onboarding/configure')) {
    if (/quay lại/i.test(text)) return '/onboarding/connect';
    if (/tiếp tục/i.test(text)) return '/onboarding/complete';
  }

  if (pathname.startsWith('/onboarding/complete') && /dashboard/i.test(text)) {
    return '/dashboard';
  }

  const globalRoutes: [RegExp, string][] = [
    [/đăng nhập/i, '/login'],
    [/dùng thử miễn phí|bắt đầu miễn phí( 14 ngày)?|đăng ký/i, '/register'],
    [/xem demo|xem video|xem mẫu|xem màn hình tích hợp/i, '/demo'],
    [/bắt đầu sử dụng dashboard/i, '/dashboard'],
    [/tiếp tục/i, '/dashboard'],
    [/gợi ý phản hồi ai/i, '/reviews/reply'],
    [/xuất báo cáo pdf|tải pdf/i, '/reports/export-pdf'],
    [/phản hồi ngay/i, '/reviews/reply'],
    [/đồng bộ ngay|kết nối lại/i, '/integrations'],
    [/xem tất cả lịch sử/i, '/integrations'],
  ];

  for (const [pattern, route] of globalRoutes) {
    if (pattern.test(text)) {
      if (isDisabled && /tiếp tục/i.test(text)) return route;
      if (!isDisabled) return route;
    }
  }

  if (button.getAttribute('type') === 'submit') {
    if (pathname === '/login' || /đăng nhập/i.test(text)) return '/dashboard';
    if (pathname === '/register') return '/onboarding/connect';
  }

  return null;
}

export function resolveRouteFromForm(form: HTMLFormElement, pathname: string): string {
  const submit = form.querySelector('button[type="submit"]') as HTMLButtonElement | null;
  if (submit) {
    const route = resolveRouteFromButton(submit, pathname);
    if (route) return route;
  }

  if (pathname === '/login') return '/dashboard';
  if (pathname === '/register') return '/onboarding/connect';
  if (pathname.startsWith('/onboarding/configure')) return '/onboarding/complete';

  return '/dashboard';
}
