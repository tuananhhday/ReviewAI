export const layout = "onboarding";
export const title = "Onboarding - Kết nối";
export const html = `<!-- Progress Header Section -->
<header class="onboarding-step-header w-full px-lg">
<div class="max-w-4xl mx-auto">
<div class="flex flex-col items-center gap-md">
<div class="flex items-center gap-sm">
<span class="font-label-md text-label-md text-primary font-bold uppercase tracking-wider">Bước 1/3</span>
<div class="w-1.5 h-1.5 rounded-full bg-outline-variant"></div>
<span class="font-label-md text-label-md text-on-surface-variant">Kết nối nền tảng</span>
</div>
<div class="w-full h-2 bg-surface-container-high rounded-full overflow-hidden max-w-md">
<div class="active-step-bar h-full bg-primary-container w-1/3"></div>
</div>
</div>
</div>
</header>
<!-- Main Content Canvas -->
<main class="flex-grow flex items-center justify-center p-lg">
<div class="max-w-4xl w-full bg-surface-container-lowest rounded-xl p-xl shadow-sm border border-outline-variant">
<div class="text-center mb-xl">
<h1 class="font-headline-lg text-headline-lg text-on-surface mb-sm">Kết nối nền tảng đánh giá của bạn</h1>
<p class="font-body-md text-body-md text-on-surface-variant">Chọn các nền tảng bạn muốn đồng bộ hóa dữ liệu đánh giá vào ReviewAI.</p>
</div>
<!-- Platform 2x2 Grid -->
<div class="grid grid-cols-1 md:grid-cols-2 gap-lg mb-xl">
<!-- TripAdvisor Card -->
<div class="platform-card flex flex-col p-lg border border-outline-variant rounded-xl transition-all duration-200">
<div class="flex justify-between items-start mb-md">
<div class="brand-logo-tile">
<img alt="Tripadvisor logo" src="/brand-icons/tripadvisor.svg"/>
</div>
<span class="bg-surface-container-low text-on-secondary-container px-sm py-xs rounded text-label-md font-label-md">Chưa kết nối</span>
</div>
<h3 class="font-headline-sm text-headline-sm mb-xs">TripAdvisor</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant mb-lg">Dữ liệu đánh giá từ trang du lịch lớn nhất thế giới.</p>
<button class="mt-auto w-full py-md bg-primary-container hover:bg-primary text-on-primary font-label-md text-label-md rounded-lg transition-colors flex items-center justify-center gap-sm" onclick="togglePlatform(this)">
<span>Kết nối</span>
</button>
</div>
<!-- Booking.com Card -->
<div class="platform-card flex flex-col p-lg border border-outline-variant rounded-xl transition-all duration-200">
<div class="flex justify-between items-start mb-md">
<div class="brand-logo-tile">
<img alt="Booking.com logo" src="/brand-icons/bookingdotcom.svg"/>
</div>
<span class="bg-surface-container-low text-on-secondary-container px-sm py-xs rounded text-label-md font-label-md">Chưa kết nối</span>
</div>
<h3 class="font-headline-sm text-headline-sm mb-xs">Booking.com</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant mb-lg">Phản hồi từ khách hàng đặt phòng trực tuyến toàn cầu.</p>
<button class="mt-auto w-full py-md bg-primary-container hover:bg-primary text-on-primary font-label-md text-label-md rounded-lg transition-colors flex items-center justify-center gap-sm" onclick="togglePlatform(this)">
<span>Kết nối</span>
</button>
</div>
<!-- Google Business Card -->
<div class="platform-card flex flex-col p-lg border border-outline-variant rounded-xl transition-all duration-200">
<div class="flex justify-between items-start mb-md">
<div class="brand-logo-tile">
<img alt="Google logo" src="/brand-icons/google.svg"/>
</div>
<span class="bg-surface-container-low text-on-secondary-container px-sm py-xs rounded text-label-md font-label-md">Chưa kết nối</span>
</div>
<h3 class="font-headline-sm text-headline-sm mb-xs">Google Business</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant mb-lg">Đánh giá địa điểm và dịch vụ trên bản đồ Google.</p>
<button class="mt-auto w-full py-md bg-primary-container hover:bg-primary text-on-primary font-label-md text-label-md rounded-lg transition-colors flex items-center justify-center gap-sm" onclick="togglePlatform(this)">
<span>Kết nối</span>
</button>
</div>
<!-- Agoda Card (Coming Soon) -->
<div class="platform-card flex flex-col p-lg border border-outline-variant rounded-xl opacity-60 bg-surface-container-low grayscale">
<div class="flex justify-between items-start mb-md">
<div class="brand-logo-tile brand-logo-tile-muted">
<img alt="Agoda logo" src="/brand-icons/agoda.ico"/>
</div>
<span class="bg-tertiary-container text-on-tertiary-container px-sm py-xs rounded text-label-md font-label-md uppercase">Sắp ra mắt</span>
</div>
<h3 class="font-headline-sm text-headline-sm mb-xs">Agoda</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant mb-lg">Nền tảng du lịch phổ biến nhất tại thị trường Châu Á.</p>
<button class="mt-auto w-full py-md bg-outline-variant text-on-surface-variant font-label-md text-label-md rounded-lg cursor-pointer">
<span>Vô hiệu hóa</span>
</button>
</div>
</div>
<!-- Footer Action Section -->
<div class="flex flex-col sm:flex-row justify-between items-center gap-md pt-xl border-t border-outline-variant">
<button class="onboarding-secondary-button flex items-center justify-center gap-sm font-label-md text-label-md transition-all" data-route="/register">
<span class="material-symbols-outlined">arrow_back</span>
<span>Quay lại</span>
</button>
<button class="onboarding-primary-button px-3xl py-md rounded-lg font-label-md text-label-md transition-all duration-300 cursor-pointer flex items-center justify-center gap-sm" id="btn-continue" data-route="/onboarding/configure">
<span>Tiếp tục</span>
<span class="material-symbols-outlined">arrow_forward</span>
</button>
</div>
</div>
</main>
<!-- Background Decoration -->
<div class="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
<div class="absolute top-0 right-0 w-1/3 h-1/3 bg-primary-container/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
<div class="absolute bottom-0 left-0 w-1/4 h-1/4 bg-tertiary-container/5 blur-3xl rounded-full -translate-x-1/2 translate-y-1/2"></div>
</div>
<!-- Footer Content -->
<footer class="w-full py-lg px-lg">
<div class="max-w-4xl mx-auto flex flex-col md:flex-row justify-between items-center gap-md">
<span class="font-body-sm text-body-sm text-on-surface-variant">© 2024 ReviewAI Tourism Intelligence.</span>
<div class="flex items-center gap-lg">
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">Hỗ trợ</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">Bảo mật</a>
</div>
</div>
</footer>`;
