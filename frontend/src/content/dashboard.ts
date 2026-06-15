import { BRAND_FOOTER_WORDMARK_HTML } from '@/lib/brand';

export const layout = "app";
export const title = "Dashboard";
export const html = `<!-- Dashboard Content -->
<div class="dashboard-page p-lg space-y-lg max-w-[1600px] mx-auto w-full">
<!-- Filters Header -->
<div class="dashboard-filter-bar">
<div class="dashboard-filter-group">
<div class="relative">
<select class="dashboard-select">
<option>30 ngày qua</option>
<option>7 ngày qua</option>
<option>Quý này</option>
</select>
<span class="material-symbols-outlined dashboard-select-icon" data-icon="keyboard_arrow_down">keyboard_arrow_down</span>
</div>
<div class="relative">
<select class="dashboard-select">
<option>Tất cả nền tảng</option>
<option>Booking.com</option>
<option>TripAdvisor</option>
<option>Google Maps</option>
</select>
<span class="material-symbols-outlined dashboard-select-icon" data-icon="keyboard_arrow_down">keyboard_arrow_down</span>
</div>
<div class="relative">
<select class="dashboard-select">
<option>Đa ngôn ngữ</option>
<option>Tiếng Việt</option>
<option>Tiếng Anh</option>
</select>
<span class="material-symbols-outlined dashboard-select-icon" data-icon="keyboard_arrow_down">keyboard_arrow_down</span>
</div>
</div>
<div class="dashboard-updated">
                    Cập nhật lần cuối: 10:45 AM, Hôm nay
                </div>
</div>
<!-- KPI Cards -->
<div class="dashboard-kpi-grid">
<div class="dashboard-kpi-card">
<div class="dashboard-kpi-header">
<p>Rating TB</p>
<span class="dashboard-kpi-icon bg-primary-container/10 text-primary"><span class="material-symbols-outlined" data-icon="star_rate">star_rate</span></span>
</div>
<div class="dashboard-kpi-main">
<h3>4.2<span class="dashboard-star">★</span></h3>
<div class="dashboard-kpi-delta text-primary">
<span class="material-symbols-outlined" data-icon="trending_up">trending_up</span>
<span>+0.3</span>
<svg class="dashboard-sparkline" viewBox="0 0 84 28" aria-hidden="true"><path d="M2 21 C12 18, 16 12, 25 15 S39 24, 48 16 S63 6, 82 8"></path></svg>
</div>
</div>
</div>
<div class="dashboard-kpi-card">
<div class="dashboard-kpi-header">
<p>Tổng đánh giá</p>
<span class="dashboard-kpi-icon bg-tertiary-container/10 text-tertiary"><span class="material-symbols-outlined" data-icon="forum">forum</span></span>
</div>
<div class="dashboard-kpi-main">
<h3>1,247</h3>
<div class="dashboard-kpi-delta text-primary">
<span class="material-symbols-outlined" data-icon="trending_up">trending_up</span>
<span>+89</span>
<svg class="dashboard-sparkline" viewBox="0 0 84 28" aria-hidden="true"><path d="M2 23 C11 20, 18 20, 25 16 S39 12, 47 14 S61 9, 82 5"></path></svg>
</div>
</div>
</div>
<div class="dashboard-kpi-card">
<div class="dashboard-kpi-header">
<p>Cảm xúc tích cực</p>
<span class="dashboard-kpi-icon bg-emerald-100 text-emerald-600"><span class="material-symbols-outlined" data-icon="sentiment_very_satisfied" style="font-variation-settings: 'FILL' 1;">sentiment_very_satisfied</span></span>
</div>
<div class="dashboard-kpi-main">
<h3>68%</h3>
<div class="dashboard-kpi-delta text-primary">
<span class="material-symbols-outlined" data-icon="trending_up">trending_up</span>
<span>+5%</span>
<svg class="dashboard-sparkline" viewBox="0 0 84 28" aria-hidden="true"><path d="M2 19 C13 11, 19 14, 27 12 S42 10, 51 9 S67 6, 82 4"></path></svg>
</div>
</div>
</div>
<div class="dashboard-kpi-card dashboard-kpi-card-alert">
<div class="dashboard-kpi-header">
<p>Cần xử lý</p>
<span class="dashboard-kpi-icon dashboard-kpi-icon-alert"><span class="material-symbols-outlined" data-icon="priority_high">priority_high</span></span>
</div>
<div class="dashboard-kpi-main">
<h3>14</h3>
<div class="dashboard-kpi-delta dashboard-kpi-warning">
<span class="material-symbols-outlined" data-icon="report">report</span>
<span>4 ưu tiên cao</span>
<svg class="dashboard-sparkline dashboard-sparkline-danger" viewBox="0 0 84 28" aria-hidden="true"><path d="M2 8 C12 10, 17 18, 27 14 S42 7, 52 12 S67 22, 82 18"></path></svg>
</div>
</div>
</div>
</div>
<!-- Main 70/30 Dashboard Layout -->
<div class="dashboard-workspace-grid">
<div class="dashboard-main-column">
<!-- Rating Trend -->
<section class="dashboard-card">
<div class="dashboard-card-header">
<div>
<h4>Rating theo thời gian</h4>
<p>Biến động điểm số trong 30 ngày qua, có mốc 1★, 3★ và 5★.</p>
</div>
<div class="dashboard-legend">
<span><i class="bg-primary"></i> Tháng này</span>
<span><i class="bg-outline-variant"></i> Tháng trước</span>
</div>
</div>
<div class="dashboard-line-chart">
<div class="dashboard-y-axis">
<span>5★</span>
<span>3★</span>
<span>1★</span>
</div>
<div class="dashboard-chart-stage">
<svg viewBox="0 0 640 260" preserveAspectRatio="none" aria-label="Rating trend chart">
<line x1="0" y1="30" x2="640" y2="30"></line>
<line x1="0" y1="130" x2="640" y2="130"></line>
<line x1="0" y1="230" x2="640" y2="230"></line>
<path class="dashboard-line-muted" d="M8 112 C80 126, 125 114, 178 120 S285 136, 348 116 S460 102, 528 110 S604 118, 632 108"></path>
<path class="dashboard-line-area" d="M8 98 C78 88, 124 102, 178 86 S286 72, 348 76 S460 54, 528 68 S604 50, 632 42 L632 230 L8 230 Z"></path>
<path class="dashboard-line-main" d="M8 98 C78 88, 124 102, 178 86 S286 72, 348 76 S460 54, 528 68 S604 50, 632 42"></path>
<circle class="dashboard-chart-point" cx="632" cy="42" r="6"></circle>
</svg>
<div class="dashboard-x-axis">
<span>Ngày 01</span>
<span>Ngày 07</span>
<span>Ngày 14</span>
<span>Ngày 21</span>
<span>Ngày 30</span>
</div>
</div>
</div>
</section>
<!-- Related Reviews -->
<section class="dashboard-card">
<div class="dashboard-card-header">
<div>
<h4>Review cần xử lý gấp</h4>
<p>AI ưu tiên các phản hồi có rủi ro ảnh hưởng rating và vận hành.</p>
</div>
<button class="dashboard-text-button" data-route="/reviews">Xem tất cả</button>
</div>
<div class="dashboard-review-list">
<article class="dashboard-review-item dashboard-review-negative">
<div class="dashboard-review-top">
<div class="dashboard-review-author">
<span class="dashboard-avatar">A</span>
<div>
<h5>Anna Müller</h5>
<p>2 sao · 2 giờ trước · Phòng ở</p>
</div>
</div>
<div class="dashboard-review-badges">
<span class="dashboard-badge dashboard-badge-google">Google</span>
<span class="dashboard-badge dashboard-badge-negative">Tiêu cực</span>
</div>
</div>
<p class="dashboard-review-text">Phòng khu B rất ồn sau 10PM, gọi lễ tân hai lần nhưng không được hỗ trợ kịp thời.</p>
<div class="dashboard-review-actions">
<button data-route="/reviews/reply">Phản hồi AI</button>
<button>Báo cáo phòng ban</button>
<button>Đánh dấu xử lý</button>
</div>
</article>
<article class="dashboard-review-item">
<div class="dashboard-review-top">
<div class="dashboard-review-author">
<span class="dashboard-avatar">M</span>
<div>
<h5>Minh Tran</h5>
<p>3 sao · Hôm nay · Ẩm thực</p>
</div>
</div>
<div class="dashboard-review-badges">
<span class="dashboard-badge dashboard-badge-booking">Booking</span>
<span class="dashboard-badge dashboard-badge-neutral">Trung tính</span>
</div>
</div>
<p class="dashboard-review-text">Bữa sáng ổn nhưng ít lựa chọn cho khách ăn chay. Khu vực buffet khá đông vào cuối tuần.</p>
<div class="dashboard-review-actions">
<button data-route="/reviews/reply">Phản hồi AI</button>
<button>Báo cáo F&amp;B</button>
<button>Đánh dấu xử lý</button>
</div>
</article>
<article class="dashboard-review-item">
<div class="dashboard-review-top">
<div class="dashboard-review-author">
<span class="dashboard-avatar">S</span>
<div>
<h5>Sophie Lee</h5>
<p>5 sao · Hôm qua · Dịch vụ</p>
</div>
</div>
<div class="dashboard-review-badges">
<span class="dashboard-badge dashboard-badge-tripadvisor">TripAdvisor</span>
<span class="dashboard-badge dashboard-badge-positive">Tích cực</span>
</div>
</div>
<p class="dashboard-review-text">Nhân viên tiền sảnh rất thân thiện, hỗ trợ check-in nhanh và gợi ý lịch trình địa phương hữu ích.</p>
<div class="dashboard-review-actions">
<button data-route="/reviews/reply">Cảm ơn bằng AI</button>
<button>Gửi marketing</button>
<button>Lưu điểm mạnh</button>
</div>
</article>
</div>
</section>
<!-- AI Insight -->
<section class="dashboard-ai-card">
<div class="dashboard-ai-icon">
<span class="material-symbols-outlined" data-icon="psychology" style="font-variation-settings: 'FILL' 1;">psychology</span>
</div>
<div>
<div class="flex items-center gap-sm mb-sm">
<h4>AI nhận xét tuần này</h4>
<span> Mới </span>
</div>
<p>Mức độ hài lòng chung đã cải thiện nhờ thái độ phục vụ tại sảnh chính. Tuy nhiên nhóm review về “giá trị tương xứng” đang giảm do phàn nàn chi phí dịch vụ đi kèm. Đề xuất: rà lại combo hoặc thêm tiện ích miễn phí nhỏ để cân bằng kỳ vọng khách hàng.</p>
</div>
</section>
</div>
<aside class="dashboard-side-column">
<!-- Sentiment x Platform -->
<section class="dashboard-card">
<div class="dashboard-card-header">
<div>
<h4>Sentiment theo nền tảng</h4>
<p>So sánh tỷ lệ tích cực, trung tính và tiêu cực.</p>
</div>
</div>
<div class="dashboard-stack-list">
<div class="dashboard-stack-row">
<div class="dashboard-stack-label"><span>Google</span><b>312</b></div>
<div class="dashboard-stack-bar"><span class="positive" style="width: 58%"></span><span class="neutral" style="width: 22%"></span><span class="negative" style="width: 20%"></span></div>
</div>
<div class="dashboard-stack-row">
<div class="dashboard-stack-label"><span>Booking</span><b>448</b></div>
<div class="dashboard-stack-bar"><span class="positive" style="width: 64%"></span><span class="neutral" style="width: 24%"></span><span class="negative" style="width: 12%"></span></div>
</div>
<div class="dashboard-stack-row">
<div class="dashboard-stack-label"><span>TripAdvisor</span><b>289</b></div>
<div class="dashboard-stack-bar"><span class="positive" style="width: 72%"></span><span class="neutral" style="width: 18%"></span><span class="negative" style="width: 10%"></span></div>
</div>
</div>
<div class="dashboard-stack-legend">
<span><i class="positive"></i>Tích cực</span>
<span><i class="neutral"></i>Trung tính</span>
<span><i class="negative"></i>Tiêu cực</span>
</div>
</section>
<!-- Aspect Sentiment -->
<section class="dashboard-card">
<div class="dashboard-card-header">
<div>
<h4>Sentiment theo khía cạnh</h4>
<p>Các chủ đề vận hành cần theo dõi.</p>
</div>
</div>
<div class="dashboard-aspect-list">
<div><span>Phòng ở</span><b>8.2/10</b><i style="width: 82%"></i></div>
<div><span>Dịch vụ</span><b>7.4/10</b><i style="width: 74%"></i></div>
<div><span>Tiện ích</span><b>6.9/10</b><i style="width: 69%"></i></div>
<div><span>Ẩm thực</span><b class="warning">5.8/10</b><i class="warning" style="width: 58%"></i></div>
<div><span>Giá trị</span><b class="danger">4.4/10</b><i class="danger" style="width: 44%"></i></div>
</div>
</section>
<!-- Recurring Issues -->
<section class="dashboard-card">
<div class="dashboard-card-header">
<div>
<h4>Vấn đề lặp lại</h4>
<p>Top cụm vấn đề có tần suất cao.</p>
</div>
</div>
<div class="dashboard-issue-list">
<div class="dashboard-issue-item danger"><span>43</span><div><b>Phòng quá ồn</b><p>Khu B sau 10PM</p></div></div>
<div class="dashboard-issue-item"><span>31</span><div><b>Bữa sáng nghèo nàn</b><p>Khách quốc tế nhắc nhiều</p></div></div>
<div class="dashboard-issue-item"><span>27</span><div><b>Check-in chậm</b><p>Cao điểm 14:00 - 15:30</p></div></div>
</div>
</section>
</aside>
</div>
</div>
<!-- Footer -->
<footer class="mt-auto w-full py-xl bg-surface-bright border-t border-outline-variant">
<div class="flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto px-lg">
<div class="mb-md md:mb-0">
${BRAND_FOOTER_WORDMARK_HTML}
<p class="font-body-sm text-body-sm text-on-surface-variant">© 2024 ReviewAI Tourism Intelligence. All rights reserved.</p>
</div>
<div class="flex gap-lg font-label-md text-on-surface-variant">
<a class="hover:text-primary transition-colors" href="#">Privacy Policy</a>
<a class="hover:text-primary transition-colors" href="#">Terms of Service</a>
<a class="hover:text-primary transition-colors" href="#">Contact Support</a>
<a class="hover:text-primary transition-colors" href="#">API Documentation</a>
</div>
</div>
</footer>`;
