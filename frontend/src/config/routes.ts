export type PageLayout = 'public' | 'onboarding' | 'app';

export interface PageRoute {
  id: string;
  route: string;
  title: string;
  layout: PageLayout;
}

export const routes: PageRoute[] = [
  {
    id: 'landing',
    route: '/',
    title: 'ReviewAI - Trang giới thiệu',
    layout: 'public',
  },
  {
    id: 'login',
    route: '/login',
    title: 'Đăng nhập',
    layout: 'public',
  },
  {
    id: 'login-google',
    route: '/login/google',
    title: 'Tiếp tục với Google',
    layout: 'public',
  },
  {
    id: 'forgot-password',
    route: '/forgot-password',
    title: 'Quên mật khẩu',
    layout: 'public',
  },
  {
    id: 'forgot-password-sent',
    route: '/forgot-password/sent',
    title: 'Đã gửi liên kết đặt lại mật khẩu',
    layout: 'public',
  },
  {
    id: 'reset-password',
    route: '/reset-password',
    title: 'Đặt lại mật khẩu',
    layout: 'public',
  },
  {
    id: 'register',
    route: '/register',
    title: 'Đăng ký',
    layout: 'public',
  },
  {
    id: 'audiences',
    route: '/danh-cho-ai',
    title: 'Dành cho ai',
    layout: 'public',
  },
  {
    id: 'public-integrations',
    route: '/tich-hop',
    title: 'Tích hợp',
    layout: 'public',
  },
  {
    id: 'demo',
    route: '/demo',
    title: 'Demo sản phẩm',
    layout: 'public',
  },
  {
    id: 'dashboard',
    route: '/dashboard',
    title: 'Bảng điều khiển',
    layout: 'app',
  },
  {
    id: 'reviews',
    route: '/reviews',
    title: 'Danh sách đánh giá',
    layout: 'app',
  },
  {
    id: 'reviews-import',
    route: '/reviews/import',
    title: 'Nhập đánh giá',
    layout: 'app',
  },
  {
    id: 'ai-analysis',
    route: '/ai-analysis',
    title: 'Phân tích AI',
    layout: 'app',
  },
  {
    id: 'recurring-issues',
    route: '/recurring-issues',
    title: 'Vấn đề lặp lại',
    layout: 'app',
  },
  {
    id: 'priorities',
    route: '/priorities',
    title: 'Ưu tiên hành động',
    layout: 'app',
  },
  {
    id: 'trends',
    route: '/trends',
    title: 'Xu hướng',
    layout: 'app',
  },
  {
    id: 'competitor',
    route: '/competitor',
    title: 'So sánh đối thủ',
    layout: 'app',
  },
  {
    id: 'settings',
    route: '/settings',
    title: 'Cài đặt hệ thống',
    layout: 'app',
  },
  {
    id: 'users',
    route: '/users',
    title: 'Quản lý người dùng',
    layout: 'app',
  },
  {
    id: 'users-new',
    route: '/users/new',
    title: 'Thêm người dùng mới',
    layout: 'app',
  },
  {
    id: 'integrations',
    route: '/integrations',
    title: 'Kết nối nền tảng',
    layout: 'app',
  },
  {
    id: 'reports',
    route: '/reports',
    title: 'Lịch sử báo cáo',
    layout: 'app',
  },
  {
    id: 'report-detail',
    route: '/reports/detail',
    title: 'Báo cáo chi tiết',
    layout: 'app',
  },
  {
    id: 'onboarding-connect',
    route: '/onboarding/connect',
    title: 'Onboarding - Kết nối',
    layout: 'onboarding',
  },
  {
    id: 'onboarding-configure',
    route: '/onboarding/configure',
    title: 'Onboarding - Cấu hình',
    layout: 'onboarding',
  },
  {
    id: 'onboarding-complete',
    route: '/onboarding/complete',
    title: 'Onboarding - Hoàn tất',
    layout: 'onboarding',
  },
  {
    id: 'reports-bulk-delete',
    route: '/reports/bulk-delete',
    title: 'Xóa hàng loạt',
    layout: 'app',
  },
  {
    id: 'reports-bulk-export',
    route: '/reports/bulk-export',
    title: 'Xuất hàng loạt',
    layout: 'app',
  },
  {
    id: 'reports-confirm-delete',
    route: '/reports/confirm-delete',
    title: 'Xác nhận xóa',
    layout: 'app',
  },
  {
    id: 'reports-delete-success',
    route: '/reports/delete-success',
    title: 'Xóa thành công',
    layout: 'app',
  },
  {
    id: 'alerts',
    route: '/alerts',
    title: 'Trung tâm cảnh báo',
    layout: 'app',
  },
  {
    id: 'review-reply',
    route: '/reviews/reply',
    title: 'Phản hồi đánh giá bằng AI',
    layout: 'app',
  },
  {
    id: 'reports-export-pdf',
    route: '/reports/export-pdf',
    title: 'Xuất báo cáo PDF',
    layout: 'app',
  },
  {
    id: 'ai-assistant',
    route: '/ai-assistant',
    title: 'Trợ lý AI',
    layout: 'app',
  },
];
