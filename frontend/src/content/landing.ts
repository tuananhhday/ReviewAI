export const layout = "public";
export const title = "ReviewAI - Trang giới thiệu";
export const html = `<!-- Header / TopAppBar -->
<header class="h-[72px] w-full sticky top-0 z-50 bg-surface-container-lowest/90 backdrop-blur-md border-b border-outline-variant flex justify-between items-center px-lg lg:px-2xl">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-primary text-3xl" data-icon="leaderboard">leaderboard</span>
<span class="font-headline-md text-headline-md font-bold text-primary">ReviewAI</span>
</div>
<nav class="hidden md:flex items-center gap-2xl">
<a class="font-label-md text-label-md text-primary font-bold" href="#">Tính năng</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="/danh-cho-ai">Dành cho ai</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="/tich-hop">Tích hợp</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="/dashboard">Demo</a>
</nav>
<div class="flex items-center gap-md">
<button class="font-label-md text-label-md text-on-surface px-md py-sm hover:bg-surface-container-low rounded-md transition-all active:scale-95" data-route="/login">Đăng nhập</button>
<button class="bg-primary-container text-on-primary font-label-md text-label-md px-lg py-sm rounded-md shadow-sm hover:shadow-md hover:brightness-105 transition-all duration-300 active:scale-[0.98]" data-route="/register">Dùng thử miễn phí</button>
</div>
</header>
<main>
<!-- Hero Section -->
<section class="relative pt-28 pb-36 px-lg hero-premium-bg overflow-hidden">
<div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-2xl items-center">
<div class="lg:col-span-6 z-10">
<div class="inline-flex items-center gap-2 bg-white/70 border border-outline-variant px-md py-1 rounded-full mb-lg shadow-sm">
<span class="material-symbols-outlined text-primary text-sm" data-icon="auto_awesome">auto_awesome</span>
<span class="text-primary font-label-md text-xs font-bold">AI-Powered Tourism Intelligence</span>
</div>
<h1 class="hero-title font-display-lg mb-lg text-on-background">
                        Biến tiếng nói khách thành <span class="hero-insight">insight</span><br class="hidden sm:block"/> cải tiến vận hành
                    </h1>
<p class="hero-copy font-body-lg text-body-lg text-on-surface-variant mb-2xl max-w-2xl">
                        Tổng hợp review từ TripAdvisor, Booking, Google, Agoda — Phân tích AI đa ngôn ngữ — Ưu tiên hành động tác động nhất cho doanh nghiệp du lịch của bạn.
                    </p>
<div class="flex flex-col sm:flex-row gap-md">
<button class="hero-cta-primary bg-primary-container text-on-primary px-2xl py-md rounded-md font-headline-sm text-headline-sm flex items-center justify-center gap-2" data-route="/register">
                            Bắt đầu miễn phí 14 ngày
                            <span class="material-symbols-outlined" data-icon="arrow_forward">arrow_forward</span>
</button>
<button class="hero-cta-secondary border border-outline-variant text-on-surface px-2xl py-md rounded-md font-headline-sm text-headline-sm flex items-center justify-center gap-2" data-route="/dashboard">
<span class="material-symbols-outlined" data-icon="play_circle">play_circle</span>
                            Xem demo trực tiếp
                        </button>
</div>
</div>
<div class="lg:col-span-6 relative">
<div class="dashboard-preview-frame relative z-10 glass-card p-sm rounded-2xl">
<img alt="Dashboard Preview" class="rounded-xl w-full aspect-[4/3] object-contain bg-surface-container-low" data-alt="A sleek and professional SaaS dashboard interface displayed on a modern laptop screen. The UI features sophisticated data visualizations, including emerald green trend lines and clean bar charts representing tourism sentiment analysis. The background is a minimalist, brightly lit workspace with soft shadows, maintaining a clean-room aesthetic. The color palette is dominated by professional navies, cool grays, and vibrant emerald accents, evoking a sense of high-tech reliability and executive-level clarity." decoding="async" src="/hero.png"/>
</div>
<div class="hero-metric-card absolute -bottom-8 -left-3 sm:-left-8 glass-card p-md rounded-xl z-20 flex items-center gap-md">
<div class="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
<span class="material-symbols-outlined text-primary" data-icon="trending_up">trending_up</span>
</div>
<div>
<p class="font-label-md text-xs text-on-surface-variant">Tăng trưởng Sentiment</p>
<p class="font-headline-sm text-primary font-bold">+24%</p>
</div>
</div>
</div>
</div>
</section>
<!-- Social Proof Bar -->
<section class="bg-surface-container-lowest py-2xl border-y border-outline-variant overflow-hidden">
<div class="w-full">
<p class="text-center font-label-md text-on-secondary-container mb-xl uppercase tracking-widest px-lg">Tin dùng bởi các resort &amp; khách sạn hàng đầu</p>

<!-- Infinite Logo Marquee Container -->
<div class="marquee-container w-full overflow-hidden relative py-lg">
  <div class="animate-marquee gap-xl flex">
    <!-- Set of 7 Resorts -->
    <div class="w-72 flex-shrink-0 bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-105 hover:border-primary/30 transition-all duration-300 group border border-outline-variant">
      <div class="aspect-video w-full overflow-hidden relative">
        <img src="/resorts/intercontinental.png" alt="InterContinental Danang" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
      </div>
      <div class="p-md text-left">
        <p class="font-label-sm text-primary font-bold uppercase tracking-wider text-[10px]">Đà Nẵng</p>
        <h4 class="font-headline-sm text-sm font-bold text-on-surface line-clamp-1 mt-xs">InterContinental Danang</h4>
        <p class="text-xs text-on-surface-variant mt-1">Sun Peninsula Resort</p>
      </div>
    </div>
    
    <div class="w-72 flex-shrink-0 bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-105 hover:border-primary/30 transition-all duration-300 group border border-outline-variant">
      <div class="aspect-video w-full overflow-hidden relative">
        <img src="/resorts/amanoi.png" alt="Amanoi Ninh Thuận" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
      </div>
      <div class="p-md text-left">
        <p class="font-label-sm text-primary font-bold uppercase tracking-wider text-[10px]">Ninh Thuận</p>
        <h4 class="font-headline-sm text-sm font-bold text-on-surface line-clamp-1 mt-xs">Amanoi Resort</h4>
        <p class="text-xs text-on-surface-variant mt-1">Vịnh Hy Bay</p>
      </div>
    </div>
    
    <div class="w-72 flex-shrink-0 bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-105 hover:border-primary/30 transition-all duration-300 group border border-outline-variant">
      <div class="aspect-video w-full overflow-hidden relative">
        <img src="/resorts/jw_marriott.png" alt="JW Marriott Phú Quốc" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
      </div>
      <div class="p-md text-left">
        <p class="font-label-sm text-primary font-bold uppercase tracking-wider text-[10px]">Phú Quốc</p>
        <h4 class="font-headline-sm text-sm font-bold text-on-surface line-clamp-1 mt-xs">JW Marriott</h4>
        <p class="text-xs text-on-surface-variant mt-1">Emerald Bay Resort</p>
      </div>
    </div>
    
    <div class="w-72 flex-shrink-0 bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-105 hover:border-primary/30 transition-all duration-300 group border border-outline-variant">
      <div class="aspect-video w-full overflow-hidden relative">
        <img src="/resorts/six_senses.png" alt="Six Senses Côn Đảo" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
      </div>
      <div class="p-md text-left">
        <p class="font-label-sm text-primary font-bold uppercase tracking-wider text-[10px]">Côn Đảo</p>
        <h4 class="font-headline-sm text-sm font-bold text-on-surface line-clamp-1 mt-xs">Six Senses</h4>
        <p class="text-xs text-on-surface-variant mt-1">Côn Đảo Resort</p>
      </div>
    </div>

    <div class="w-72 flex-shrink-0 bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-105 hover:border-primary/30 transition-all duration-300 group border border-outline-variant">
      <div class="aspect-video w-full overflow-hidden relative">
        <img src="/resorts/capella.png" alt="Capella Hanoi" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
      </div>
      <div class="p-md text-left">
        <p class="font-label-sm text-primary font-bold uppercase tracking-wider text-[10px]">Hà Nội</p>
        <h4 class="font-headline-sm text-sm font-bold text-on-surface line-clamp-1 mt-xs">Capella Hanoi</h4>
        <p class="text-xs text-on-surface-variant mt-1">Boutique Luxury Hotel</p>
      </div>
    </div>

    <div class="w-72 flex-shrink-0 bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-105 hover:border-primary/30 transition-all duration-300 group border border-outline-variant">
      <div class="aspect-video w-full overflow-hidden relative">
        <img src="/resorts/regent.png" alt="Regent Phú Quốc" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
      </div>
      <div class="p-md text-left">
        <p class="font-label-sm text-primary font-bold uppercase tracking-wider text-[10px]">Phú Quốc</p>
        <h4 class="font-headline-sm text-sm font-bold text-on-surface line-clamp-1 mt-xs">Regent Resort</h4>
        <p class="text-xs text-on-surface-variant mt-1">Luxury Waterfront Resort</p>
      </div>
    </div>

    <div class="w-72 flex-shrink-0 bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-105 hover:border-primary/30 transition-all duration-300 group border border-outline-variant">
      <div class="aspect-video w-full overflow-hidden relative">
        <img src="/resorts/banyan_tree.png" alt="Banyan Tree Lăng Cô" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
      </div>
      <div class="p-md text-left">
        <p class="font-label-sm text-primary font-bold uppercase tracking-wider text-[10px]">Thừa Thiên Huế</p>
        <h4 class="font-headline-sm text-sm font-bold text-on-surface line-clamp-1 mt-xs">Banyan Tree Lăng Cô</h4>
        <p class="text-xs text-on-surface-variant mt-1">Integrated Lagoon Resort</p>
      </div>
    </div>

    <!-- Duplicate Set of 7 Resorts for Seamless Infinite Scrolling -->
    <div class="w-72 flex-shrink-0 bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-105 hover:border-primary/30 transition-all duration-300 group border border-outline-variant">
      <div class="aspect-video w-full overflow-hidden relative">
        <img src="/resorts/intercontinental.png" alt="InterContinental Danang" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
      </div>
      <div class="p-md text-left">
        <p class="font-label-sm text-primary font-bold uppercase tracking-wider text-[10px]">Đà Nẵng</p>
        <h4 class="font-headline-sm text-sm font-bold text-on-surface line-clamp-1 mt-xs">InterContinental Danang</h4>
        <p class="text-xs text-on-surface-variant mt-1">Sun Peninsula Resort</p>
      </div>
    </div>
    
    <div class="w-72 flex-shrink-0 bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-105 hover:border-primary/30 transition-all duration-300 group border border-outline-variant">
      <div class="aspect-video w-full overflow-hidden relative">
        <img src="/resorts/amanoi.png" alt="Amanoi Ninh Thuận" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
      </div>
      <div class="p-md text-left">
        <p class="font-label-sm text-primary font-bold uppercase tracking-wider text-[10px]">Ninh Thuận</p>
        <h4 class="font-headline-sm text-sm font-bold text-on-surface line-clamp-1 mt-xs">Amanoi Resort</h4>
        <p class="text-xs text-on-surface-variant mt-1">Vịnh Hy Bay</p>
      </div>
    </div>
    
    <div class="w-72 flex-shrink-0 bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-105 hover:border-primary/30 transition-all duration-300 group border border-outline-variant">
      <div class="aspect-video w-full overflow-hidden relative">
        <img src="/resorts/jw_marriott.png" alt="JW Marriott Phú Quốc" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
      </div>
      <div class="p-md text-left">
        <p class="font-label-sm text-primary font-bold uppercase tracking-wider text-[10px]">Phú Quốc</p>
        <h4 class="font-headline-sm text-sm font-bold text-on-surface line-clamp-1 mt-xs">JW Marriott</h4>
        <p class="text-xs text-on-surface-variant mt-1">Emerald Bay Resort</p>
      </div>
    </div>
    
    <div class="w-72 flex-shrink-0 bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-105 hover:border-primary/30 transition-all duration-300 group border border-outline-variant">
      <div class="aspect-video w-full overflow-hidden relative">
        <img src="/resorts/six_senses.png" alt="Six Senses Côn Đảo" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
      </div>
      <div class="p-md text-left">
        <p class="font-label-sm text-primary font-bold uppercase tracking-wider text-[10px]">Côn Đảo</p>
        <h4 class="font-headline-sm text-sm font-bold text-on-surface line-clamp-1 mt-xs">Six Senses</h4>
        <p class="text-xs text-on-surface-variant mt-1">Côn Đảo Resort</p>
      </div>
    </div>

    <div class="w-72 flex-shrink-0 bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-105 hover:border-primary/30 transition-all duration-300 group border border-outline-variant">
      <div class="aspect-video w-full overflow-hidden relative">
        <img src="/resorts/capella.png" alt="Capella Hanoi" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
      </div>
      <div class="p-md text-left">
        <p class="font-label-sm text-primary font-bold uppercase tracking-wider text-[10px]">Hà Nội</p>
        <h4 class="font-headline-sm text-sm font-bold text-on-surface line-clamp-1 mt-xs">Capella Hanoi</h4>
        <p class="text-xs text-on-surface-variant mt-1">Boutique Luxury Hotel</p>
      </div>
    </div>

    <div class="w-72 flex-shrink-0 bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-105 hover:border-primary/30 transition-all duration-300 group border border-outline-variant">
      <div class="aspect-video w-full overflow-hidden relative">
        <img src="/resorts/regent.png" alt="Regent Phú Quốc" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
      </div>
      <div class="p-md text-left">
        <p class="font-label-sm text-primary font-bold uppercase tracking-wider text-[10px]">Phú Quốc</p>
        <h4 class="font-headline-sm text-sm font-bold text-on-surface line-clamp-1 mt-xs">Regent Resort</h4>
        <p class="text-xs text-on-surface-variant mt-1">Luxury Waterfront Resort</p>
      </div>
    </div>

    <div class="w-72 flex-shrink-0 bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-105 hover:border-primary/30 transition-all duration-300 group border border-outline-variant">
      <div class="aspect-video w-full overflow-hidden relative">
        <img src="/resorts/banyan_tree.png" alt="Banyan Tree Lăng Cô" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
      </div>
      <div class="p-md text-left">
        <p class="font-label-sm text-primary font-bold uppercase tracking-wider text-[10px]">Thừa Thiên Huế</p>
        <h4 class="font-headline-sm text-sm font-bold text-on-surface line-clamp-1 mt-xs">Banyan Tree Lăng Cô</h4>
        <p class="text-xs text-on-surface-variant mt-1">Integrated Lagoon Resort</p>
      </div>
    </div>
  </div>
</div>
</div>
</section>
<!-- Stats Bar -->
<section class="py-2xl bg-on-secondary-fixed text-on-secondary">
<div class="max-w-7xl mx-auto px-lg grid grid-cols-2 md:grid-cols-4 gap-xl">
<div class="text-center">
<p class="font-display-lg text-primary-fixed-dim">1,247+</p>
<p class="font-label-md text-on-secondary-container">Reviews phân tích hàng ngày</p>
</div>
<div class="text-center">
<p class="font-display-lg text-primary-fixed-dim">15 phút</p>
<p class="font-label-md text-on-secondary-container">Thời gian setup hệ thống</p>
</div>
<div class="text-center">
<p class="font-display-lg text-primary-fixed-dim">5+</p>
<p class="font-label-md text-on-secondary-container">Nền tảng tích hợp sẵn</p>
</div>
<div class="text-center">
<p class="font-display-lg text-primary-fixed-dim">95%</p>
<p class="font-label-md text-on-secondary-container">Độ chính xác phân tích AI</p>
</div>
</div>
</section>
<!-- Features Section -->
<section class="py-3xl px-lg bg-surface">
<div class="max-w-7xl mx-auto">
<div class="text-center mb-3xl">
<h2 class="font-headline-lg text-headline-lg mb-md text-on-background">Giải pháp toàn diện cho dữ liệu khách hàng</h2>
<p class="font-body-lg text-on-surface-variant max-w-2xl mx-auto">Mọi công cụ bạn cần để thấu hiểu và nâng tầm trải nghiệm khách hàng tại một nơi duy nhất.</p>
</div>
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
<!-- Feature 1 -->
<div class="bg-surface-container-lowest p-xl rounded-xl border border-outline-variant hover:shadow-xl transition-all group">
<div class="w-12 h-12 rounded-lg bg-surface-container-high flex items-center justify-center mb-lg group-hover:bg-primary group-hover:text-on-primary transition-colors">
<span class="material-symbols-outlined" data-icon="cloud_sync">cloud_sync</span>
</div>
<h3 class="font-headline-sm text-headline-sm mb-sm">Thu thập đa nền tảng</h3>
<p class="font-body-md text-on-surface-variant">Tự động đồng bộ hóa review từ TripAdvisor, Booking, Google Maps và các kênh OTA phổ biến nhất.</p>
</div>
<!-- Feature 2 -->
<div class="bg-surface-container-lowest p-xl rounded-xl border border-outline-variant hover:shadow-xl transition-all group">
<div class="w-12 h-12 rounded-lg bg-surface-container-high flex items-center justify-center mb-lg group-hover:bg-primary group-hover:text-on-primary transition-colors">
<span class="material-symbols-outlined" data-icon="psychology">psychology</span>
</div>
<h3 class="font-headline-sm text-headline-sm mb-sm">Phân tích sentiment AI</h3>
<p class="font-body-md text-on-surface-variant">AI xử lý ngôn ngữ tự nhiên để phân loại cảm xúc khách hàng theo từng khía cạnh dịch vụ (vệ sinh, thái độ, giá cả).</p>
</div>
<!-- Feature 3 -->
<div class="bg-surface-container-lowest p-xl rounded-xl border border-outline-variant hover:shadow-xl transition-all group">
<div class="w-12 h-12 rounded-lg bg-surface-container-high flex items-center justify-center mb-lg group-hover:bg-primary group-hover:text-on-primary transition-colors">
<span class="material-symbols-outlined" data-icon="report_problem">report_problem</span>
</div>
<h3 class="font-headline-sm text-headline-sm mb-sm">Phát hiện vấn đề lặp lại</h3>
<p class="font-body-md text-on-surface-variant">Tự động nhận diện các phàn nàn có tính hệ thống để bạn ưu tiên xử lý dứt điểm các lỗi vận hành.</p>
</div>
<!-- Feature 4 -->
<div class="bg-surface-container-lowest p-xl rounded-xl border border-outline-variant hover:shadow-xl transition-all group">
<div class="w-12 h-12 rounded-lg bg-surface-container-high flex items-center justify-center mb-lg group-hover:bg-primary group-hover:text-on-primary transition-colors">
<span class="material-symbols-outlined" data-icon="dashboard">dashboard</span>
</div>
<h3 class="font-headline-sm text-headline-sm mb-sm">Dashboard trực quan</h3>
<p class="font-body-md text-on-surface-variant">Báo cáo trực quan hóa dữ liệu theo thời gian thực, giúp ban quản lý đưa ra quyết định nhanh chóng.</p>
</div>
<!-- Feature 5 -->
<div class="bg-surface-container-lowest p-xl rounded-xl border border-outline-variant hover:shadow-xl transition-all group">
<div class="w-12 h-12 rounded-lg bg-surface-container-high flex items-center justify-center mb-lg group-hover:bg-primary group-hover:text-on-primary transition-colors">
<span class="material-symbols-outlined" data-icon="compare_arrows">compare_arrows</span>
</div>
<h3 class="font-headline-sm text-headline-sm mb-sm">So sánh đối thủ</h3>
<p class="font-body-md text-on-surface-variant">Theo dõi hiệu suất của đối thủ cạnh tranh trong khu vực để biết vị thế thực sự của bạn trên thị trường.</p>
</div>
<!-- Feature 6 -->
<div class="bg-surface-container-lowest p-xl rounded-xl border border-outline-variant hover:shadow-xl transition-all group">
<div class="w-12 h-12 rounded-lg bg-surface-container-high flex items-center justify-center mb-lg group-hover:bg-primary group-hover:text-on-primary transition-colors">
<span class="material-symbols-outlined" data-icon="smart_toy">smart_toy</span>
</div>
<h3 class="font-headline-sm text-headline-sm mb-sm">AI phản hồi review</h3>
<p class="font-body-md text-on-surface-variant">Gợi ý câu trả lời review chuyên nghiệp, cá nhân hóa theo phong cách thương hiệu chỉ trong vài giây.</p>
</div>
</div>
</div>
</section>
<!-- How It Works Section -->
<section class="py-3xl px-lg bg-surface-container-low relative">
<div class="max-w-7xl mx-auto">
<div class="text-center mb-3xl">
<h2 class="font-headline-lg text-headline-lg mb-md text-on-background">Quy trình vận hành đơn giản</h2>
</div>
<div class="flex flex-col md:flex-row items-center justify-between gap-xl relative">
<!-- Step 1 -->
<div class="flex-1 text-center z-10">
<div class="w-16 h-16 rounded-full bg-primary text-on-primary flex items-center justify-center mx-auto mb-lg font-headline-md text-headline-md">1</div>
<h4 class="font-headline-sm text-headline-sm mb-sm">Kết nối</h4>
<p class="font-body-md text-on-surface-variant">Liên kết các tài khoản OTA của bạn chỉ với một click chuột.</p>
</div>
<!-- Connector -->
<div class="hidden md:block absolute top-8 left-1/4 right-1/4 h-0.5 bg-primary/20 -z-0"></div>
<!-- Step 2 -->
<div class="flex-1 text-center z-10">
<div class="w-16 h-16 rounded-full bg-primary text-on-primary flex items-center justify-center mx-auto mb-lg font-headline-md text-headline-md">2</div>
<h4 class="font-headline-sm text-headline-sm mb-sm">Phân tích</h4>
<p class="font-body-md text-on-surface-variant">Hệ thống AI tự động quét và phân loại hàng ngàn đánh giá.</p>
</div>
<!-- Step 3 -->
<div class="flex-1 text-center z-10">
<div class="w-16 h-16 rounded-full bg-primary text-on-primary flex items-center justify-center mx-auto mb-lg font-headline-md text-headline-md">3</div>
<h4 class="font-headline-sm text-headline-sm mb-sm">Insight</h4>
<p class="font-body-md text-on-surface-variant">Nhận báo cáo hành động để cải thiện chất lượng dịch vụ tức thì.</p>
</div>
</div>
</div>
</section>
<!-- CTA Section -->
<section class="py-3xl px-lg">
<div class="max-w-5xl mx-auto bg-on-secondary-fixed rounded-3xl p-2xl text-center relative overflow-hidden">
<div class="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-3xl rounded-full"></div>
<div class="relative z-10">
<h2 class="font-headline-lg text-headline-lg text-on-secondary mb-lg">Sẵn sàng nâng tầm trải nghiệm du khách?</h2>
<p class="font-body-lg text-on-secondary-container mb-2xl max-w-xl mx-auto">Gia nhập hơn 500+ doanh nghiệp du lịch đang sử dụng ReviewAI để dẫn đầu thị trường.</p>
<div class="flex flex-col sm:flex-row justify-center gap-md">
<button class="bg-primary-container text-on-primary px-3xl py-md rounded-lg font-headline-sm text-headline-sm hover:shadow-xl transition-all active:scale-95">
                            Bắt đầu ngay bây giờ
                        </button>
<button class="border border-outline-variant text-on-secondary px-3xl py-md rounded-lg font-headline-sm text-headline-sm hover:bg-white/10 transition-all active:scale-95">
                            Nói chuyện với chuyên gia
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
    <div class="flex items-center gap-2">
      <span class="material-symbols-outlined text-primary text-3xl" data-icon="leaderboard">leaderboard</span>
      <span class="font-headline-sm text-headline-sm font-bold text-primary">ReviewAI</span>
    </div>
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
    <p>© 2026 ReviewAI. All rights reserved.</p>
    <div class="flex gap-lg">
      <a class="hover:text-primary transition-colors" href="#">Điều khoản sử dụng</a>
      <a class="hover:text-primary transition-colors" href="#">Chính sách bảo mật</a>
    </div>
  </div>
</div>
</footer>`;
