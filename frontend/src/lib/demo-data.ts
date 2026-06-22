import type {
  AnalysisJob,
  Aspect,
  Hotel,
  HotelPlatformAccount,
  ImportBatch,
  Insight,
  IssueCluster,
  ModelRun,
  Organization,
  PlatformCode,
  PromptVersion,
  Recommendation,
  ReviewAspect,
  ReviewIssueMapping,
  ReviewPlatform,
  ReviewRecord,
  ReviewTranslation,
  SentimentResult,
  TrendMetric,
} from '@/types/schema';

export type Platform = 'Google' | 'Booking' | 'Agoda' | 'TripAdvisor';
export type Sentiment = 'positive' | 'neutral' | 'negative';
export type TimeRange = '7d' | '30d' | '90d';

// TODO(contract-cleanup): legacy flat demo view types below are kept for old UI
// compatibility. Backend contract should use schema.ts normalized entities.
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
  Google: '#4285F4',
  Booking: '#003580',
  Agoda: '#E11D48',
  TripAdvisor: '#34A853',
};

export const platformBadgeStyles: Record<Platform, { backgroundColor: string; color: string }> = {
  Google: { backgroundColor: '#EAF2FF', color: '#1D4ED8' },
  Booking: { backgroundColor: '#E6EEF7', color: '#003580' },
  Agoda: { backgroundColor: '#FDE7EE', color: '#BE123C' },
  TripAdvisor: { backgroundColor: '#E7F8EF', color: '#166534' },
};

// TODO(contract-cleanup): compatibility view for older components. New API work
// should use reviewRecords, reviewAspects, and sentimentResults instead.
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

// TODO(contract-cleanup): compatibility aggregate. Prefer aspectCatalog plus
// aspectSentimentSummary for normalized AI analysis screens.
export const aspects = [
  { name: 'Phòng', score: 7.4, positive: 54, neutral: 18, negative: 28 },
  { name: 'Nhân viên', score: 9.1, positive: 82, neutral: 12, negative: 6 },
  { name: 'Bữa sáng', score: 6.2, positive: 45, neutral: 26, negative: 29 },
  { name: 'Tiện ích', score: 7.8, positive: 67, neutral: 20, negative: 13 },
  { name: 'Vị trí', score: 8.8, positive: 79, neutral: 14, negative: 7 },
  { name: 'Giá trị', score: 6.8, positive: 53, neutral: 24, negative: 23 },
];

// TODO(contract-cleanup): compatibility issue list. Prefer issueClusters plus
// reviewIssueMappings/evidence.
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

// TODO(contract-cleanup): compatibility action list. Prefer recommendationRecords.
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

export const organizations: Organization[] = [
  {
    id: 'ORG-001',
    name: 'ReviewAI Hospitality Group',
    plan: 'mvp-demo',
    createdAt: '2026-05-01T08:00:00.000Z',
  },
];

export const hotels: Hotel[] = [
  {
    id: 'HOTEL-001',
    organizationId: 'ORG-001',
    name: 'ReviewAI Resort Da Nang',
    city: 'Da Nang',
    country: 'Vietnam',
    starRating: 5,
    status: 'active',
  },
];

export const platforms: ReviewPlatform[] = [
  { id: 'google', name: 'Google', baseUrl: 'https://business.google.com', platformType: 'search' },
  { id: 'booking', name: 'Booking', baseUrl: 'https://booking.com', platformType: 'ota' },
  { id: 'agoda', name: 'Agoda', baseUrl: 'https://agoda.com', platformType: 'ota' },
  { id: 'tripadvisor', name: 'TripAdvisor', baseUrl: 'https://tripadvisor.com', platformType: 'ota' },
];

const platformToCode: Record<Platform, PlatformCode> = {
  Google: 'google',
  Booking: 'booking',
  Agoda: 'agoda',
  TripAdvisor: 'tripadvisor',
};

export const hotelPlatformAccounts: HotelPlatformAccount[] = platforms.map((platform) => ({
  id: `HPA-${platform.id.toUpperCase()}`,
  hotelId: 'HOTEL-001',
  platformId: platform.id,
  externalUrl: `${platform.baseUrl}/reviewai-resort-da-nang`,
  status: 'connected',
}));

export const importBatches: ImportBatch[] = [
  {
    id: 'IMP-20260607',
    hotelId: 'HOTEL-001',
    platformId: 'google',
    sourceType: 'csv',
    status: 'imported',
    totalRows: 1247,
    importedRows: 1247,
    createdAt: '2026-06-07T08:00:00.000Z',
  },
];

export const aspectCatalog: Aspect[] = [
  { id: 'ASP-room', code: 'room', name: 'Phòng', description: 'Không gian phòng, view, cách âm và chất lượng nghỉ ngơi.' },
  { id: 'ASP-cleanliness', code: 'cleanliness', name: 'Vệ sinh', description: 'Độ sạch của phòng, khu chung và tiện ích.' },
  { id: 'ASP-service', code: 'service', name: 'Dịch vụ', description: 'Tốc độ và chất lượng thực thi dịch vụ.' },
  { id: 'ASP-staff', code: 'staff', name: 'Nhân viên', description: 'Thái độ, sự thân thiện và năng lực hỗ trợ.' },
  { id: 'ASP-food', code: 'food_beverage', name: 'Ẩm thực', description: 'Bữa sáng, nhà hàng, đồ uống và chất lượng món.' },
  { id: 'ASP-checkin', code: 'checkin_checkout', name: 'Check-in / Check-out', description: 'Thời gian chờ, quy trình và khâu lễ tân.' },
  { id: 'ASP-location', code: 'location', name: 'Vị trí', description: 'Bãi biển, di chuyển, điểm tham quan và tiện ích xung quanh.' },
  { id: 'ASP-facilities', code: 'facilities', name: 'Tiện ích', description: 'Hồ bơi, spa, khu vui chơi, gym và tiện nghi resort.' },
  { id: 'ASP-value', code: 'price_value', name: 'Giá trị', description: 'Cảm nhận về giá so với trải nghiệm.' },
];

export const promptVersions: PromptVersion[] = [
  { id: 'PV-aspect-v1', task: 'aspect_extraction', version: '2026.06-mvp-a', status: 'active' },
  { id: 'PV-sentiment-v1', task: 'sentiment_analysis', version: '2026.06-mvp-a', status: 'active' },
  { id: 'PV-cluster-v1', task: 'issue_clustering', version: '2026.06-mvp-a', status: 'active' },
  { id: 'PV-reco-v1', task: 'recommendation', version: '2026.06-mvp-a', status: 'active' },
  { id: 'PV-translation-v1', task: 'translation', version: '2026.06-mvp-a', status: 'active' },
];

export const analysisJobs: AnalysisJob[] = [
  {
    id: 'JOB-20260607-001',
    hotelId: 'HOTEL-001',
    jobType: 'import_analysis',
    status: 'completed',
    totalReviews: reviews.length,
    processedReviews: reviews.length,
    failedReviews: 0,
    startedAt: '2026-06-07T08:05:00.000Z',
    finishedAt: '2026-06-07T08:09:42.000Z',
  },
];

export const modelRuns: ModelRun[] = [
  {
    id: 'MR-aspect-001',
    analysisJobId: 'JOB-20260607-001',
    promptVersionId: 'PV-aspect-v1',
    modelName: 'gpt-4.1-mini',
    task: 'aspect_extraction',
    inputTokens: 5240,
    outputTokens: 1880,
    status: 'completed',
    createdAt: '2026-06-07T08:05:20.000Z',
  },
  {
    id: 'MR-sentiment-001',
    analysisJobId: 'JOB-20260607-001',
    promptVersionId: 'PV-sentiment-v1',
    modelName: 'gpt-4.1-mini',
    task: 'sentiment_analysis',
    inputTokens: 4360,
    outputTokens: 1240,
    status: 'completed',
    createdAt: '2026-06-07T08:06:12.000Z',
  },
  {
    id: 'MR-cluster-001',
    analysisJobId: 'JOB-20260607-001',
    promptVersionId: 'PV-cluster-v1',
    modelName: 'gpt-4.1-mini',
    task: 'issue_clustering',
    inputTokens: 2910,
    outputTokens: 830,
    status: 'completed',
    createdAt: '2026-06-07T08:07:04.000Z',
  },
  {
    id: 'MR-reco-001',
    analysisJobId: 'JOB-20260607-001',
    promptVersionId: 'PV-reco-v1',
    modelName: 'gpt-4.1-mini',
    task: 'recommendation',
    inputTokens: 2600,
    outputTokens: 940,
    status: 'completed',
    createdAt: '2026-06-07T08:08:30.000Z',
  },
  {
    id: 'MR-translation-001',
    analysisJobId: 'JOB-20260607-001',
    promptVersionId: 'PV-translation-v1',
    modelName: 'gpt-4.1-mini',
    task: 'translation',
    inputTokens: 1120,
    outputTokens: 980,
    status: 'completed',
    createdAt: '2026-06-07T08:05:58.000Z',
  },
];

export const reviewRecords: ReviewRecord[] = reviews.map((review) => ({
  id: review.id,
  hotelId: 'HOTEL-001',
  platformId: platformToCode[review.platform],
  importBatchId: 'IMP-20260607',
  externalReviewId: `${platformToCode[review.platform]}-${review.id}`,
  author: review.author,
  originalRating: review.rating,
  normalizedRating: review.rating,
  originalText: review.content,
  language: review.language.toLowerCase(),
  reviewDate: review.date,
  sourceUrl: `https://example.com/reviews/${review.id.toLowerCase()}`,
  processingStatus: review.sentiment === 'positive' ? 'analyzed' : 'needs_review',
}));

export const reviewTranslations: ReviewTranslation[] = [
  {
    id: 'TR-RV-1002-vi',
    reviewId: 'RV-1002',
    targetLanguage: 'vi',
    translatedText: 'Vị trí rất tốt, nhưng lựa chọn bữa sáng hạn chế với một resort 5 sao.',
    modelRunId: 'MR-translation-001',
  },
  {
    id: 'TR-RV-1008-vi',
    reviewId: 'RV-1008',
    targetLanguage: 'vi',
    translatedText: 'Phòng sạch. Bữa sáng cần thêm món địa phương và trái cây tươi.',
    modelRunId: 'MR-translation-001',
  },
  {
    id: 'TR-RV-1010-vi',
    reviewId: 'RV-1010',
    targetLanguage: 'vi',
    translatedText: 'View biển đẹp, hồ bơi sạch và dễ đi đến nhà hàng gần đó.',
    modelRunId: 'MR-translation-001',
  },
];

export const reviewAspects: ReviewAspect[] = [
  { id: 'RA-1001-staff', reviewId: 'RV-1001', aspectId: 'ASP-staff', quote: 'Nhân viên thân thiện, hỗ trợ nhanh', confidence: 0.91, modelRunId: 'MR-aspect-001' },
  { id: 'RA-1001-facilities', reviewId: 'RV-1001', aspectId: 'ASP-facilities', quote: 'Hồ bơi sạch', confidence: 0.84, modelRunId: 'MR-aspect-001' },
  { id: 'RA-1001-room', reviewId: 'RV-1001', aspectId: 'ASP-room', quote: 'phòng có view biển đẹp', confidence: 0.82, modelRunId: 'MR-aspect-001' },
  { id: 'RA-1002-location', reviewId: 'RV-1002', aspectId: 'ASP-location', quote: 'Great location', confidence: 0.86, modelRunId: 'MR-aspect-001' },
  { id: 'RA-1002-food', reviewId: 'RV-1002', aspectId: 'ASP-food', quote: 'breakfast options were limited', confidence: 0.9, modelRunId: 'MR-aspect-001' },
  { id: 'RA-1003-room', reviewId: 'RV-1003', aspectId: 'ASP-room', quote: 'Phòng gần đường khá ồn vào ban đêm', confidence: 0.93, modelRunId: 'MR-aspect-001' },
  { id: 'RA-1004-location', reviewId: 'RV-1004', aspectId: 'ASP-location', quote: 'Excellent beach access', confidence: 0.88, modelRunId: 'MR-aspect-001' },
  { id: 'RA-1004-checkin', reviewId: 'RV-1004', aspectId: 'ASP-checkin', quote: 'Check-in queue was a bit long', confidence: 0.83, modelRunId: 'MR-aspect-001' },
  { id: 'RA-1005-facilities', reviewId: 'RV-1005', aspectId: 'ASP-facilities', quote: 'Spa tốt, khu vui chơi cho trẻ em ổn', confidence: 0.86, modelRunId: 'MR-aspect-001' },
  { id: 'RA-1005-value', reviewId: 'RV-1005', aspectId: 'ASP-value', quote: 'Giá đồ ăn trong resort hơi cao', confidence: 0.88, modelRunId: 'MR-aspect-001' },
  { id: 'RA-1006-checkin', reviewId: 'RV-1006', aspectId: 'ASP-checkin', quote: 'waited almost 35 minutes to check in', confidence: 0.92, modelRunId: 'MR-aspect-001' },
  { id: 'RA-1006-service', reviewId: 'RV-1006', aspectId: 'ASP-service', quote: 'the lobby was crowded', confidence: 0.71, modelRunId: 'MR-aspect-001' },
  { id: 'RA-1007-staff', reviewId: 'RV-1007', aspectId: 'ASP-staff', quote: 'Lễ tân xử lý yêu cầu đổi phòng rất nhanh', confidence: 0.9, modelRunId: 'MR-aspect-001' },
  { id: 'RA-1008-room', reviewId: 'RV-1008', aspectId: 'ASP-room', quote: 'The room was clean', confidence: 0.82, modelRunId: 'MR-aspect-001' },
  { id: 'RA-1008-food', reviewId: 'RV-1008', aspectId: 'ASP-food', quote: 'Breakfast needs more local food and fresh fruit', confidence: 0.91, modelRunId: 'MR-aspect-001' },
  { id: 'RA-1009-room', reviewId: 'RV-1009', aspectId: 'ASP-room', quote: 'Đêm mất ngủ vì tiếng xe và tiếng nhạc', confidence: 0.94, modelRunId: 'MR-aspect-001' },
  { id: 'RA-1010-location', reviewId: 'RV-1010', aspectId: 'ASP-location', quote: 'Nice sea view, clean pool, and easy access to restaurants nearby', confidence: 0.86, modelRunId: 'MR-aspect-001' },
];

const sentimentByReviewAspect: Record<string, { label: Sentiment; score: number; confidence: number }> = {
  'RA-1001-staff': { label: 'positive', score: 0.86, confidence: 0.88 },
  'RA-1001-facilities': { label: 'positive', score: 0.78, confidence: 0.82 },
  'RA-1001-room': { label: 'positive', score: 0.76, confidence: 0.81 },
  'RA-1002-location': { label: 'positive', score: 0.74, confidence: 0.84 },
  'RA-1002-food': { label: 'negative', score: -0.62, confidence: 0.79 },
  'RA-1003-room': { label: 'negative', score: -0.82, confidence: 0.84 },
  'RA-1004-location': { label: 'positive', score: 0.8, confidence: 0.86 },
  'RA-1004-checkin': { label: 'neutral', score: -0.25, confidence: 0.67 },
  'RA-1005-facilities': { label: 'positive', score: 0.71, confidence: 0.82 },
  'RA-1005-value': { label: 'negative', score: -0.5, confidence: 0.74 },
  'RA-1006-checkin': { label: 'negative', score: -0.78, confidence: 0.83 },
  'RA-1006-service': { label: 'negative', score: -0.44, confidence: 0.68 },
  'RA-1007-staff': { label: 'positive', score: 0.88, confidence: 0.9 },
  'RA-1008-room': { label: 'positive', score: 0.72, confidence: 0.79 },
  'RA-1008-food': { label: 'negative', score: -0.58, confidence: 0.77 },
  'RA-1009-room': { label: 'negative', score: -0.9, confidence: 0.86 },
  'RA-1010-location': { label: 'positive', score: 0.78, confidence: 0.82 },
};

export const sentimentResults: SentimentResult[] = reviewAspects.map((reviewAspect) => {
  const result = sentimentByReviewAspect[reviewAspect.id];

  return {
    id: `SR-${reviewAspect.id.replace('RA-', '')}`,
    reviewAspectId: reviewAspect.id,
    label: result.label,
    score: result.score,
    confidence: result.confidence,
    modelRunId: 'MR-sentiment-001',
    analyzedAt: '2026-06-07T08:06:40.000Z',
  };
});

export const issueClusters: IssueCluster[] = [
  {
    id: 'IC-room-noise',
    hotelId: 'HOTEL-001',
    aspectId: 'ASP-room',
    title: 'Phòng ồn gần đường',
    summary: 'Các review điểm thấp nhắc đến tiếng xe và tiếng nhạc vào ban đêm.',
    severity: 'high',
    reviewCount: 43,
    impactScore: 9,
    recencyScore: 9,
    ratingImpactScore: 9,
  },
  {
    id: 'IC-breakfast-variety',
    hotelId: 'HOTEL-001',
    aspectId: 'ASP-food',
    title: 'Bữa sáng lặp lại',
    summary: 'Khách EN/ES nhắc đến ít lựa chọn, thiếu món địa phương và trái cây tươi.',
    severity: 'high',
    reviewCount: 31,
    impactScore: 7,
    recencyScore: 7,
    ratingImpactScore: 7,
  },
  {
    id: 'IC-checkin-delay',
    hotelId: 'HOTEL-001',
    aspectId: 'ASP-checkin',
    title: 'Check-in chậm',
    summary: 'Phàn nàn tập trung vào khung 14:00-16:00 khi sảnh đông.',
    severity: 'medium',
    reviewCount: 27,
    impactScore: 8,
    recencyScore: 8,
    ratingImpactScore: 7,
  },
  {
    id: 'IC-food-price',
    hotelId: 'HOTEL-001',
    aspectId: 'ASP-value',
    title: 'Giá đồ ăn cao',
    summary: 'Một số review tích cực vẫn nhắc đến chi phí F&B chưa tương xứng.',
    severity: 'medium',
    reviewCount: 18,
    impactScore: 5,
    recencyScore: 5,
    ratingImpactScore: 4,
  },
];

export const reviewIssueMappings: ReviewIssueMapping[] = [
  { id: 'RIM-1003-room-noise', reviewId: 'RV-1003', issueClusterId: 'IC-room-noise', modelRunId: 'MR-cluster-001', evidenceQuote: 'Phòng gần đường khá ồn vào ban đêm', similarityScore: 0.91 },
  { id: 'RIM-1009-room-noise', reviewId: 'RV-1009', issueClusterId: 'IC-room-noise', modelRunId: 'MR-cluster-001', evidenceQuote: 'Đêm mất ngủ vì tiếng xe và tiếng nhạc', similarityScore: 0.94 },
  { id: 'RIM-1002-breakfast', reviewId: 'RV-1002', issueClusterId: 'IC-breakfast-variety', modelRunId: 'MR-cluster-001', evidenceQuote: 'breakfast options were limited', similarityScore: 0.87 },
  { id: 'RIM-1008-breakfast', reviewId: 'RV-1008', issueClusterId: 'IC-breakfast-variety', modelRunId: 'MR-cluster-001', evidenceQuote: 'Breakfast needs more local food and fresh fruit', similarityScore: 0.89 },
  { id: 'RIM-1004-checkin', reviewId: 'RV-1004', issueClusterId: 'IC-checkin-delay', modelRunId: 'MR-cluster-001', evidenceQuote: 'Check-in queue was a bit long', similarityScore: 0.8 },
  { id: 'RIM-1006-checkin', reviewId: 'RV-1006', issueClusterId: 'IC-checkin-delay', modelRunId: 'MR-cluster-001', evidenceQuote: 'waited almost 35 minutes to check in', similarityScore: 0.92 },
  { id: 'RIM-1005-food-price', reviewId: 'RV-1005', issueClusterId: 'IC-food-price', modelRunId: 'MR-cluster-001', evidenceQuote: 'Giá đồ ăn trong resort hơi cao', similarityScore: 0.83 },
];

export const insights: Insight[] = [
  {
    id: 'INS-room-noise',
    hotelId: 'HOTEL-001',
    issueClusterId: 'IC-room-noise',
    title: 'Phòng ồn đang kéo rating xuống',
    summary: 'Issue xuất hiện trong review điểm thấp và có evidence rất gần đây.',
    confidence: 0.78,
    createdAt: '2026-06-07T08:08:12.000Z',
  },
  {
    id: 'INS-breakfast-variety',
    hotelId: 'HOTEL-001',
    issueClusterId: 'IC-breakfast-variety',
    title: 'Bữa sáng cần đa dạng hơn',
    summary: 'Nội dung tiêu cực tập trung vào menu bữa sáng và thiếu món địa phương.',
    confidence: 0.74,
    createdAt: '2026-06-07T08:08:16.000Z',
  },
  {
    id: 'INS-staff-strength',
    hotelId: 'HOTEL-001',
    title: 'Nhân viên là điểm mạnh marketing',
    summary: 'Review tích cực nhắc đến thái độ và tốc độ hỗ trợ của lễ tân.',
    confidence: 0.86,
    createdAt: '2026-06-07T08:08:20.000Z',
  },
];

export const recommendationRecords: Recommendation[] = [
  {
    id: 'REC-room-noise',
    hotelId: 'HOTEL-001',
    issueClusterId: 'IC-room-noise',
    insightId: 'INS-room-noise',
    title: 'Cách âm cụm phòng tầng 2-4 gần đường',
    owner: 'Vận hành',
    impactScore: 9,
    urgencyScore: 9,
    priorityScore: 729,
    expectedOutcome: '+0.4 rating',
    status: 'new',
  },
  {
    id: 'REC-breakfast-variety',
    hotelId: 'HOTEL-001',
    issueClusterId: 'IC-breakfast-variety',
    insightId: 'INS-breakfast-variety',
    title: 'Bổ sung món địa phương và trái cây tươi vào buffet sáng',
    owner: 'F&B',
    impactScore: 7,
    urgencyScore: 7,
    priorityScore: 343,
    expectedOutcome: '+18% sentiment bữa sáng',
    status: 'in_progress',
  },
  {
    id: 'REC-checkin-delay',
    hotelId: 'HOTEL-001',
    issueClusterId: 'IC-checkin-delay',
    title: 'Mở quầy check-in thứ hai lúc 14:00-16:00',
    owner: 'Lễ tân',
    impactScore: 8,
    urgencyScore: 8,
    priorityScore: 448,
    expectedOutcome: '-25% phàn nàn check-in',
    status: 'new',
  },
  {
    id: 'REC-review-reply',
    hotelId: 'HOTEL-001',
    title: 'Chuẩn hóa mẫu phản hồi review 1-2 sao',
    owner: 'Guest Relation',
    impactScore: 6,
    urgencyScore: 5,
    priorityScore: 180,
    expectedOutcome: 'SLA phản hồi 24h',
    status: 'done',
  },
];

export const trendMetrics: TrendMetric[] = trendData['7d'].map((point, index) => ({
  id: `TM-2026060${index + 1}`,
  hotelId: 'HOTEL-001',
  periodType: 'day',
  periodStart: `2026-06-0${index + 1}`,
  periodEnd: `2026-06-0${index + 1}`,
  averageRating: point.rating,
  positivePercent: point.positive,
  neutralPercent: point.neutral,
  negativePercent: point.negative,
  reviewCount: point.reviews,
}));

export const aspectSentimentSummary = aspectCatalog.map((aspect) => {
  const aspectReviewAspectIds = new Set(reviewAspects.filter((item) => item.aspectId === aspect.id).map((item) => item.id));
  const results = sentimentResults.filter((result) => aspectReviewAspectIds.has(result.reviewAspectId));
  const total = results.length || 1;
  const positive = Math.round((results.filter((result) => result.label === 'positive').length / total) * 100);
  const neutral = Math.round((results.filter((result) => result.label === 'neutral').length / total) * 100);
  const negative = Math.round((results.filter((result) => result.label === 'negative').length / total) * 100);
  const score = Number(((results.reduce((sum, result) => sum + result.score, 0) / total + 1) * 5).toFixed(1));

  return {
    id: aspect.id,
    name: aspect.name,
    score,
    positive,
    neutral,
    negative,
  };
});

export function getReviewAspectAnalysis(reviewId: string) {
  return reviewAspects
    .filter((reviewAspect) => reviewAspect.reviewId === reviewId)
    .map((reviewAspect) => ({
      reviewAspect,
      aspect: aspectCatalog.find((aspect) => aspect.id === reviewAspect.aspectId),
      sentiment: sentimentResults.find((result) => result.reviewAspectId === reviewAspect.id),
    }));
}

export function getIssueEvidence(issueClusterId: string) {
  return reviewIssueMappings
    .filter((mapping) => mapping.issueClusterId === issueClusterId)
    .map((mapping) => ({
      mapping,
      review: reviewRecords.find((review) => review.id === mapping.reviewId),
    }));
}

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
    color: sentiment === 'positive' ? '#22C55E' : sentiment === 'neutral' ? '#F59E0B' : '#DC2626',
  }));
