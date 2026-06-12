export type Platform = 'Google' | 'Booking' | 'Agoda' | 'TripAdvisor';
export type Sentiment = 'positive' | 'neutral' | 'negative';
export type TimeRange = '7d' | '30d' | '90d';

export interface ReviewDemo {
  id: string;
  platform: Platform;
  author: string;
  rating: number;
  sentiment: Sentiment;
  language: string;
  date: string;
  aspect: string;
  content: string;
  issue?: string;
}

export interface TimePoint {
  label: string;
  rating: number;
  positive: number;
  neutral: number;
  negative: number;
  reviews: number;
}

export const sentimentLabels: Record<Sentiment, string> = {
  positive: 'Tích cực',
  neutral: 'Trung tính',
  negative: 'Tiêu cực',
};

export const platformColors: Record<Platform, string> = {
  Google: '#2563eb',
  Booking: '#0f766e',
  Agoda: '#e11d48',
  TripAdvisor: '#16a34a',
};

export const reviews: ReviewDemo[] = [
  {
    id: 'RV-1001',
    platform: 'Google',
    author: 'Nguyen Van An',
    rating: 5,
    sentiment: 'positive',
    language: 'VI',
    date: '2026-06-01',
    aspect: 'Nhân viên',
    content: 'Nhân viên thân thiện, hỗ trợ nhanh. Hồ bơi sạch và phòng có view biển đẹp.',
  },
  {
    id: 'RV-1002',
    platform: 'Booking',
    author: 'Sarah Miller',
    rating: 3,
    sentiment: 'neutral',
    language: 'EN',
    date: '2026-06-02',
    aspect: 'Bữa sáng',
    content: 'Great location, but breakfast options were limited for a 5-star resort.',
    issue: 'Bữa sáng lặp lại',
  },
  {
    id: 'RV-1003',
    platform: 'Agoda',
    author: 'Tran Minh',
    rating: 2,
    sentiment: 'negative',
    language: 'VI',
    date: '2026-06-03',
    aspect: 'Phòng',
    content: 'Phòng gần đường khá ồn vào ban đêm, cách âm chưa tốt.',
    issue: 'Phòng ồn',
  },
  {
    id: 'RV-1004',
    platform: 'TripAdvisor',
    author: 'James Lee',
    rating: 4,
    sentiment: 'positive',
    language: 'EN',
    date: '2026-06-04',
    aspect: 'Vị trí',
    content: 'Excellent beach access and helpful concierge. Check-in queue was a bit long.',
    issue: 'Check-in chậm',
  },
  {
    id: 'RV-1005',
    platform: 'Google',
    author: 'Le Thu Ha',
    rating: 4,
    sentiment: 'positive',
    language: 'VI',
    date: '2026-06-04',
    aspect: 'Tiện ích',
    content: 'Spa tốt, khu vui chơi cho trẻ em ổn. Giá đồ ăn trong resort hơi cao.',
    issue: 'Giá đồ ăn cao',
  },
  {
    id: 'RV-1006',
    platform: 'Booking',
    author: 'Olivia Smith',
    rating: 2,
    sentiment: 'negative',
    language: 'EN',
    date: '2026-06-05',
    aspect: 'Dịch vụ',
    content: 'We waited almost 35 minutes to check in. Staff apologized but the lobby was crowded.',
    issue: 'Check-in chậm',
  },
  {
    id: 'RV-1007',
    platform: 'Agoda',
    author: 'Pham Quoc Bao',
    rating: 5,
    sentiment: 'positive',
    language: 'VI',
    date: '2026-06-06',
    aspect: 'Nhân viên',
    content: 'Lễ tân xử lý yêu cầu đổi phòng rất nhanh, thái độ chuyên nghiệp.',
  },
  {
    id: 'RV-1008',
    platform: 'TripAdvisor',
    author: 'Maria Garcia',
    rating: 3,
    sentiment: 'neutral',
    language: 'ES',
    date: '2026-06-06',
    aspect: 'Bữa sáng',
    content: 'The room was clean. Breakfast needs more local food and fresh fruit.',
    issue: 'Bữa sáng lặp lại',
  },
  {
    id: 'RV-1009',
    platform: 'Google',
    author: 'Do Nhat Nam',
    rating: 1,
    sentiment: 'negative',
    language: 'VI',
    date: '2026-06-07',
    aspect: 'Phòng',
    content: 'Đêm mất ngủ vì tiếng xe và tiếng nhạc từ đường. Cần xử lý cách âm.',
    issue: 'Phòng ồn',
  },
  {
    id: 'RV-1010',
    platform: 'Booking',
    author: 'Akira Tanaka',
    rating: 4,
    sentiment: 'positive',
    language: 'JA',
    date: '2026-06-07',
    aspect: 'Vị trí',
    content: 'Nice sea view, clean pool, and easy access to restaurants nearby.',
  },
];

export const trendData: Record<TimeRange, TimePoint[]> = {
  '7d': [
    { label: '01/06', rating: 4.1, positive: 62, neutral: 21, negative: 17, reviews: 46 },
    { label: '02/06', rating: 4.2, positive: 64, neutral: 20, negative: 16, reviews: 51 },
    { label: '03/06', rating: 3.9, positive: 57, neutral: 22, negative: 21, reviews: 49 },
    { label: '04/06', rating: 4.3, positive: 68, neutral: 18, negative: 14, reviews: 58 },
    { label: '05/06', rating: 4.0, positive: 60, neutral: 19, negative: 21, reviews: 55 },
    { label: '06/06', rating: 4.4, positive: 72, neutral: 16, negative: 12, reviews: 64 },
    { label: '07/06', rating: 4.2, positive: 67, neutral: 17, negative: 16, reviews: 61 },
  ],
  '30d': [
    { label: 'Tuần 1', rating: 4.0, positive: 61, neutral: 20, negative: 19, reviews: 231 },
    { label: 'Tuần 2', rating: 4.1, positive: 63, neutral: 19, negative: 18, reviews: 249 },
    { label: 'Tuần 3', rating: 4.3, positive: 68, neutral: 17, negative: 15, reviews: 277 },
    { label: 'Tuần 4', rating: 4.2, positive: 66, neutral: 18, negative: 16, reviews: 291 },
  ],
  '90d': [
    { label: 'Tháng 4', rating: 3.9, positive: 58, neutral: 22, negative: 20, reviews: 814 },
    { label: 'Tháng 5', rating: 4.1, positive: 63, neutral: 19, negative: 18, reviews: 936 },
    { label: 'Tháng 6', rating: 4.2, positive: 67, neutral: 17, negative: 16, reviews: 1048 },
  ],
};

export const aspects = [
  { name: 'Phòng', score: 7.4, positive: 54, neutral: 18, negative: 28 },
  { name: 'Nhân viên', score: 9.1, positive: 82, neutral: 12, negative: 6 },
  { name: 'Bữa sáng', score: 6.2, positive: 45, neutral: 26, negative: 29 },
  { name: 'Tiện ích', score: 7.8, positive: 67, neutral: 20, negative: 13 },
  { name: 'Vị trí', score: 8.8, positive: 79, neutral: 14, negative: 7 },
  { name: 'Giá trị', score: 6.8, positive: 53, neutral: 24, negative: 23 },
];

export const recurringIssues = [
  {
    id: 'ISS-01',
    title: 'Phòng ồn gần đường',
    aspect: 'Phòng',
    frequency: 43,
    impact: 9,
    severity: 'Cao',
    reviews: ['RV-1003', 'RV-1009'],
  },
  {
    id: 'ISS-02',
    title: 'Bữa sáng lặp lại',
    aspect: 'Bữa sáng',
    frequency: 31,
    impact: 7,
    severity: 'Cao',
    reviews: ['RV-1002', 'RV-1008'],
  },
  {
    id: 'ISS-03',
    title: 'Check-in chậm',
    aspect: 'Dịch vụ',
    frequency: 27,
    impact: 8,
    severity: 'Trung bình',
    reviews: ['RV-1004', 'RV-1006'],
  },
  {
    id: 'ISS-04',
    title: 'Giá đồ ăn cao',
    aspect: 'Giá trị',
    frequency: 18,
    impact: 5,
    severity: 'Trung bình',
    reviews: ['RV-1005'],
  },
];

export const priorities = [
  {
    id: 'ACT-01',
    title: 'Cách âm cụm phòng tầng 2-4 gần đường',
    owner: 'Vận hành',
    impact: 9,
    urgency: 9,
    status: 'Mới',
    expected: '+0.4 rating',
  },
  {
    id: 'ACT-02',
    title: 'Bổ sung món địa phương vào buffet sáng',
    owner: 'F&B',
    impact: 7,
    urgency: 7,
    status: 'Đang xử lý',
    expected: '+18% sentiment bữa sáng',
  },
  {
    id: 'ACT-03',
    title: 'Mở quầy check-in thứ hai lúc 14:00-16:00',
    owner: 'Lễ tân',
    impact: 8,
    urgency: 8,
    status: 'Mới',
    expected: '-25% phàn nàn check-in',
  },
  {
    id: 'ACT-04',
    title: 'Chuẩn hóa mẫu phản hồi review 1-2 sao',
    owner: 'Guest Relation',
    impact: 6,
    urgency: 5,
    status: 'Hoàn thành',
    expected: 'SLA phản hồi 24h',
  },
];

export const competitors = [
  { name: 'ReviewAI Resort', rating: 4.2, room: 7.4, service: 8.6, food: 6.2, location: 8.8, value: 6.8 },
  { name: 'Biển Xanh Hotel', rating: 4.0, room: 7.0, service: 7.8, food: 7.1, location: 8.2, value: 7.3 },
  { name: 'Sun Bay Resort', rating: 4.4, room: 8.1, service: 8.4, food: 7.6, location: 8.5, value: 7.0 },
  { name: 'Ocean Pearl', rating: 4.1, room: 7.7, service: 7.5, food: 6.8, location: 8.9, value: 7.5 },
];

export const alerts = [
  {
    id: 'AL-01',
    title: 'Review tiêu cực tăng đột biến',
    message: '12 review 1-2 sao liên quan đến phòng ồn trong 48 giờ.',
    severity: 'Nghiêm trọng',
    status: 'Mới',
    time: '07/06 09:10',
  },
  {
    id: 'AL-02',
    title: 'Rating Booking giảm',
    message: 'Booking giảm từ 4.3 xuống 4.0 trong 7 ngày gần nhất.',
    severity: 'Cao',
    status: 'Đã xem',
    time: '06/06 18:30',
  },
  {
    id: 'AL-03',
    title: 'Đồng bộ Google thành công',
    message: 'Đã nhận 34 review mới từ Google Business Profile.',
    severity: 'Thông tin',
    status: 'Đã xử lý',
    time: '06/06 08:00',
  },
];

export const reports = [
  { id: 'RP-06-01', name: 'Báo cáo tuần 1 tháng 6', range: '01/06 - 07/06', status: 'Sẵn sàng', score: 4.2 },
  { id: 'RP-05-04', name: 'Báo cáo tháng 5', range: '01/05 - 31/05', status: 'Đã gửi', score: 4.1 },
  { id: 'RP-05-03', name: 'Báo cáo demo đối tác', range: '15/05 - 21/05', status: 'Lưu nháp', score: 4.0 },
];

export const platformSummary = (source = reviews) =>
  (['Google', 'Booking', 'Agoda', 'TripAdvisor'] as Platform[]).map((platform) => ({
    label: platform,
    value: source.filter((review) => review.platform === platform).length,
    color: platformColors[platform],
  }));

export const sentimentSummary = (source = reviews) =>
  (['positive', 'neutral', 'negative'] as Sentiment[]).map((sentiment) => ({
    label: sentimentLabels[sentiment],
    value: source.filter((review) => review.sentiment === sentiment).length,
    color: sentiment === 'positive' ? '#16a34a' : sentiment === 'neutral' ? '#f59e0b' : '#dc2626',
  }));
