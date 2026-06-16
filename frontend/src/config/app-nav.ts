export interface NavItem {
  id: string;
  label: string;
  icon: string;
  route: string;
  match?: (pathname: string) => boolean;
}

export const APP_NAV_MAIN: NavItem[] = [
  { id: 'dashboard', label: 'Trang chủ', icon: 'home', route: '/dashboard' },
  { id: 'reviews', label: 'Đánh giá', icon: 'rate_review', route: '/reviews', match: (p) => p.startsWith('/reviews') },
  { id: 'ai-analysis', label: 'Phân tích AI', icon: 'psychology', route: '/ai-analysis' },
  {
    id: 'ai-assistant',
    label: 'Trợ lý AI',
    icon: 'smart_toy',
    route: '/ai-assistant',
  },
  {
    id: 'recurring-issues',
    label: 'Vấn đề lặp lại',
    icon: 'report_problem',
    route: '/recurring-issues',
  },
  { id: 'trends', label: 'Xu hướng', icon: 'trending_up', route: '/trends' },
  { id: 'competitor', label: 'So sánh đối thủ', icon: 'compare_arrows', route: '/competitor' },
  { id: 'priorities', label: 'Ưu tiên hành động', icon: 'priority_high', route: '/priorities' },
  {
    id: 'alerts',
    label: 'Cảnh báo',
    icon: 'notifications_active',
    route: '/alerts',
    match: (p) => p.startsWith('/alerts'),
  },
  { id: 'integrations', label: 'Tích hợp', icon: 'hub', route: '/integrations' },
  {
    id: 'users',
    label: 'Người dùng',
    icon: 'group',
    route: '/users',
    match: (p) => p.startsWith('/users'),
  },
  {
    id: 'reports',
    label: 'Báo cáo',
    icon: 'description',
    route: '/reports',
    match: (p) => p.startsWith('/reports'),
  },
];

export const APP_NAV_FOOTER: NavItem[] = [
  { id: 'settings', label: 'Cài đặt', icon: 'settings', route: '/settings' },
];

export const PAGE_TITLES: Record<string, string> = {
  dashboard: 'Trang chủ',
  reviews: 'Đánh giá',
  'reviews-import': 'Nhập đánh giá',
  'ai-analysis': 'Phân tích AI',
  'ai-assistant': 'Trợ lý AI',
  'recurring-issues': 'Vấn đề lặp lại',
  trends: 'Xu hướng',
  competitor: 'So sánh đối thủ',
  priorities: 'Ưu tiên hành động',
  alerts: 'Trung tâm cảnh báo',
  'review-reply': 'Phản hồi đánh giá AI',
  integrations: 'Tích hợp',
  users: 'Quản lý người dùng',
  'users-new': 'Thêm người dùng',
  settings: 'Cài đặt hệ thống',
  reports: 'Lịch sử báo cáo',
  'report-detail': 'Báo cáo chi tiết',
  'reports-bulk-delete': 'Xóa hàng loạt',
  'reports-bulk-export': 'Xuất hàng loạt',
  'reports-confirm-delete': 'Xác nhận xóa',
  'reports-delete-success': 'Xóa thành công',
  'reports-export-pdf': 'Xuất báo cáo PDF',
};

export function isNavActive(item: NavItem, pathname: string): boolean {
  if (item.match) return item.match(pathname);
  return pathname === item.route || pathname.startsWith(`${item.route}/`);
}

export function getPageTitle(pageId: string): string {
  return PAGE_TITLES[pageId] ?? 'ReviewAI';
}
