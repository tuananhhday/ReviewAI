import { BRAND_HEADER_HTML } from '@/lib/brand';

export const layout = "public";
export const title = "ReviewAI - Tích hợp";
export const html = `<!-- Header / TopAppBar -->
<header class="h-[72px] w-full sticky top-0 z-50 bg-surface-container-lowest/90 backdrop-blur-md border-b border-outline-variant flex justify-between items-center px-lg lg:px-2xl">
${BRAND_HEADER_HTML}
<nav class="hidden md:flex items-center gap-2xl">
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="/">Tính năng</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="/danh-cho-ai">Dành cho ai</a>
<a class="font-label-md text-label-md text-primary font-bold" href="/tich-hop">Tích hợp</a>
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
<span class="material-symbols-outlined text-primary text-sm" data-icon="hub">hub</span>
<span class="text-primary font-label-md text-xs font-bold">Dữ liệu đánh giá tập trung</span>
</div>
<h1 class="hero-title font-display-lg mb-lg text-on-background" data-reveal="up" style="--reveal-delay: 150ms">Kết nối các nguồn đánh giá khách sạn vào <span class="hero-insight">một bảng điều khiển</span></h1>
<p class="hero-copy font-body-lg text-body-lg text-on-surface-variant mb-2xl max-w-2xl" data-reveal="up" style="--reveal-delay: 220ms">ReviewAI tích hợp với các nền tảng đánh giá và OTA để tự động gom đánh giá, đồng bộ dữ liệu, phát hiện lỗi kết nối và giữ cho đội ngũ luôn nhìn thấy bức tranh mới nhất.</p>
<div class="flex flex-col sm:flex-row gap-md" data-reveal="up" style="--reveal-delay: 290ms">
<button class="hero-cta-primary bg-primary-container text-on-primary px-2xl py-md rounded-md font-headline-sm text-headline-sm flex items-center justify-center gap-2" data-route="/register">
Bắt đầu kết nối
<span class="material-symbols-outlined" data-icon="arrow_forward">arrow_forward</span>
</button>
<button class="hero-cta-secondary border border-outline-variant text-on-surface px-2xl py-md rounded-md font-headline-sm text-headline-sm flex items-center justify-center gap-2" data-route="/demo">
<span class="material-symbols-outlined" data-icon="play_circle">play_circle</span>
Xem demo tích hợp
</button>
</div>
</div>
<div class="lg:col-span-6" data-reveal="right" style="--reveal-delay: 260ms">
<div class="integration-flow-visual">
<div class="integration-source-stack">
<div class="integration-flow-source is-online"><strong>Booking.com</strong><span>Đồng bộ 5 phút trước</span></div>
<div class="integration-flow-source is-online"><strong>Google Maps</strong><span>Đồng bộ 2 phút trước</span></div>
<div class="integration-flow-source is-warning"><strong>TripAdvisor</strong><span>Cần xác thực lại token</span></div>
<div class="integration-flow-source is-online"><strong>Agoda</strong><span>Đồng bộ 12 phút trước</span></div>
</div>
<div class="integration-flow-lines" aria-hidden="true"><i></i><i></i><i></i></div>
<div class="integration-ai-core">
<span class="material-symbols-outlined" data-icon="hub">hub</span>
<strong>ReviewAI</strong>
<small>Chuẩn hóa · phân tích · cảnh báo</small>
</div>
<div class="integration-dashboard-output">
<div><strong>1,247</strong><span>review hôm nay</span></div>
<div><strong>42</strong><span>vấn đề check-in</span></div>
<div><strong>95%</strong><span>dữ liệu hợp lệ</span></div>
</div>
</div>
</div>
</div>
</div>
</section>
<section class="py-3xl px-lg bg-surface-container-low">
<div class="max-w-7xl mx-auto">
<div class="text-center mb-2xl" data-reveal="up">
<h2 class="font-headline-lg text-headline-lg mb-md text-on-background">Tích hợp xử lý những việc gì?</h2>
<p class="font-body-lg text-on-surface-variant max-w-2xl mx-auto">Không chỉ là kéo đánh giá về. Tích hợp còn giúp kiểm soát chất lượng dữ liệu và cảnh báo khi nguồn bị gián đoạn.</p>
</div>
<div class="grid grid-cols-1 md:grid-cols-3 gap-lg">
<div class="bg-surface-container-lowest p-xl rounded-xl border border-outline-variant hover:shadow-xl transition-all" data-reveal="up" style="--reveal-delay: 80ms">
<span class="material-symbols-outlined text-primary text-4xl mb-md" data-icon="sync">sync</span>
<h3 class="font-headline-sm text-headline-sm mb-sm">Đồng bộ tự động</h3>
<p class="font-body-md text-on-surface-variant">Lấy đánh giá mới theo lịch, gom về một nơi và tránh việc nhân viên phải mở từng nền tảng.</p>
</div>
<div class="bg-surface-container-lowest p-xl rounded-xl border border-outline-variant hover:shadow-xl transition-all" data-reveal="up" style="--reveal-delay: 140ms">
<span class="material-symbols-outlined text-primary text-4xl mb-md" data-icon="translate">translate</span>
<h3 class="font-headline-sm text-headline-sm mb-sm">Chuẩn hóa đa ngôn ngữ</h3>
<p class="font-body-md text-on-surface-variant">Giữ ngôn ngữ gốc, hỗ trợ phân tích nhiều ngôn ngữ và gom insight theo cùng một hệ tiêu chí.</p>
</div>
<div class="bg-surface-container-lowest p-xl rounded-xl border border-outline-variant hover:shadow-xl transition-all" data-reveal="up" style="--reveal-delay: 200ms">
<span class="material-symbols-outlined text-primary text-4xl mb-md" data-icon="notifications_active">notifications_active</span>
<h3 class="font-headline-sm text-headline-sm mb-sm">Cảnh báo lỗi kết nối</h3>
<p class="font-body-md text-on-surface-variant">Phát hiện nguồn ngừng đồng bộ, token hết hạn hoặc dữ liệu bất thường để xử lý sớm.</p>
</div>
</div>
</div>
</section>
<section class="py-3xl px-lg bg-surface">
<div class="max-w-7xl mx-auto">
<div class="max-w-3xl mb-2xl" data-reveal="up">
<h2 class="font-headline-lg text-headline-lg mb-md text-on-background">Luồng kết nối đơn giản</h2>
<p class="font-body-lg text-on-surface-variant">Từ chọn nguồn OTA đến dashboard phân tích, đội vận hành luôn biết bước nào đang hoàn tất và nguồn nào cần chú ý.</p>
</div>
<div class="integration-timeline">
<div class="integration-timeline-step" data-reveal="up" style="--reveal-delay: 60ms"><span>1</span><h3>Chọn OTA</h3><p>Booking, Google, TripAdvisor, Agoda hoặc nguồn review nội bộ.</p></div>
<div class="integration-timeline-step" data-reveal="up" style="--reveal-delay: 120ms"><span>2</span><h3>Xác thực</h3><p>Kết nối tài khoản, chọn khách sạn và quyền dữ liệu cần đồng bộ.</p></div>
<div class="integration-timeline-step" data-reveal="up" style="--reveal-delay: 180ms"><span>3</span><h3>Đồng bộ</h3><p>Lấy review mới theo lịch, chuẩn hóa ngôn ngữ và loại bỏ bản ghi lỗi.</p></div>
<div class="integration-timeline-step" data-reveal="up" style="--reveal-delay: 240ms"><span>4</span><h3>Phân tích</h3><p>Đưa insight, top issue và cảnh báo vào dashboard vận hành.</p></div>
</div>
</div>
</section>
<section class="py-3xl px-lg bg-on-secondary-fixed text-center">
<div class="max-w-4xl mx-auto" data-reveal="scale">
<h2 class="font-headline-lg text-headline-lg text-on-secondary mb-md">Muốn xem màn hình tích hợp thực tế?</h2>
<p class="font-body-lg text-on-secondary-container mb-xl">Mở demo để xem trạng thái đồng bộ, nút kết nối lại và lịch sử nguồn dữ liệu.</p>
<button class="bg-primary-container text-on-primary px-3xl py-md rounded-lg font-headline-sm text-headline-sm hover:shadow-xl transition-all active:scale-95" data-route="/demo">Xem demo tích hợp OTA</button>
</div>
</section>
</main>
<footer class="w-full bg-surface-bright border-t border-outline-variant py-lg">
<div class="max-w-7xl mx-auto px-lg flex flex-col sm:flex-row justify-between items-center gap-sm text-body-sm text-on-surface-variant">
<p>© 2026 ReviewAI. Đã đăng ký bản quyền.</p>
<div class="flex gap-lg"><a class="hover:text-primary transition-colors" href="/">Trang giới thiệu</a><a class="hover:text-primary transition-colors" href="/danh-cho-ai">Dành cho ai</a><a class="hover:text-primary transition-colors" href="/demo">Demo</a></div>
</div>
</footer>`;
