export const layout = "public";
export const title = "ReviewAI - Tích hợp";
export const html = `<!-- Header / TopAppBar -->
<header class="h-[72px] w-full sticky top-0 z-50 bg-surface-container-lowest/90 backdrop-blur-md border-b border-outline-variant flex justify-between items-center px-lg lg:px-2xl">
<a class="flex items-center gap-2" href="/">
<span class="material-symbols-outlined text-primary text-3xl" data-icon="leaderboard">leaderboard</span>
<span class="font-headline-md text-headline-md font-bold text-primary">ReviewAI</span>
</a>
<nav class="hidden md:flex items-center gap-2xl">
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="/">Tính năng</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="/danh-cho-ai">Dành cho ai</a>
<a class="font-label-md text-label-md text-primary font-bold" href="/tich-hop">Tích hợp</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="/dashboard">Demo</a>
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
<div class="inline-flex items-center gap-2 bg-white/70 border border-outline-variant px-md py-1 rounded-full mb-lg shadow-sm">
<span class="material-symbols-outlined text-primary text-sm" data-icon="hub">hub</span>
<span class="text-primary font-label-md text-xs font-bold">Review data in one place</span>
</div>
<h1 class="hero-title font-display-lg mb-lg text-on-background">Kết nối các nguồn review khách sạn vào <span class="hero-insight">một dashboard</span></h1>
<p class="hero-copy font-body-lg text-body-lg text-on-surface-variant mb-2xl max-w-2xl">ReviewAI tích hợp với các nền tảng review và OTA để tự động gom đánh giá, đồng bộ dữ liệu, phát hiện lỗi kết nối và giữ cho đội ngũ luôn nhìn thấy bức tranh mới nhất.</p>
<div class="flex flex-col sm:flex-row gap-md">
<button class="hero-cta-primary bg-primary-container text-on-primary px-2xl py-md rounded-md font-headline-sm text-headline-sm flex items-center justify-center gap-2" data-route="/register">
Bắt đầu kết nối
<span class="material-symbols-outlined" data-icon="arrow_forward">arrow_forward</span>
</button>
<button class="hero-cta-secondary border border-outline-variant text-on-surface px-2xl py-md rounded-md font-headline-sm text-headline-sm flex items-center justify-center gap-2" data-route="/dashboard">
<span class="material-symbols-outlined" data-icon="play_circle">play_circle</span>
Xem demo
</button>
</div>
</div>
<div class="lg:col-span-6">
<div class="integration-preview-frame bg-surface-container-lowest border border-outline-variant rounded-2xl p-xl">
<div class="grid grid-cols-2 gap-md">
<div class="integration-source-card p-lg rounded-xl bg-surface-container-low border border-outline-variant"><span class="material-symbols-outlined text-primary text-3xl mb-sm" data-icon="travel_explore">travel_explore</span><p class="font-label-md font-bold">TripAdvisor</p><p class="text-body-sm text-on-surface-variant">Review du khách quốc tế</p></div>
<div class="integration-source-card p-lg rounded-xl bg-surface-container-low border border-outline-variant"><span class="material-symbols-outlined text-primary text-3xl mb-sm" data-icon="hotel">hotel</span><p class="font-label-md font-bold">Booking.com</p><p class="text-body-sm text-on-surface-variant">Đánh giá lưu trú</p></div>
<div class="integration-source-card p-lg rounded-xl bg-surface-container-low border border-outline-variant"><span class="material-symbols-outlined text-primary text-3xl mb-sm" data-icon="map">map</span><p class="font-label-md font-bold">Google Maps</p><p class="text-body-sm text-on-surface-variant">Rating địa điểm</p></div>
<div class="integration-source-card p-lg rounded-xl bg-surface-container-low border border-outline-variant"><span class="material-symbols-outlined text-primary text-3xl mb-sm" data-icon="language">language</span><p class="font-label-md font-bold">Agoda &amp; OTA</p><p class="text-body-sm text-on-surface-variant">Nguồn mở rộng</p></div>
</div>
</div>
</div>
</div>
</section>
<section class="py-3xl px-lg bg-surface-container-low">
<div class="max-w-7xl mx-auto">
<div class="text-center mb-2xl">
<h2 class="font-headline-lg text-headline-lg mb-md text-on-background">Tích hợp xử lý những việc gì?</h2>
<p class="font-body-lg text-on-surface-variant max-w-2xl mx-auto">Không chỉ là kéo review về. Tích hợp còn giúp kiểm soát chất lượng dữ liệu và cảnh báo khi nguồn bị gián đoạn.</p>
</div>
<div class="grid grid-cols-1 md:grid-cols-3 gap-lg">
<div class="bg-surface-container-lowest p-xl rounded-xl border border-outline-variant hover:shadow-xl transition-all">
<span class="material-symbols-outlined text-primary text-4xl mb-md" data-icon="sync">sync</span>
<h3 class="font-headline-sm text-headline-sm mb-sm">Đồng bộ tự động</h3>
<p class="font-body-md text-on-surface-variant">Lấy review mới theo lịch, gom về một nơi và tránh việc nhân viên phải mở từng nền tảng.</p>
</div>
<div class="bg-surface-container-lowest p-xl rounded-xl border border-outline-variant hover:shadow-xl transition-all">
<span class="material-symbols-outlined text-primary text-4xl mb-md" data-icon="translate">translate</span>
<h3 class="font-headline-sm text-headline-sm mb-sm">Chuẩn hóa đa ngôn ngữ</h3>
<p class="font-body-md text-on-surface-variant">Giữ ngôn ngữ gốc, hỗ trợ phân tích nhiều ngôn ngữ và gom insight theo cùng một hệ tiêu chí.</p>
</div>
<div class="bg-surface-container-lowest p-xl rounded-xl border border-outline-variant hover:shadow-xl transition-all">
<span class="material-symbols-outlined text-primary text-4xl mb-md" data-icon="notifications_active">notifications_active</span>
<h3 class="font-headline-sm text-headline-sm mb-sm">Cảnh báo lỗi kết nối</h3>
<p class="font-body-md text-on-surface-variant">Phát hiện nguồn ngừng đồng bộ, token hết hạn hoặc dữ liệu bất thường để xử lý sớm.</p>
</div>
</div>
</div>
</section>
<section class="py-3xl px-lg bg-surface">
<div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
<div class="lg:col-span-5">
<h2 class="font-headline-lg text-headline-lg mb-md text-on-background">Luồng kết nối đơn giản</h2>
<p class="font-body-lg text-on-surface-variant">Trang tích hợp trong dashboard giúp đội vận hành biết nguồn nào đang hoạt động, nguồn nào cần kết nối lại và lịch sử đồng bộ gần nhất.</p>
</div>
<div class="lg:col-span-7 grid grid-cols-1 gap-md">
<div class="flex gap-md p-lg rounded-xl bg-surface-container-low border border-outline-variant"><div class="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold shrink-0">1</div><div><h3 class="font-headline-sm mb-xs">Chọn nền tảng</h3><p class="font-body-md text-on-surface-variant">Chọn Booking.com, TripAdvisor, Google Maps hoặc nguồn OTA cần theo dõi.</p></div></div>
<div class="flex gap-md p-lg rounded-xl bg-surface-container-low border border-outline-variant"><div class="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold shrink-0">2</div><div><h3 class="font-headline-sm mb-xs">Kết nối tài khoản</h3><p class="font-body-md text-on-surface-variant">Xác thực nguồn dữ liệu, chọn khách sạn/cơ sở và thiết lập lịch đồng bộ.</p></div></div>
<div class="flex gap-md p-lg rounded-xl bg-surface-container-low border border-outline-variant"><div class="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold shrink-0">3</div><div><h3 class="font-headline-sm mb-xs">Phân tích và cảnh báo</h3><p class="font-body-md text-on-surface-variant">Review mới đi vào dashboard, AI phân tích sentiment, vấn đề lặp lại và cảnh báo cần xử lý.</p></div></div>
</div>
</div>
</section>
<section class="py-3xl px-lg bg-on-secondary-fixed text-center">
<div class="max-w-4xl mx-auto">
<h2 class="font-headline-lg text-headline-lg text-on-secondary mb-md">Muốn xem màn hình tích hợp thực tế?</h2>
<p class="font-body-lg text-on-secondary-container mb-xl">Mở demo để xem trạng thái đồng bộ, nút kết nối lại và lịch sử nguồn dữ liệu.</p>
<button class="bg-primary-container text-on-primary px-3xl py-md rounded-lg font-headline-sm text-headline-sm hover:shadow-xl transition-all active:scale-95" data-route="/integrations">Xem màn hình tích hợp</button>
</div>
</section>
</main>
<footer class="w-full bg-surface-bright border-t border-outline-variant py-lg">
<div class="max-w-7xl mx-auto px-lg flex flex-col sm:flex-row justify-between items-center gap-sm text-body-sm text-on-surface-variant">
<p>© 2026 ReviewAI. All rights reserved.</p>
<div class="flex gap-lg"><a class="hover:text-primary transition-colors" href="/">Trang giới thiệu</a><a class="hover:text-primary transition-colors" href="/danh-cho-ai">Dành cho ai</a><a class="hover:text-primary transition-colors" href="/dashboard">Demo</a></div>
</div>
</footer>`;
