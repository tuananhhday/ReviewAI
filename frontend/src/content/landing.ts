import { BRAND_HEADER_HTML, BRAND_FOOTER_HTML } from '@/lib/brand';

export const layout = "public";
export const title = "ReviewAI - Trang giới thiệu";
export const html = `<!-- Header / TopAppBar -->
<header class="h-[72px] w-full sticky top-0 z-50 bg-surface-container-lowest/90 backdrop-blur-md border-b border-outline-variant flex justify-between items-center px-lg lg:px-2xl">
${BRAND_HEADER_HTML}
<nav class="hidden md:flex items-center gap-2xl">
<a class="font-label-md text-label-md text-primary font-bold" href="#">Tính năng</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="/danh-cho-ai">Dành cho ai</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="/tich-hop">Tích hợp</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="/demo">Demo</a>
</nav>
<div class="flex items-center gap-md">
<button class="hidden sm:inline-flex font-label-md text-label-md text-on-surface px-md py-sm hover:bg-surface-container-low rounded-md transition-all active:scale-95" data-route="/login">Đăng nhập</button>
<button class="hidden sm:inline-flex bg-primary-container text-on-primary font-label-md text-label-md px-lg py-sm rounded-md shadow-sm hover:shadow-md hover:brightness-105 transition-all duration-300 active:scale-[0.98]" data-route="/register">Dùng thử miễn phí</button>
</div>
</header>
<main>
<!-- Hero Section -->
<section class="relative px-lg hero-premium-bg overflow-hidden">
<div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-2xl items-center pt-24 pb-20 lg:pt-28 lg:pb-24">
<div class="lg:col-span-6 z-10">
<div class="inline-flex items-center gap-2 bg-white/80 border border-outline-variant px-md py-1 rounded-full mb-lg shadow-sm" data-reveal="up" style="--reveal-delay: 80ms">
<span class="material-symbols-outlined text-primary text-sm" data-icon="hotel_class">hotel_class</span>
<span class="text-primary font-label-md text-xs font-bold">Review intelligence cho khách sạn &amp; resort</span>
</div>
<h1 class="hero-title font-display-lg mb-lg text-on-background" data-reveal="up" style="--reveal-delay: 150ms">
                        Biến hàng nghìn đánh giá khách sạn thành <span class="hero-insight">quyết định vận hành</span> trong vài phút
                    </h1>
<p class="hero-copy font-body-lg text-body-lg text-on-surface-variant mb-xl max-w-2xl" data-reveal="up" style="--reveal-delay: 220ms">
                        Gom review từ Booking, Google, TripAdvisor, Agoda và các kênh OTA; AI phân tích cảm xúc, phát hiện vấn đề lặp lại và đề xuất hành động để đội vận hành ưu tiên đúng việc.
                    </p>
<div class="flex flex-col sm:flex-row gap-md mb-xl" data-reveal="up" style="--reveal-delay: 290ms">
<button class="hero-cta-primary bg-primary-container text-on-primary px-2xl py-md rounded-md font-headline-sm flex items-center justify-center gap-2" data-route="/register">
                            Phân tích thử đánh giá của bạn
                            <span class="material-symbols-outlined" data-icon="arrow_forward">arrow_forward</span>
</button>
<button class="hero-cta-secondary border border-outline-variant text-on-surface px-2xl py-md rounded-md font-headline-sm flex items-center justify-center gap-2" data-route="/demo">
<span class="material-symbols-outlined" data-icon="play_circle">play_circle</span>
                            Xem demo sản phẩm
                        </button>
</div>
<div class="hero-proof-grid" data-reveal="up" style="--reveal-delay: 360ms">
<div>
<strong>1,247+</strong>
<span>đánh giá/ngày</span>
</div>
<div>
<strong>15 phút</strong>
<span>thiết lập ban đầu</span>
</div>
<div>
<strong>5+</strong>
<span>nền tảng OTA</span>
</div>
</div>
</div>
<div class="lg:col-span-6 relative" data-reveal="right" style="--reveal-delay: 260ms">
<div class="product-dashboard-preview dashboard-preview-frame relative z-10">
<div class="product-dashboard-topbar">
<div>
<p class="product-dashboard-eyebrow">ReviewAI Operations</p>
<h2>Sentiment Command Center</h2>
</div>
<span>Live</span>
</div>
<div class="product-dashboard-metrics">
<div>
<span>Cảm xúc tích cực</span>
<strong>78%</strong>
<small>+12% tuần này</small>
</div>
<div>
<span>Vấn đề ưu tiên</span>
<strong>Check-in</strong>
<small>42 review mới</small>
</div>
<div>
<span>Nguồn OTA</span>
<strong>5 kênh</strong>
<small>đồng bộ 08:30</small>
</div>
</div>
<div class="product-dashboard-body">
<div class="sentiment-panel">
<div class="panel-heading">
<span>Sentiment trend</span>
<strong>+24%</strong>
</div>
<div class="trend-bars" aria-hidden="true">
<i style="height: 44%"></i>
<i style="height: 58%"></i>
<i style="height: 50%"></i>
<i style="height: 72%"></i>
<i style="height: 64%"></i>
<i style="height: 84%"></i>
</div>
</div>
<div class="issue-panel">
<div class="panel-heading">
<span>Top issue</span>
<strong>Phòng ồn</strong>
</div>
<p>Xuất hiện trong 31 review từ Booking và Google. Ưu tiên kiểm tra tầng 5-7 trước cuối tuần.</p>
</div>
</div>
<div class="review-stream">
<div class="review-item">
<span class="source-dot booking-dot"></span>
<p>Booking · “Nhân viên rất tốt, nhưng thời gian check-in hơi lâu...”</p>
</div>
<div class="review-item">
<span class="source-dot google-dot"></span>
<p>Google · “Bữa sáng phong phú, phòng hướng biển sạch...”</p>
</div>
<div class="reply-preview">
<div class="panel-heading">
<span>AI reply preview</span>
<strong>Sẵn sàng gửi</strong>
</div>
<p>Cảm ơn anh/chị đã chia sẻ. Đội ngũ lễ tân đã nhận ghi chú về thời gian check-in và sẽ cải thiện trong ca vận hành hôm nay.</p>
</div>
</div>
</div>
<div class="hero-metric-card absolute -bottom-6 -left-3 sm:-left-8 glass-card p-md rounded-xl z-20 flex items-center gap-md">
<div class="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
<span class="material-symbols-outlined text-primary" data-icon="priority_high">priority_high</span>
</div>
<div>
<p class="font-label-md text-xs text-on-surface-variant">Vấn đề cần xử lý hôm nay</p>
<p class="font-headline-sm text-primary font-bold">12 ưu tiên</p>
</div>
</div>
</div>
</div>
</section>
<!-- Trust Strip -->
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
<!-- Before / After Section -->
<section class="py-3xl px-lg bg-surface">
<div class="max-w-7xl mx-auto">
<div class="text-center mb-2xl" data-reveal="up">
<h2 class="font-headline-lg text-headline-lg mb-md text-on-background">Từ đọc thủ công sang vận hành bằng dữ liệu</h2>
<p class="font-body-lg text-on-surface-variant max-w-2xl mx-auto">ReviewAI giúp đội khách sạn nhìn thấy tín hiệu quan trọng trước khi vấn đề nhỏ trở thành trải nghiệm xấu lặp lại.</p>
</div>
<div class="grid grid-cols-1 lg:grid-cols-2 gap-lg">
<div class="before-after-panel before-panel" data-reveal="left" style="--reveal-delay: 80ms">
<div class="inline-flex items-center gap-2 mb-lg">
<span class="material-symbols-outlined" data-icon="schedule">schedule</span>
<h3 class="font-headline-md text-headline-md">Trước ReviewAI</h3>
</div>
<ul>
<li>Đọc review thủ công trên từng OTA, mất nhiều giờ mỗi tuần.</li>
<li>Bỏ sót lỗi lặp lại vì dữ liệu phân tán theo ngôn ngữ và kênh.</li>
<li>Phản hồi khách chậm, thiếu nhất quán giữa các ca vận hành.</li>
</ul>
</div>
<div class="before-after-panel after-panel" data-reveal="right" style="--reveal-delay: 160ms">
<div class="inline-flex items-center gap-2 mb-lg">
<span class="material-symbols-outlined" data-icon="bolt">bolt</span>
<h3 class="font-headline-md text-headline-md">Sau ReviewAI</h3>
</div>
<ul>
<li>Gom review đa kênh về một dashboard cập nhật liên tục.</li>
<li>AI phát hiện vấn đề nổi bật và xếp hạng theo mức ảnh hưởng.</li>
<li>Đội vận hành nhận việc cần làm và bản nháp phản hồi trong vài phút.</li>
</ul>
</div>
</div>
</div>
</section>
<!-- Features Section -->
<section class="py-3xl px-lg bg-surface-container-low">
<div class="max-w-7xl mx-auto">
<div class="text-center mb-3xl" data-reveal="up">
<h2 class="font-headline-lg text-headline-lg mb-md text-on-background">Tính năng gắn trực tiếp với kết quả vận hành</h2>
<p class="font-body-lg text-on-surface-variant max-w-2xl mx-auto">Không chỉ báo cáo số liệu; mỗi khối phân tích đều chỉ ra điều cần ưu tiên tiếp theo.</p>
</div>
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
<div class="outcome-card" data-reveal="up" style="--reveal-delay: 60ms">
<div class="outcome-icon"><span class="material-symbols-outlined" data-icon="cloud_sync">cloud_sync</span></div>
<h3>Thu thập đa nền tảng</h3>
<p>Đưa review từ Booking, Google Maps, TripAdvisor và Agoda về một nguồn dữ liệu để đội ngũ không phải mở từng tab.</p>
</div>
<div class="outcome-card" data-reveal="up" style="--reveal-delay: 120ms">
<div class="outcome-icon"><span class="material-symbols-outlined" data-icon="psychology">psychology</span></div>
<h3>Phân tích cảm xúc AI</h3>
<p>Biết ngay trải nghiệm nào đang kéo điểm hài lòng lên hoặc xuống theo phòng, bữa sáng, check-in và thái độ phục vụ.</p>
</div>
<div class="outcome-card" data-reveal="up" style="--reveal-delay: 180ms">
<div class="outcome-icon"><span class="material-symbols-outlined" data-icon="report_problem">report_problem</span></div>
<h3>Phát hiện vấn đề lặp lại</h3>
<p>Nhìn rõ khách đang phàn nàn nhiều nhất về phòng, bữa sáng hay check-in để xử lý đúng điểm nghẽn.</p>
</div>
<div class="outcome-card" data-reveal="up" style="--reveal-delay: 60ms">
<div class="outcome-icon"><span class="material-symbols-outlined" data-icon="dashboard">dashboard</span></div>
<h3>Dashboard điều hành</h3>
<p>Theo dõi sentiment, top issue, nguồn OTA và review mới trong một màn hình đủ rõ cho họp giao ban hằng ngày.</p>
</div>
<div class="outcome-card" data-reveal="up" style="--reveal-delay: 120ms">
<div class="outcome-icon"><span class="material-symbols-outlined" data-icon="compare_arrows">compare_arrows</span></div>
<h3>So sánh đối thủ</h3>
<p>Đặt hiệu suất dịch vụ của khách sạn cạnh đối thủ trong khu vực để biết lợi thế nào nên đẩy mạnh.</p>
</div>
<div class="outcome-card" data-reveal="up" style="--reveal-delay: 180ms">
<div class="outcome-icon"><span class="material-symbols-outlined" data-icon="rate_review">rate_review</span></div>
<h3>AI phản hồi đánh giá</h3>
<p>Tạo bản nháp phản hồi đúng giọng thương hiệu, cá nhân hóa theo ngữ cảnh và sẵn sàng cho quản lý duyệt.</p>
</div>
</div>
</div>
</section>
<!-- Testimonial Section -->
<section class="py-3xl px-lg bg-surface">
<div class="max-w-5xl mx-auto testimonial-band" data-reveal="scale">
<div class="testimonial-avatar">
<span class="material-symbols-outlined" data-icon="format_quote">format_quote</span>
</div>
<blockquote>“Trước đây chúng tôi biết điểm đánh giá thay đổi, nhưng không biết phải sửa gì trước. ReviewAI biến review hằng ngày thành danh sách ưu tiên rõ ràng cho lễ tân, buồng phòng và F&amp;B.”</blockquote>
<p>Quản lý vận hành resort 5 sao tại Phú Quốc</p>
</div>
</section>
<!-- How It Works Section -->
<section class="py-3xl px-lg bg-surface-container-low relative">
<div class="max-w-7xl mx-auto">
<div class="text-center mb-3xl" data-reveal="up">
<h2 class="font-headline-lg text-headline-lg mb-md text-on-background">Quy trình vận hành đơn giản</h2>
</div>
<div class="flex flex-col md:flex-row items-center justify-between gap-xl relative">
<div class="flex-1 text-center z-10" data-reveal="up" style="--reveal-delay: 80ms">
<div class="w-16 h-16 rounded-full bg-primary text-on-primary flex items-center justify-center mx-auto mb-lg font-headline-md text-headline-md">1</div>
<h4 class="font-headline-sm text-headline-sm mb-sm">Kết nối</h4>
<p class="font-body-md text-on-surface-variant">Liên kết tài khoản OTA và nguồn review nội bộ chỉ với một lần thiết lập.</p>
</div>
<div class="hidden md:block absolute top-8 left-1/4 right-1/4 h-0.5 bg-primary/20 -z-0"></div>
<div class="flex-1 text-center z-10" data-reveal="up" style="--reveal-delay: 160ms">
<div class="w-16 h-16 rounded-full bg-primary text-on-primary flex items-center justify-center mx-auto mb-lg font-headline-md text-headline-md">2</div>
<h4 class="font-headline-sm text-headline-sm mb-sm">Phân tích</h4>
<p class="font-body-md text-on-surface-variant">AI gom nhóm cảm xúc, vấn đề lặp lại và nguồn gây ảnh hưởng lớn nhất.</p>
</div>
<div class="flex-1 text-center z-10" data-reveal="up" style="--reveal-delay: 240ms">
<div class="w-16 h-16 rounded-full bg-primary text-on-primary flex items-center justify-center mx-auto mb-lg font-headline-md text-headline-md">3</div>
<h4 class="font-headline-sm text-headline-sm mb-sm">Hành động</h4>
<p class="font-body-md text-on-surface-variant">Nhận ưu tiên xử lý và bản nháp phản hồi để cải thiện trải nghiệm ngay trong ngày.</p>
</div>
</div>
</div>
</section>
<!-- CTA Section -->
<section class="py-3xl px-lg">
<div class="max-w-5xl mx-auto bg-on-secondary-fixed rounded-2xl p-2xl text-center relative overflow-hidden" data-reveal="scale">
<div class="relative z-10">
<h2 class="font-headline-lg text-headline-lg text-on-secondary mb-lg">Sẵn sàng biến review thành kế hoạch vận hành?</h2>
<p class="font-body-lg text-on-secondary-container mb-2xl max-w-xl mx-auto">Tải một mẫu review hoặc kết nối kênh OTA để xem ReviewAI ưu tiên vấn đề nào cho khách sạn của bạn.</p>
<div class="flex flex-col sm:flex-row justify-center gap-md">
<button class="bg-primary-container text-on-primary px-3xl py-md rounded-lg font-headline-sm text-headline-sm hover:shadow-xl transition-all active:scale-95" data-route="/register">
                            Phân tích thử đánh giá
                        </button>
<button class="border border-outline-variant text-on-secondary px-3xl py-md rounded-lg font-headline-sm text-headline-sm hover:bg-white/10 transition-all active:scale-95" data-route="/demo">
                            Xem video & giao diện demo
                        </button>
</div>
</div>
</div>
</section>
</main>
<!-- Footer -->
<footer class="w-full bg-surface-bright border-t border-outline-variant pt-xl pb-0">
<div class="max-w-7xl mx-auto px-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-xl pb-xl">
  <!-- Cột 1: Logo & Branding -->
  <div class="lg:col-span-3 flex flex-col gap-sm">
    ${BRAND_FOOTER_HTML}
    <p class="font-body-sm text-body-sm text-on-surface-variant leading-relaxed mt-xs">
      Nền tảng quản trị danh tiếng và phân tích dữ liệu khách hàng hàng đầu cho ngành du lịch &amp; khách sạn.
    </p>
  </div>

  <!-- Cột 2: Sản phẩm -->
  <div class="lg:col-span-2">
    <h5 class="font-label-md text-on-surface font-bold mb-md">Sản phẩm</h5>
    <ul class="flex flex-col gap-sm">
      <li><a class="font-body-sm text-on-surface-variant hover:text-primary transition-colors" href="#">Tính năng</a></li>
      <li><a class="font-body-sm text-on-surface-variant hover:text-primary transition-colors" href="/danh-cho-ai">Dành cho ai</a></li>
      <li><a class="font-body-sm text-on-surface-variant hover:text-primary transition-colors" href="/tich-hop">Tích hợp</a></li>
      <li><a class="font-body-sm text-on-surface-variant hover:text-primary transition-colors" href="/demo">Demo sản phẩm</a></li>
    </ul>
  </div>

  <!-- Cột 3: Công ty -->
  <div class="lg:col-span-2">
    <h5 class="font-label-md text-on-surface font-bold mb-md">Công ty</h5>
    <ul class="flex flex-col gap-sm">
      <li><a class="font-body-sm text-on-surface-variant hover:text-primary transition-colors" href="#">Về chúng tôi</a></li>
      <li><a class="font-body-sm text-on-surface-variant hover:text-primary transition-colors" href="#">Blog</a></li>
      <li><a class="font-body-sm text-on-surface-variant hover:text-primary transition-colors" href="#">Liên hệ</a></li>
    </ul>
  </div>

  <!-- Cột 4: Thông tin liên hệ -->
  <div class="lg:col-span-5">
    <h5 class="font-label-md text-on-surface font-bold mb-md">Liên hệ</h5>
    <ul class="flex flex-col gap-md text-body-sm text-on-surface-variant">
      <li class="flex items-center gap-sm">
        <span class="material-symbols-outlined text-on-surface-variant/70 text-[20px]" data-icon="mail">mail</span>
        <a href="mailto:support@reviewai.com" class="hover:text-primary transition-colors">support@reviewai.com</a>
      </li>
      <li class="flex items-center gap-sm">
        <span class="material-symbols-outlined text-on-surface-variant/70 text-[20px]" data-icon="call">call</span>
        <a href="tel:1900888999" class="hover:text-primary transition-colors">1900 888 999</a>
      </li>
      <li class="flex items-start gap-sm">
        <span class="material-symbols-outlined text-on-surface-variant/70 text-[20px] mt-0.5" data-icon="location_on">location_on</span>
        <span class="leading-relaxed">Tầng 12, Lotte Center Hanoi, 54 Liễu Giai, Ba Đình, Hà Nội</span>
      </li>
    </ul>
  </div>
</div>

<!-- Bottom Strip: Copyright & Compliance -->
<div class="w-full bg-surface-container-lowest border-t border-outline-variant py-md">
  <div class="max-w-7xl mx-auto px-lg flex flex-col sm:flex-row justify-between items-center gap-sm w-full text-body-sm text-on-surface-variant">
    <p>© 2026 ReviewAI. Đã đăng ký bản quyền.</p>
    <div class="flex gap-lg">
      <a class="hover:text-primary transition-colors" href="#">Điều khoản sử dụng</a>
      <a class="hover:text-primary transition-colors" href="#">Chính sách bảo mật</a>
    </div>
  </div>
</div>
</footer>`;
