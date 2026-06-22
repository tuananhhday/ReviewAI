import type { SemanticReviewEvidence } from '@/types/schema';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  links?: { label: string; route: string }[];
  topics?: string[];
  confidence?: number;
  evidence?: string[];
  evidenceReviews?: SemanticReviewEvidence[];
  source?: 'backend' | 'mock' | 'unknown';
  createdAt?: string;
  reported?: boolean;
  error?: boolean;
  /** True when this assistant message answers a user prompt (not welcome/system). */
  isUserReply?: boolean;
}

export const QUICK_PROMPTS = [
  'Tóm tắt nhanh hôm nay',
  'Review tiêu cực cần xử lý',
  'Top vấn đề lặp lại tuần này',
  'So sánh với tháng trước',
] as const;

const DEFAULT_REPLY: Omit<ChatMessage, 'id' | 'role'> = {
  text: `**Tóm tắt nhanh — Da Nang Luxury Resort (7 ngày qua)**

• **2.139** review tổng hợp · rating **4.3** (−0.1 so tháng trước)
• **Sentiment:** 68% tích cực · 22% trung tính · **10% tiêu cực**
• **3 việc cần làm ngay:** vệ sinh phòng, phản hồi review 1 sao (James Wilson), kết nối lại Google Business
• **Xu hướng:** WiFi hồ bơi và check-in cuối tuần vẫn là điểm nghẽn

Bạn muốn đi sâu phần nào — đánh giá, cảnh báo, hay hành động ưu tiên?`,
  links: [
    { label: 'Xem cảnh báo', route: '/alerts' },
    { label: 'Ưu tiên hành động', route: '/priorities' },
  ],
  topics: ['Tổng quan vận hành', 'Ưu tiên xử lý'],
  confidence: 82,
  evidence: [
    '2.139 review tổng hợp trong 7 ngày gần nhất.',
    'Các nhắc đến WiFi hồ bơi và check-in tăng trong nhóm review tiêu cực.',
    'Google Business đang có cảnh báo đồng bộ trong mock alerts.',
  ],
};

const REPLY_MAP: { pattern: RegExp; reply: Omit<ChatMessage, 'id' | 'role'> }[] = [
  {
    pattern: /tóm tắt|tổng quan|hôm nay|nhanh/i,
    reply: DEFAULT_REPLY,
  },
  {
    pattern: /tiêu cực|1 sao|2 sao|phản hồi|xử lý/i,
    reply: {
      text: `**Review tiêu cực cần xử lý (12 review, 7 chưa xử lý)**

1. **James Wilson** — Booking · 1★ · 2h trước  
   Vệ sinh phòng + phản hồi chậm. **Khuyến nghị:** phản hồi trong 24h.

2. **Anonymous** — TripAdvisor · 2★ · hôm qua  
   WiFi khu hồ bơi chậm (lần thứ 5 trong tuần).

3. **Kim Min-jun** — Google · 2★ · 3 ngày trước  
   Thời gian check-in thứ 6 > 45 phút.

Tôi có thể soạn phản hồi AI cho từng review nếu bạn chọn.`,
      links: [
        { label: 'Danh sách đánh giá', route: '/reviews' },
        { label: 'Phản hồi AI', route: '/reviews/reply' },
      ],
      topics: ['Review tiêu cực', 'Phản hồi khẩn cấp'],
      confidence: 88,
      evidence: [
        'James Wilson: Booking · 1 sao · vệ sinh phòng + phản hồi chậm.',
        'TripAdvisor ghi nhận WiFi hồ bơi chậm lặp lại 5 lần trong tuần.',
        'Kim Min-jun báo check-in cuối tuần lâu hơn 45 phút.',
      ],
    },
  },
  {
    pattern: /lặp lại|vấn đề|top|wifi|vệ sinh/i,
    reply: {
      text: `**Top vấn đề lặp lại (7 ngày qua)**

| Vấn đề | Số lần | Xu hướng |
|--------|--------|----------|
| WiFi hồ bơi chậm | 8 | ↑ +40% |
| Vệ sinh phòng | 6 | ↑ +20% |
| Check-in cuối tuần | 5 | → ổn định |

**Gợi ý:** WiFi là ưu tiên cao nhất — đã có 3 hành động trong kế hoạch cải thiện.`,
      links: [
        { label: 'Vấn đề lặp lại', route: '/recurring-issues' },
        { label: 'Hành động ưu tiên', route: '/priorities' },
      ],
      topics: ['Vấn đề lặp lại', 'Hạ tầng dịch vụ'],
      confidence: 76,
      evidence: [
        'WiFi hồ bơi: 8 lượt nhắc, tăng 40%.',
        'Vệ sinh phòng: 6 lượt nhắc, tăng 20%.',
        'Check-in cuối tuần: 5 lượt nhắc, xu hướng ổn định.',
      ],
    },
  },
  {
    pattern: /so sánh|tháng trước|tăng|giảm|xu hướng/i,
    reply: {
      text: `**So sánh tháng 5 vs tháng 4**

• Rating tổng: **4.3** → **4.4** (−0.1)
• Review mới: **+127** (tương đương tháng trước)
• Sentiment tiêu cực: **10%** → **7%** (+3 điểm %)
• Điểm mạnh giữ vững: **thái độ nhân viên**, **ẩm thực**
• Điểm yếu tăng: **vệ sinh phòng**, **WiFi**

**Đối thủ:** Sunrise Beach Resort vượt lên 4.5 sao — chủ yếu nhờ cải thiện tiện ích.`,
      links: [
        { label: 'Xu hướng', route: '/trends' },
        { label: 'So sánh đối thủ', route: '/competitor' },
      ],
      topics: ['Xu hướng rating', 'So sánh đối thủ'],
      confidence: 71,
      evidence: [
        'Rating tổng giảm từ 4.4 xuống 4.3.',
        'Sentiment tiêu cực tăng từ 7% lên 10%.',
        'Sunrise Beach Resort đạt 4.5 sao trong mock competitor data.',
      ],
    },
  },
  {
    pattern: /cảnh báo|alert|khẩn cấp/i,
    reply: {
      text: `**Cảnh báo đang mở: 7 chưa xử lý**

• **1 khẩn cấp:** Review 1 sao James Wilson (2 phút trước)
• **2 cao:** WiFi lặp lại · Google Business sync lỗi
• **1 trung bình:** Đối thủ tăng rating

Nên xử lý review khẩn cấp trước, sau đó kết nối lại Google Business.`,
      links: [{ label: 'Trung tâm cảnh báo', route: '/alerts' }],
      topics: ['Cảnh báo', 'Rủi ro vận hành'],
      confidence: 84,
      evidence: [
        'Review 1 sao mới được đánh dấu khẩn cấp.',
        'WiFi lặp lại và Google Business sync lỗi đang ở mức cao.',
        'Đối thủ tăng rating được đánh dấu là cảnh báo trung bình.',
      ],
    },
  },
];

export function generateAssistantReply(userText: string): Omit<ChatMessage, 'id' | 'role'> {
  const trimmed = userText.trim();
  if (/test lỗi|api lỗi|simulate error/i.test(trimmed)) {
    throw new Error('Dịch vụ AI mock chưa phản hồi. Vui lòng thử lại.');
  }
  for (const { pattern, reply } of REPLY_MAP) {
    if (pattern.test(trimmed)) return reply;
  }
  return DEFAULT_REPLY;
}

export function createMessage(
  role: ChatMessage['role'],
  text: string,
  metadata: Partial<Omit<ChatMessage, 'id' | 'role' | 'text'>> = {}
): ChatMessage {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    role,
    text,
    createdAt: new Date().toISOString(),
    ...metadata,
  };
}

export const WELCOME_MESSAGE = createMessage(
  'assistant',
  `Xin chào! Tôi là **Trợ lý ReviewAI** — hỏi tôi bất cứ điều gì về review, sentiment, cảnh báo hay hành động cần làm. Không cần mở từng trang.

Thử một câu hỏi nhanh bên dưới, hoặc gõ câu hỏi của bạn.`
);
