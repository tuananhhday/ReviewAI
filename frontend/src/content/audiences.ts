import { BRAND_HEADER_HTML } from '@/lib/brand';

export const layout = "public";
export const title = "ReviewAI - Dành cho ai";
export const html = `<!-- Header / TopAppBar -->
<header class="h-[72px] w-full sticky top-0 z-50 bg-surface-container-lowest/90 backdrop-blur-md border-b border-outline-variant flex justify-between items-center px-lg lg:px-2xl">
${BRAND_HEADER_HTML}
<nav class="hidden md:flex items-center gap-2xl">
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="/">Tính năng</a>
<a class="font-label-md text-label-md text-primary font-bold" href="/danh-cho-ai">Dành cho ai</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="/tich-hop">Tích hợp</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="/demo">Demo</a>
</nav>
<div class="flex items-center gap-md">
<button class="font-label-md text-label-md text-on-surface px-md py-sm hover:bg-surface-container-low rounded-md transition-all active:scale-95" data-route="/login">Đăng nhập</button>
<button class="bg-primary-container text-on-primary font-label-md text-label-md px-lg py-sm rounded-md shadow-sm hover:shadow-md hover:brightness-105 transition-all duration-300 active:scale-[0.98]" data-route="/register">Dùng thử miễn phí</button>
</div>
</header>
<main>
<section class="relative px-lg pt-28 pb-36 hero-premium-bg overflow-hidden">
<div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-2xl items-center">
<div class="lg:col-span-6">
<div class="inline-flex items-center gap-2 bg-white/70 border border-outline-variant px-md py-1 rounded-full mb-lg shadow-sm" data-reveal="up" style="--reveal-delay: 80ms">
<span class="material-symbols-outlined text-primary text-sm" data-icon="groups">groups</span>
<span class="text-primary font-label-md text-xs font-bold">Designed for hospitality teams</span>
</div>
<h1 class="hero-title font-display-lg mb-lg text-on-background" data-reveal="up" style="--reveal-delay: 150ms">Dành cho đội ngũ muốn <span class="hero-insight">hiểu khách nhanh hơn</span></h1>
<p class="hero-copy font-body-lg text-body-lg text-on-surface-variant mb-2xl max-w-2xl" data-reveal="up" style="--reveal-delay: 220ms">ReviewAI phù hợp với khách sạn, khu nghỉ dưỡng và chuỗi lưu trú cần gom đánh giá từ nhiều nguồn, phát hiện vấn đề vận hành và ưu tiên hành động có tác động thật.</p>
<div class="flex flex-col sm:flex-row gap-md" data-reveal="up" style="--reveal-delay: 290ms">
<button class="hero-cta-primary bg-primary-container text-on-primary px-2xl py-md rounded-md font-headline-sm text-headline-sm flex items-center justify-center gap-2" data-route="/register">
Dùng thử miễn phí
<span class="material-symbols-outlined" data-icon="arrow_forward">arrow_forward</span>
</button>
<button class="hero-cta-secondary border border-outline-variant text-on-surface px-2xl py-md rounded-md font-headline-sm text-headline-sm flex items-center justify-center gap-2" data-route="/demo">
<span class="material-symbols-outlined" data-icon="play_circle">play_circle</span>
Xem demo sản phẩm
</button>
</div>
</div>
<div class="lg:col-span-6" data-reveal="right" style="--reveal-delay: 260ms">
<div class="audience-hero-visual">
<div class="audience-review-card audience-review-card-negative">
<span>Booking.com</span>
<p>“Check-in quá lâu, khách phải chờ gần 25 phút ở sảnh.”</p>
</div>
<div class="audience-review-card">
<span>Google</span>
<p>“Nhân viên thân thiện nhưng quy trình nhận phòng cuối tuần hơi chậm.”</p>
</div>
<div class="audience-ai-node">
<span class="material-symbols-outlined" data-icon="auto_awesome">auto_awesome</span>
<strong>AI gộp 32 review tương tự</strong>
<small>Vấn đề: check-in chậm · Bộ phận: lễ tân</small>
</div>
<div class="audience-task-card">
<div><span class="material-symbols-outlined" data-icon="assignment_turned_in">assignment_turned_in</span><strong>Task ưu tiên</strong></div>
<p>Tăng nhân sự quầy lễ tân khung 14:00-16:00 cuối tuần này.</p>
<small>Tác động dự kiến: giảm 18% review tiêu cực về check-in</small>
</div>
</div>
</div>
</div>
</section>
<section class="bg-surface-container-lowest py-xl border-y border-outline-variant overflow-hidden" data-reveal="up">
<div class="max-w-7xl mx-auto px-lg">
<p class="text-center font-label-md text-on-secondary-container mb-lg uppercase">Được tin dùng bởi đội vận hành khách sạn &amp; resort</p>
<div class="grid grid-cols-2 md:grid-cols-5 gap-md">
<div class="trust-logo-tile" data-reveal="up" style="--reveal-delay: 60ms"><img src="/resorts/intercontinental.png" alt="InterContinental Danang"/><span>InterContinental Danang</span></div>
<div class="trust-logo-tile" data-reveal="up" style="--reveal-delay: 120ms"><img src="/resorts/amanoi.png" alt="Amanoi Resort"/><span>Amanoi Resort</span></div>
<div class="trust-logo-tile" data-reveal="up" style="--reveal-delay: 180ms"><img src="/resorts/jw_marriott.png" alt="JW Marriott"/><span>JW Marriott</span></div>
<div class="trust-logo-tile" data-reveal="up" style="--reveal-delay: 240ms"><img src="/resorts/six_senses.png" alt="Six Senses"/><span>Six Senses</span></div>
<div class="trust-logo-tile col-span-2 md:col-span-1" data-reveal="up" style="--reveal-delay: 300ms"><img src="/resorts/capella.png" alt="Capella Hanoi"/><span>Capella Hanoi</span></div>
</div>
</div>
</section>
<section class="py-3xl px-lg bg-surface-container-low">
<div class="max-w-7xl mx-auto">
<div class="text-center mb-2xl" data-reveal="up">
<h2 class="font-headline-lg text-headline-lg mb-md text-on-background">Những nhóm dùng ReviewAI hiệu quả nhất</h2>
<p class="font-body-lg text-on-surface-variant max-w-2xl mx-auto">Mỗi vai trò nhìn cùng một dữ liệu theo cách phục vụ công việc hằng ngày của họ.</p>
</div>
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-lg">
<div class="audience-role-card" data-reveal="up" style="--reveal-delay: 60ms">
<span class="material-symbols-outlined" data-icon="hotel">hotel</span>
<h3>Chủ khách sạn độc lập</h3>
<div class="audience-pain"><b>Trước</b><p>Mất hàng giờ đọc review từ từng OTA nhưng vẫn bỏ sót lỗi lặp lại.</p></div>
<div class="audience-outcome"><b>Sau</b><p>Dashboard ưu tiên việc cần xử lý theo mức ảnh hưởng đến điểm hài lòng.</p></div>
</div>
<div class="audience-role-card" data-reveal="up" style="--reveal-delay: 120ms">
<span class="material-symbols-outlined" data-icon="villa">villa</span>
<h3>Resort cao cấp</h3>
<div class="audience-pain"><b>Trước</b><p>Không biết dịch vụ nào bị phàn nàn nhiều nhất giữa phòng, F&amp;B và tiện ích.</p></div>
<div class="audience-outcome"><b>Sau</b><p>AI nhóm review theo bộ phận để quản lý thấy đúng điểm nghẽn trải nghiệm.</p></div>
</div>
<div class="audience-role-card" data-reveal="up" style="--reveal-delay: 180ms">
<span class="material-symbols-outlined" data-icon="apartment">apartment</span>
<h3>Chuỗi khách sạn</h3>
<div class="audience-pain"><b>Trước</b><p>Khó so sánh chi nhánh nào đang tụt chuẩn vì dữ liệu phân tán theo vùng.</p></div>
<div class="audience-outcome"><b>Sau</b><p>Benchmark từng cơ sở theo sentiment, top issue và tốc độ phản hồi.</p></div>
</div>
<div class="audience-role-card" data-reveal="up" style="--reveal-delay: 240ms">
<span class="material-symbols-outlined" data-icon="support_agent">support_agent</span>
<h3>Đội vận hành &amp; CSKH</h3>
<div class="audience-pain"><b>Trước</b><p>Phản hồi khách chậm và thiếu nhất quán giữa các ca vận hành.</p></div>
<div class="audience-outcome"><b>Sau</b><p>AI soạn bản nháp phản hồi, gắn vấn đề với task và trạng thái xử lý.</p></div>
</div>
</div>
</div>
</section>
<section class="py-3xl px-lg bg-surface">
<div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-xl items-center">
<div class="lg:col-span-5" data-reveal="left">
<p class="font-label-md text-primary font-bold mb-sm uppercase">Use case thực tế</p>
<h2 class="font-headline-lg text-headline-lg mb-md text-on-background">Từ một phàn nàn thành việc cần xử lý</h2>
<p class="font-body-lg text-on-surface-variant">ReviewAI giúp đội khách sạn không chỉ biết khách đang nói gì, mà còn biết nên giao việc nào, cho ai, và theo dõi kết quả ra sao.</p>
</div>
<div class="lg:col-span-7 audience-case-flow" data-reveal="right" style="--reveal-delay: 120ms">
<div><span>1</span><strong>Khách phản ánh</strong><p>“Check-in quá lâu vào cuối tuần.”</p></div>
<div><span>2</span><strong>AI gom cụm</strong><p>32 review tương tự từ Booking, Google và TripAdvisor.</p></div>
<div><span>3</span><strong>Tạo task</strong><p>Giao lễ tân mở thêm quầy trong khung 14:00-16:00.</p></div>
<div><span>4</span><strong>Phản hồi khách</strong><p>Gợi ý câu trả lời đúng giọng thương hiệu để quản lý duyệt.</p></div>
</div>
</div>
</section>
<section class="py-3xl px-lg bg-surface">
<div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-lg">
<div class="lg:col-span-1" data-reveal="left">
<h2 class="font-headline-lg text-headline-lg mb-md text-on-background">Khi nào bạn nên dùng?</h2>
<p class="font-body-lg text-on-surface-variant">Nếu đánh giá đang nằm rải rác ở nhiều nơi và đội ngũ mất thời gian đọc thủ công, ReviewAI giúp biến dữ liệu đó thành việc cụ thể.</p>
</div>
<div class="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-md">
<div class="p-lg rounded-xl bg-surface-container-low border border-outline-variant" data-reveal="up" style="--reveal-delay: 80ms"><h3 class="font-headline-sm mb-sm">Đánh giá tăng nhanh</h3><p class="font-body-md text-on-surface-variant">Không thể đọc hết từng đánh giá nhưng vẫn cần nắm vấn đề nổi bật mỗi ngày.</p></div>
<div class="p-lg rounded-xl bg-surface-container-low border border-outline-variant" data-reveal="up" style="--reveal-delay: 140ms"><h3 class="font-headline-sm mb-sm">Nhiều nền tảng OTA</h3><p class="font-body-md text-on-surface-variant">Booking, Google, TripAdvisor, Agoda có dữ liệu khác nhau và cần gom lại một nơi.</p></div>
<div class="p-lg rounded-xl bg-surface-container-low border border-outline-variant" data-reveal="up" style="--reveal-delay: 200ms"><h3 class="font-headline-sm mb-sm">Khó ưu tiên xử lý</h3><p class="font-body-md text-on-surface-variant">Có quá nhiều phản hồi nhưng chưa biết vấn đề nào ảnh hưởng điểm đánh giá nhiều nhất.</p></div>
<div class="p-lg rounded-xl bg-surface-container-low border border-outline-variant" data-reveal="up" style="--reveal-delay: 260ms"><h3 class="font-headline-sm mb-sm">Cần báo cáo cho quản lý</h3><p class="font-body-md text-on-surface-variant">Muốn có dashboard và báo cáo rõ ràng thay vì tổng hợp thủ công bằng bảng tính.</p></div>
</div>
</div>
</section>
<section class="py-3xl px-lg bg-on-secondary-fixed text-center">
<div class="max-w-4xl mx-auto" data-reveal="scale">
<h2 class="font-headline-lg text-headline-lg text-on-secondary mb-md">Muốn xem ReviewAI hợp với mô hình của bạn thế nào?</h2>
<p class="font-body-lg text-on-secondary-container mb-xl">Bắt đầu bằng demo để thấy luồng dữ liệu review, cảnh báo và ưu tiên hành động.</p>
<button class="bg-primary-container text-on-primary px-3xl py-md rounded-lg font-headline-sm text-headline-sm hover:shadow-xl transition-all active:scale-95" data-route="/demo">Xem demo theo vai trò</button>
</div>
</section>
</main>
<footer class="w-full bg-surface-bright border-t border-outline-variant py-lg">
<div class="max-w-7xl mx-auto px-lg flex flex-col sm:flex-row justify-between items-center gap-sm text-body-sm text-on-surface-variant">
<p>© 2026 ReviewAI. Đã đăng ký bản quyền.</p>
<div class="flex gap-lg"><a class="hover:text-primary transition-colors" href="/">Trang giới thiệu</a><a class="hover:text-primary transition-colors" href="/tich-hop">Tích hợp</a><a class="hover:text-primary transition-colors" href="/demo">Demo</a></div>
</div>
</footer>`;
