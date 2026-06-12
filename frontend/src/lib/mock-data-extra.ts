import type { AlertsData } from '@/types/alerts';
import type { ReviewsData } from '@/types/reviews';

export const mockReviewsData: ReviewsData = {
  total: 1247,
  items: [
    {
      id: 'rev-001',
      platform: 'Google',
      author: 'Nguyễn V.A.',
      rating: 5,
      sentiment: 'positive',
      excerpt: 'Nhân viên rất thân thiện, hồ bơi đẹp...',
      createdAt: '2024-05-18T10:00:00Z',
      language: 'VI',
    },
    {
      id: 'rev-002',
      platform: 'TripAdvisor',
      author: 'John D.',
      rating: 4,
      sentiment: 'positive',
      excerpt: 'Great location and view, but breakfast was limited...',
      createdAt: '2024-05-18T08:00:00Z',
      language: 'EN',
    },
    {
      id: 'rev-003',
      platform: 'Agoda',
      author: '李明',
      rating: 3,
      sentiment: 'neutral',
      excerpt: '房间隔音很差，早餐种类太少...',
      createdAt: '2024-05-17T14:00:00Z',
      language: 'ZH',
    },
  ],
};

export const mockAlertsData: AlertsData = {
  unreadCount: 3,
  items: [
    {
      id: 'alert-001',
      title: 'Rating giảm đột ngột',
      message: 'Google rating tụt 0.2★ trong 48h qua',
      severity: 'critical',
      createdAt: '2024-05-18T09:00:00Z',
      read: false,
    },
    {
      id: 'alert-002',
      title: 'Spike review tiêu cực',
      message: '12 review 1–2★ về tiếng ồn phòng tầng 2',
      severity: 'warning',
      createdAt: '2024-05-18T07:30:00Z',
      read: false,
    },
    {
      id: 'alert-003',
      title: 'Đồng bộ Booking.com',
      message: 'Đồng bộ review thành công — 23 mục mới',
      severity: 'info',
      createdAt: '2024-05-17T22:00:00Z',
      read: true,
    },
  ],
};
