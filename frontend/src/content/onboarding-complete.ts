export const layout = "onboarding";
export const title = "Onboarding - Hoàn tất";
export const html = `<!-- Progress Header Section -->
<header class="onboarding-step-header w-full px-lg">
<div class="max-w-4xl mx-auto">
<div class="flex flex-col items-center gap-md">
<div class="flex items-center gap-sm">
<span class="font-label-md text-label-md text-primary font-bold uppercase tracking-wider">Bước 3/3</span>
<div class="w-1.5 h-1.5 rounded-full bg-outline-variant"></div>
<span class="font-label-md text-label-md text-on-surface-variant">Hoàn tất thiết lập</span>
</div>
<div class="w-full h-2 bg-surface-container-high rounded-full overflow-hidden max-w-md">
<div class="active-step-bar h-full bg-primary-container w-full"></div>
</div>
</div>
</div>
</header>
<!-- Main Content Canvas -->
<main class="flex-grow flex items-center justify-center relative p-md md:p-xl overflow-hidden">
<!-- Atmospheric Background Element -->
<div class="absolute -top-[10%] -right-[5%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] pointer-events-none"></div>
<div class="absolute -bottom-[10%] -left-[5%] w-[400px] h-[400px] bg-tertiary/5 rounded-full blur-[100px] pointer-events-none"></div>
<div class="w-full max-w-2xl bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant p-lg md:p-3xl text-center relative z-10 transition-all duration-500 scale-100 opacity-100">
<!-- Success Visual -->
<div class="mb-xl flex justify-center">
<div class="relative w-32 h-32 flex items-center justify-center animate-float">
<!-- Circular pulse effects -->
<div class="absolute inset-0 bg-primary-container/20 rounded-full animate-ping opacity-20"></div>
<div class="absolute inset-2 bg-primary-container/30 rounded-full opacity-40"></div>
<div class="w-24 h-24 bg-primary-container rounded-full flex items-center justify-center shadow-lg shadow-primary-container/30">
<span class="material-symbols-outlined text-[64px] text-white" style="font-variation-settings: 'wght' 600;">check_circle</span>
</div>
</div>
</div>
<!-- Content -->
<h1 class="font-headline-lg text-headline-lg text-on-surface mb-md">
                Tuyệt vời! Hệ thống đã sẵn sàng
            </h1>
<p class="font-body-md text-body-md text-on-surface-variant max-w-md mx-auto mb-2xl">
                Tài khoản của bạn đã được thiết lập thành công. Chúng tôi đã chuẩn bị sẵn sàng các tài nguyên cần thiết cho hành trình khám phá dữ liệu của bạn.
            </p>
<!-- Configuration Summary Card -->
<div class="onboarding-summary-card mb-3xl text-left">
<h3 class="onboarding-summary-title flex items-center justify-center gap-xs">
<span class="material-symbols-outlined">settings_input_component</span>
                    Tóm tắt cấu hình
                </h3>
<div class="onboarding-summary-grid">
<div class="onboarding-summary-item">
<span class="onboarding-summary-label">Kết nối</span>
<div class="onboarding-summary-value">
<span class="material-symbols-outlined">hub</span>
<span>2 nền tảng</span>
</div>
</div>
<div class="onboarding-summary-item">
<span class="onboarding-summary-label">Ngôn ngữ</span>
<div class="onboarding-summary-value">
<span class="material-symbols-outlined">translate</span>
<span>Tiếng Việt &amp; Anh</span>
</div>
</div>
<div class="onboarding-summary-item">
<span class="onboarding-summary-label">Tần suất đồng bộ</span>
<div class="onboarding-summary-value">
<span class="material-symbols-outlined">sync</span>
<span>Mỗi giờ</span>
</div>
</div>
</div>
</div>
<!-- Primary Action -->
<div class="space-y-lg flex flex-col items-center">
<button class="w-full md:w-auto px-3xl py-md bg-primary-container hover:bg-primary-container/90 text-white rounded-lg font-headline-sm text-headline-sm flex items-center justify-center gap-md transition-all duration-300 transform hover:scale-[1.02] active:scale-95 shadow-md shadow-primary-container/20 group" data-route="/dashboard">
                    Bắt đầu sử dụng
                    <span class="material-symbols-outlined transition-transform group-hover:translate-x-1">arrow_forward</span>
</button>
<div class="onboarding-loading-alert">
<div class="flex flex-col sm:flex-row items-center justify-center gap-sm text-center">
<span class="material-symbols-outlined animate-spin">sync</span>
<p class="font-body-sm text-body-sm">
                            Dữ liệu của bạn đang được AI quét và phân tích, kết quả sẽ hiển thị trong vài phút.
                        </p>
</div>
</div>
</div>
</div>
<!-- Confetti Decoration Layer (Visual only) -->
<div class="absolute inset-0 pointer-events-none opacity-20" id="confetti-container"></div>
</main>
<!-- Footer Component from Shared JSON -->
<footer class="w-full py-xl bg-surface-bright border-t border-outline-variant">
<div class="flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto px-lg">
<div class="flex flex-col items-center md:items-start mb-lg md:mb-0">
<span class="font-headline-sm text-headline-sm font-bold text-primary mb-xs">ReviewAI</span>
<p class="font-body-sm text-body-sm text-on-surface-variant opacity-70">© 2024 ReviewAI Tourism Intelligence. All rights reserved.</p>
</div>
<div class="flex flex-wrap justify-center gap-lg">
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">Privacy Policy</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">Terms of Service</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">Contact Support</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">API Documentation</a>
</div>
</div>
</footer>`;
