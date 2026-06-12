export const layout = "app";
export const title = "Kết nối nền tảng";
export const html = `<!-- Content Canvas -->
<div class="flex-1 p-lg max-w-7xl mx-auto w-full">
<header class="mb-xl">
<h2 class="font-headline-lg text-headline-lg text-on-surface mb-xs">Kết nối nền tảng</h2>
<p class="font-body-md text-on-surface-variant">Quản lý và đồng bộ dữ liệu đánh giá từ các nguồn OTA hàng đầu để phân tích sâu sắc hơn.</p>
</header>
<!-- Collection Status Dashboard (US-001) -->
<section class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-lg mb-2xl">
<div class="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm">
<div class="flex items-center justify-between mb-sm">
<span class="font-label-md text-on-surface-variant">Tổng review thu thập</span>
<span class="material-symbols-outlined text-primary text-[20px]" data-icon="reviews">reviews</span>
</div>
<p class="font-headline-md text-on-surface">2,139</p>
<p class="text-[12px] text-primary mt-xs flex items-center gap-xs">
<span class="material-symbols-outlined text-[14px]">trending_up</span> +127 tuần này
</p>
</div>
<div class="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm">
<div class="flex items-center justify-between mb-sm">
<span class="font-label-md text-on-surface-variant">Nguồn đang hoạt động</span>
<span class="material-symbols-outlined text-primary text-[20px]" data-icon="hub">hub</span>
</div>
<p class="font-headline-md text-on-surface">2 / 3</p>
<p class="text-[12px] text-error mt-xs">Google Business cần kết nối lại</p>
</div>
<div class="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm">
<div class="flex items-center justify-between mb-sm">
<span class="font-label-md text-on-surface-variant">Đồng bộ tự động</span>
<span class="material-symbols-outlined text-primary text-[20px]" data-icon="schedule">schedule</span>
</div>
<p class="font-headline-md text-on-surface">Mỗi 15 phút</p>
<p class="text-[12px] text-on-surface-variant mt-xs">Lần tới: ~8 phút</p>
</div>
<div class="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm">
<div class="flex items-center justify-between mb-sm">
<span class="font-label-md text-on-surface-variant">Trạng thái thu thập</span>
<span class="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
</div>
<p class="font-headline-md text-primary">Đang chạy</p>
<p class="text-[12px] text-on-surface-variant mt-xs">TripAdvisor · vừa xong</p>
</div>
</section>
<!-- Integration Cards Grid -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg mb-2xl">
<!-- TripAdvisor - Connected -->
<div class="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm hover:shadow-md transition-all duration-300 p-lg group">
<div class="flex justify-between items-start mb-md">
<div class="w-14 h-14 bg-surface-container rounded-lg flex items-center justify-center overflow-hidden">
<span class="material-symbols-outlined text-3xl text-primary">diversity_3</span>
</div>
<span class="bg-primary-container/10 text-primary-container px-sm py-1 rounded-full text-[12px] font-bold flex items-center gap-1 uppercase tracking-wider">
<span class="material-symbols-outlined text-[14px]" style="font-variation-settings: 'FILL' 1;">check_circle</span>
                            Đã kết nối
                        </span>
</div>
<h3 class="font-headline-sm text-headline-sm mb-xs">TripAdvisor</h3>
<div class="space-y-base mb-lg">
<p class="font-label-md text-on-surface-variant flex items-center gap-sm">
<span class="material-symbols-outlined text-[18px]">sync</span>
                            Lần sync gần nhất: 2 phút trước
                        </p>
<p class="font-label-md text-on-surface-variant flex items-center gap-sm">
<span class="material-symbols-outlined text-[18px]">reviews</span>
                            1,247 reviews
                        </p>
</div>
<div class="flex gap-sm pt-md border-t border-outline-variant/30">
<button class="flex-1 bg-primary-container text-on-primary font-label-md py-sm px-md rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-xs">
<span class="material-symbols-outlined text-[18px]">cached</span>
                            Đồng bộ ngay
                        </button>
<button class="p-sm border border-outline-variant rounded-lg hover:bg-surface-container-low transition-colors">
<span class="material-symbols-outlined">settings</span>
</button>
</div>
</div>
<!-- Booking.com - Connected -->
<div class="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm hover:shadow-md transition-all duration-300 p-lg group">
<div class="flex justify-between items-start mb-md">
<div class="w-14 h-14 bg-surface-container rounded-lg flex items-center justify-center overflow-hidden">
<span class="material-symbols-outlined text-3xl text-primary">hotel</span>
</div>
<span class="bg-primary-container/10 text-primary-container px-sm py-1 rounded-full text-[12px] font-bold flex items-center gap-1 uppercase tracking-wider">
<span class="material-symbols-outlined text-[14px]" style="font-variation-settings: 'FILL' 1;">check_circle</span>
                            Đã kết nối
                        </span>
</div>
<h3 class="font-headline-sm text-headline-sm mb-xs">Booking.com</h3>
<div class="space-y-base mb-lg">
<p class="font-label-md text-on-surface-variant flex items-center gap-sm">
<span class="material-symbols-outlined text-[18px]">sync</span>
                            Lần sync gần nhất: 45 phút trước
                        </p>
<p class="font-label-md text-on-surface-variant flex items-center gap-sm">
<span class="material-symbols-outlined text-[18px]">reviews</span>
                            892 reviews
                        </p>
</div>
<div class="flex gap-sm pt-md border-t border-outline-variant/30">
<button class="flex-1 bg-primary-container text-on-primary font-label-md py-sm px-md rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-xs">
<span class="material-symbols-outlined text-[18px]">cached</span>
                            Đồng bộ ngay
                        </button>
<button class="p-sm border border-outline-variant rounded-lg hover:bg-surface-container-low transition-colors">
<span class="material-symbols-outlined">settings</span>
</button>
</div>
</div>
<!-- Google Business - Error -->
<div class="bg-surface-container-lowest border border-error/30 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 p-lg relative overflow-hidden group">
<div class="absolute top-0 right-0 w-16 h-16 bg-error/5 -mr-8 -mt-8 rounded-full"></div>
<div class="flex justify-between items-start mb-md">
<div class="w-14 h-14 bg-error-container rounded-lg flex items-center justify-center overflow-hidden">
<span class="material-symbols-outlined text-3xl text-error">storefront</span>
</div>
<span class="bg-error-container text-on-error-container px-sm py-1 rounded-full text-[12px] font-bold flex items-center gap-1 uppercase tracking-wider">
<span class="material-symbols-outlined text-[14px]">error</span>
                            Lỗi kết nối
                        </span>
</div>
<h3 class="font-headline-sm text-headline-sm mb-xs">Google Business</h3>
<div class="space-y-base mb-lg">
<p class="font-label-md text-error flex items-center gap-sm">
<span class="material-symbols-outlined text-[18px]">warning</span>
                            Token đã hết hạn hoặc không hợp lệ
                        </p>
<p class="font-label-md text-on-surface-variant flex items-center gap-sm">
<span class="material-symbols-outlined text-[18px]">history</span>
                            Lần sync cuối: 3 ngày trước
                        </p>
</div>
<div class="flex gap-sm pt-md border-t border-outline-variant/30">
<button class="flex-1 bg-error text-on-error font-label-md py-sm px-md rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-xs">
<span class="material-symbols-outlined text-[18px]">link_off</span>
                            Kết nối lại
                        </button>
<button class="p-sm border border-outline-variant rounded-lg hover:bg-surface-container-low transition-colors">
<span class="material-symbols-outlined">help</span>
</button>
</div>
</div>
<!-- Agoda - Coming Soon -->
<div class="bg-surface-container-low/50 border border-outline-variant border-dashed rounded-xl p-lg flex flex-col items-center justify-center text-center opacity-70">
<div class="w-14 h-14 bg-surface-container rounded-full flex items-center justify-center mb-md">
<span class="material-symbols-outlined text-3xl text-secondary">flight_takeoff</span>
</div>
<h3 class="font-headline-sm text-headline-sm mb-xs">Agoda</h3>
<span class="bg-secondary-container text-on-secondary-container px-md py-1 rounded-full text-[12px] font-bold uppercase tracking-widest mb-md">
                        Sắp ra mắt
                    </span>
<p class="font-body-sm text-on-surface-variant max-w-[200px]">Tính năng đang được phát triển và sẽ sớm được ra mắt cho người dùng.</p>
</div>
<!-- Placeholder for more -->
<div class="bg-surface-container-low/20 border-2 border-dashed border-outline-variant rounded-xl flex flex-col items-center justify-center min-h-[200px] hover:bg-surface-container-low/40 transition-colors cursor-pointer group">
<span class="material-symbols-outlined text-4xl text-outline-variant group-hover:scale-110 transition-transform mb-sm">add_circle</span>
<span class="font-label-md text-outline font-bold uppercase">Thêm nền tảng mới</span>
</div>
</div>
<!-- Sync Log Section -->
<section class="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm">
<div class="flex items-center justify-between mb-xl">
<h3 class="font-headline-sm text-headline-sm">Nhật ký đồng bộ</h3>
<button class="text-primary font-label-md flex items-center gap-xs hover:underline" data-route="/integrations">
                        Xem tất cả lịch sử
                        <span class="material-symbols-outlined text-[18px]">open_in_new</span>
</button>
</div>
<div class="space-y-lg relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[2px] before:bg-outline-variant">
<!-- Timeline Item 1 -->
<div class="relative pl-10">
<div class="absolute left-0 top-1 w-6 h-6 bg-primary-container rounded-full flex items-center justify-center z-10">
<span class="material-symbols-outlined text-[14px] text-on-primary" style="font-variation-settings: 'FILL' 1;">check</span>
</div>
<div class="flex flex-col md:flex-row md:items-center justify-between gap-sm">
<div>
<h4 class="font-label-md font-bold text-on-surface">Đồng bộ hoàn tất: TripAdvisor</h4>
<p class="font-body-sm text-on-surface-variant">Thêm mới 12 reviews, cập nhật 5 reviews hiện có.</p>
</div>
<div class="flex flex-col items-end shrink-0">
<span class="font-mono-sm text-on-surface-variant">2024-05-20 14:32:15</span>
<span class="text-[12px] text-primary font-bold uppercase">Thành công</span>
</div>
</div>
</div>
<!-- Timeline Item 2 -->
<div class="relative pl-10">
<div class="absolute left-0 top-1 w-6 h-6 bg-primary-container rounded-full flex items-center justify-center z-10">
<span class="material-symbols-outlined text-[14px] text-on-primary" style="font-variation-settings: 'FILL' 1;">check</span>
</div>
<div class="flex flex-col md:flex-row md:items-center justify-between gap-sm">
<div>
<h4 class="font-label-md font-bold text-on-surface">Đồng bộ hoàn tất: Booking.com</h4>
<p class="font-body-sm text-on-surface-variant">Đã cập nhật chỉ số đánh giá tổng thể.</p>
</div>
<div class="flex flex-col items-end shrink-0">
<span class="font-mono-sm text-on-surface-variant">2024-05-20 13:45:00</span>
<span class="text-[12px] text-primary font-bold uppercase">Thành công</span>
</div>
</div>
</div>
<!-- Timeline Item 3 (Failure) -->
<div class="relative pl-10">
<div class="absolute left-0 top-1 w-6 h-6 bg-error rounded-full flex items-center justify-center z-10">
<span class="material-symbols-outlined text-[14px] text-on-error" style="font-variation-settings: 'FILL' 1;">close</span>
</div>
<div class="flex flex-col md:flex-row md:items-center justify-between gap-sm">
<div>
<h4 class="font-label-md font-bold text-error">Đồng bộ thất bại: Google Business</h4>
<p class="font-body-sm text-on-surface-variant">Lỗi kết nối API: Authentication failed (401).</p>
</div>
<div class="flex flex-col items-end shrink-0">
<span class="font-mono-sm text-on-surface-variant">2024-05-20 09:15:33</span>
<span class="text-[12px] text-error font-bold uppercase">Thất bại</span>
</div>
</div>
</div>
<!-- Timeline Item 4 -->
<div class="relative pl-10">
<div class="absolute left-0 top-1 w-6 h-6 bg-primary-container rounded-full flex items-center justify-center z-10">
<span class="material-symbols-outlined text-[14px] text-on-primary" style="font-variation-settings: 'FILL' 1;">check</span>
</div>
<div class="flex flex-col md:flex-row md:items-center justify-between gap-sm">
<div>
<h4 class="font-label-md font-bold text-on-surface">Đồng bộ hoàn tất: TripAdvisor</h4>
<p class="font-body-sm text-on-surface-variant">Hệ thống tự động đồng bộ định kỳ hàng ngày.</p>
</div>
<div class="flex flex-col items-end shrink-0">
<span class="font-mono-sm text-on-surface-variant">2024-05-20 00:00:01</span>
<span class="text-[12px] text-primary font-bold uppercase">Thành công</span>
</div>
</div>
</div>
</div>
</section>
</div>
<!-- Footer -->
<footer class="w-full py-xl border-t border-outline-variant bg-surface-bright mt-auto">
<div class="flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto px-lg">
<div class="mb-md md:mb-0">
<p class="font-body-sm text-on-surface-variant">© 2024 ReviewAI Tourism Intelligence. All rights reserved.</p>
</div>
<div class="flex gap-lg">
<a class="font-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">Privacy Policy</a>
<a class="font-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">Terms of Service</a>
<a class="font-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">Contact Support</a>
<a class="font-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">API Documentation</a>
</div>
</div>
</footer>`;
