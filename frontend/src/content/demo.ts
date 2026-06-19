import { BRAND_HEADER_HTML, BRAND_FOOTER_HTML } from '@/lib/brand';

export const layout = "public";
export const title = "ReviewAI - Demo sản phẩm";
export const html = `<!-- Header / TopAppBar -->
<header class="h-[72px] w-full sticky top-0 z-50 bg-surface-container-lowest/90 backdrop-blur-md border-b border-outline-variant flex justify-between items-center px-lg lg:px-2xl">
${BRAND_HEADER_HTML}
<nav class="hidden md:flex items-center gap-2xl">
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="/">Tính năng</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="/danh-cho-ai">Dành cho ai</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="/tich-hop">Tích hợp</a>
<a class="font-label-md text-label-md text-primary font-bold" href="/demo">Demo</a>
</nav>
<div class="flex items-center gap-md">
<button class="hidden sm:inline-flex font-label-md text-label-md text-on-surface px-md py-sm hover:bg-surface-container-low rounded-md transition-all active:scale-95" data-route="/login">Đăng nhập</button>
<button class="hidden sm:inline-flex bg-primary-container text-on-primary font-label-md text-label-md px-lg py-sm rounded-md shadow-sm hover:shadow-md hover:brightness-105 transition-all duration-300 active:scale-[0.98]" data-route="/register">Dùng thử miễn phí</button>
</div>
</header>
<main>
<section class="relative px-lg hero-premium-bg overflow-hidden">
<div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-2xl items-center pt-24 pb-20 lg:pt-28 lg:pb-24">
<div class="lg:col-span-6 z-10">
<div class="inline-flex items-center gap-2 bg-white/80 border border-outline-variant px-md py-1 rounded-full mb-lg shadow-sm" data-reveal="up" style="--reveal-delay: 80ms">
<span class="material-symbols-outlined text-primary text-sm" data-icon="play_circle">play_circle</span>
<span class="text-primary font-label-md text-xs font-bold">Video, ảnh giao diện và hướng dẫn sử dụng</span>
</div>
<h1 class="hero-title font-display-lg mb-lg text-on-background" data-reveal="up" style="--reveal-delay: 150ms">
                        Xem ReviewAI hoạt động từ <span class="hero-insight">đăng nhập đến dashboard vận hành</span>
                    </h1>
<p class="hero-copy font-body-lg text-body-lg text-on-surface-variant mb-xl max-w-2xl" data-reveal="up" style="--reveal-delay: 220ms">
                        Khám phá luồng demo với màn hình đăng nhập, dashboard phân tích review, tích hợp OTA, AI analysis và phản hồi đánh giá. Trang này giúp bạn nhìn nhanh sản phẩm trước khi đăng nhập dùng thử dashboard.
                    </p>
<div class="flex flex-col sm:flex-row gap-md mb-xl" data-reveal="up" style="--reveal-delay: 290ms">
<a class="hero-cta-primary bg-primary-container text-on-primary px-2xl py-md rounded-md font-headline-sm flex items-center justify-center gap-2" href="#video-demo">
                            Xem video demo
                            <span class="material-symbols-outlined" data-icon="south">south</span>
</a>
<button class="hero-cta-secondary border border-outline-variant text-on-surface px-2xl py-md rounded-md font-headline-sm flex items-center justify-center gap-2" data-route="/login?redirect=/dashboard">
<span class="material-symbols-outlined" data-icon="login">login</span>
                            Đăng nhập để dùng thử dashboard
                        </button>
</div>
<div class="hero-proof-grid" data-reveal="up" style="--reveal-delay: 360ms">
<div>
<strong>5 phút</strong>
<span>xem toàn bộ luồng</span>
</div>
<div>
<strong>6 màn hình</strong>
<span>giao diện chính</span>
</div>
<div>
<strong>Demo live</strong>
<span>sau đăng nhập</span>
</div>
</div>
</div>
<div class="lg:col-span-6 relative" data-reveal="right" style="--reveal-delay: 260ms">
<div class="demo-hero-device demo-visual-dashboard" aria-label="Khung dashboard ReviewAI mẫu">
<div class="demo-device-topbar"><span></span><span></span><span></span></div>
<div class="demo-device-metrics">
<div><strong>78%</strong><span>Sentiment tích cực</span></div>
<div><strong>42</strong><span>Top issue</span></div>
<div><strong>5 OTA</strong><span>Đang đồng bộ</span></div>
</div>
<div class="demo-device-main">
<div class="demo-device-chart"><i style="height:42%"></i><i style="height:56%"></i><i style="height:48%"></i><i style="height:72%"></i><i style="height:64%"></i><i style="height:86%"></i></div>
<div class="demo-device-feed"><span></span><span></span><span></span><span></span></div>
</div>
<div class="demo-hero-badge">
<span class="material-symbols-outlined" data-icon="auto_awesome">auto_awesome</span>
<span>AI tóm tắt vấn đề cần xử lý hôm nay</span>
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

<section id="video-demo" class="py-3xl px-lg bg-surface-container-low">
<div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-xl items-center">
<div class="lg:col-span-7 demo-video-card" data-reveal="scale">
<div class="demo-video-stage demo-video-placeholder">
<div class="demo-video-frame-ui" aria-hidden="true">
<div class="demo-video-frame-header"><span></span><span></span></div>
<div class="demo-video-frame-body">
<div class="demo-video-frame-sidebar"><span></span><span></span><span></span><span></span></div>
<div class="demo-video-frame-content">
<div class="demo-video-frame-chart"><i style="height:48%"></i><i style="height:62%"></i><i style="height:54%"></i><i style="height:78%"></i><i style="height:70%"></i></div>
<div class="demo-video-frame-list"><span></span><span></span><span></span></div>
</div>
</div>
</div>
<button class="demo-play-button" aria-label="Đăng nhập để dùng thử dashboard" data-route="/login?redirect=/dashboard">
<span class="material-symbols-outlined" data-icon="play_arrow">play_arrow</span>
</button>
</div>
<div class="demo-video-caption">
<span class="material-symbols-outlined" data-icon="movie">movie</span>
<span>Video demo có thể thay bằng file thật sau khi quay walkthrough sản phẩm.</span>
</div>
</div>
<div class="lg:col-span-5" data-reveal="up" style="--reveal-delay: 120ms">
<h2 class="font-headline-lg text-headline-lg mb-md text-on-background">Video demo: từ dữ liệu review đến hành động</h2>
<p class="font-body-lg text-on-surface-variant mb-xl">Video demo nên tập trung vào hành trình thực tế: đăng nhập, xem sentiment, mở vấn đề lặp lại, kiểm tra nguồn OTA và duyệt phản hồi AI.</p>
<div class="demo-video-points">
<div><strong>01</strong><span>Đăng nhập bằng tài khoản quản lý mẫu</span></div>
<div><strong>02</strong><span>Mở dashboard sentiment và top issue</span></div>
<div><strong>03</strong><span>Đi từ insight sang ưu tiên hành động</span></div>
</div>
</div>
</div>
</section>

<section class="py-3xl px-lg bg-surface">
<div class="max-w-7xl mx-auto">
<div class="text-center mb-3xl" data-reveal="up">
<h2 class="font-headline-lg text-headline-lg mb-md text-on-background">Ảnh giao diện chính</h2>
<p class="font-body-lg text-on-surface-variant max-w-2xl mx-auto">Các màn hình mẫu giúp bạn hình dung ReviewAI sau đăng nhập, từ quản lý nguồn review đến phân tích AI và phản hồi khách.</p>
</div>
<div class="demo-gallery-grid">
<article class="demo-shot-card" data-reveal="up" style="--reveal-delay: 60ms">
<div class="demo-shot-visual demo-shot-login" aria-label="Khung ảnh đăng nhập ReviewAI"><span></span><i></i><i></i><i></i></div>
<div><span>01</span><h3>Đăng nhập</h3><p>Truy cập bằng tài khoản quản lý hoặc tài khoản demo.</p></div>
</article>
<article class="demo-shot-card" data-reveal="up" style="--reveal-delay: 120ms">
<div class="demo-shot-visual demo-shot-dashboard" aria-label="Khung ảnh dashboard ReviewAI"><span></span><i></i><i></i><i></i></div>
<div><span>02</span><h3>Dashboard vận hành</h3><p>Theo dõi điểm hài lòng, sentiment, review mới và vấn đề cần ưu tiên.</p></div>
</article>
<article class="demo-shot-card" data-reveal="up" style="--reveal-delay: 180ms">
<div class="demo-shot-visual demo-shot-integrations" aria-label="Khung ảnh tích hợp OTA"><span></span><i></i><i></i><i></i></div>
<div><span>03</span><h3>Tích hợp OTA</h3><p>Kiểm tra trạng thái đồng bộ Booking, Google, TripAdvisor và Agoda.</p></div>
</article>
<article class="demo-shot-card" data-reveal="up" style="--reveal-delay: 60ms">
<div class="demo-shot-visual demo-shot-analysis" aria-label="Khung ảnh phân tích AI"><span></span><i></i><i></i><i></i></div>
<div><span>04</span><h3>Phân tích AI</h3><p>Gom nhóm cảm xúc, khía cạnh dịch vụ và nguyên nhân lặp lại.</p></div>
</article>
<article class="demo-shot-card" data-reveal="up" style="--reveal-delay: 120ms">
<div class="demo-shot-visual demo-shot-reply" aria-label="Khung ảnh phản hồi đánh giá bằng AI"><span></span><i></i><i></i><i></i></div>
<div><span>05</span><h3>AI phản hồi review</h3><p>Tạo bản nháp phản hồi đúng giọng thương hiệu để quản lý duyệt.</p></div>
</article>
<article class="demo-shot-card" data-reveal="up" style="--reveal-delay: 180ms">
<div class="demo-shot-visual demo-shot-onboarding" aria-label="Khung ảnh onboarding kết nối nguồn review"><span></span><i></i><i></i><i></i></div>
<div><span>06</span><h3>Onboarding nguồn review</h3><p>Thiết lập khách sạn, chọn nền tảng và bắt đầu đồng bộ dữ liệu.</p></div>
</article>
</div>
</div>
</section>

<section class="py-3xl px-lg bg-surface-container-low">
<div class="max-w-7xl mx-auto">
<div class="text-center mb-3xl" data-reveal="up">
<h2 class="font-headline-lg text-headline-lg mb-md text-on-background">Demo journey: từ review đến tác vụ</h2>
<p class="font-body-lg text-on-surface-variant max-w-2xl mx-auto">Một câu chuyện ngắn cho thấy ReviewAI biến dữ liệu rời rạc thành quyết định vận hành có thể giao việc ngay.</p>
</div>
<div class="demo-journey-grid">
<div class="demo-journey-step" data-reveal="up" style="--reveal-delay: 60ms"><span>1</span><h3>Đồng bộ Booking</h3><p>Review mới được kéo về dashboard cùng thời gian, nguồn và ngôn ngữ gốc.</p><strong>1,247 review/ngày</strong></div>
<div class="demo-journey-step is-important" data-reveal="up" style="--reveal-delay: 120ms"><span>2</span><h3>AI phát hiện vấn đề</h3><p>Check-in chậm xuất hiện trong 42 review, tập trung vào cuối tuần.</p><strong>Ưu tiên cao</strong></div>
<div class="demo-journey-step" data-reveal="up" style="--reveal-delay: 180ms"><span>3</span><h3>Tạo phản hồi</h3><p>AI soạn bản nháp xin lỗi, nêu hành động cải thiện và giữ giọng thương hiệu.</p><strong>Sẵn sàng duyệt</strong></div>
<div class="demo-journey-step" data-reveal="up" style="--reveal-delay: 240ms"><span>4</span><h3>Manager xử lý</h3><p>Giao task cho lễ tân, theo dõi trạng thái và đo lại sentiment sau thay đổi.</p><strong>Đang thực hiện</strong></div>
</div>
</div>
</section>

<section class="py-3xl px-lg">
<div class="max-w-5xl mx-auto bg-on-secondary-fixed rounded-2xl p-2xl text-center relative overflow-hidden" data-reveal="scale">
<div class="relative z-10">
<h2 class="font-headline-lg text-headline-lg text-on-secondary mb-lg">Sẵn sàng dùng thử dashboard?</h2>
<p class="font-body-lg text-on-secondary-container mb-2xl max-w-xl mx-auto">Sau khi xem video và ảnh giao diện, bạn có thể đăng nhập để tự thử luồng phân tích review.</p>
<div class="flex flex-col sm:flex-row justify-center gap-md">
<button class="bg-primary-container text-on-primary px-3xl py-md rounded-lg font-headline-sm text-headline-sm hover:shadow-xl transition-all active:scale-95" data-route="/login?redirect=/dashboard">Đăng nhập để dùng thử dashboard</button>
<button class="border border-outline-variant text-on-secondary px-3xl py-md rounded-lg font-headline-sm text-headline-sm hover:bg-white/10 transition-all active:scale-95" data-route="/register">Phân tích thử review của bạn</button>
</div>
</div>
</div>
</section>
</main>
<footer class="w-full bg-surface-bright border-t border-outline-variant pt-xl pb-0">
<div class="max-w-7xl mx-auto px-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-xl pb-xl">
<div class="lg:col-span-4 flex flex-col gap-sm">
${BRAND_FOOTER_HTML}
<p class="font-body-sm text-body-sm text-on-surface-variant leading-relaxed mt-xs">Demo sản phẩm ReviewAI dành cho đội khách sạn, resort và chuỗi lưu trú.</p>
</div>
<div class="lg:col-span-8 flex flex-col sm:flex-row justify-end gap-lg text-body-sm text-on-surface-variant">
<a class="hover:text-primary transition-colors" href="/">Trang giới thiệu</a>
<a class="hover:text-primary transition-colors" href="/danh-cho-ai">Dành cho ai</a>
<a class="hover:text-primary transition-colors" href="/tich-hop">Tích hợp</a>
<a class="hover:text-primary transition-colors" href="/login?redirect=/dashboard">Đăng nhập dùng thử dashboard</a>
</div>
</div>
<div class="w-full bg-surface-container-lowest border-t border-outline-variant py-md">
<div class="max-w-7xl mx-auto px-lg flex flex-col sm:flex-row justify-between items-center gap-sm w-full text-body-sm text-on-surface-variant">
<p>© 2026 ReviewAI. Đã đăng ký bản quyền.</p>
<div class="flex gap-lg"><a class="hover:text-primary transition-colors" href="#">Điều khoản sử dụng</a><a class="hover:text-primary transition-colors" href="#">Chính sách bảo mật</a></div>
</div>
</div>
</footer>`;
