export const layout = "public";
export const title = "Tiếp tục với Google";
export const html = `<main class="login-page min-h-screen flex flex-col md:flex-row">
<section class="login-left-panel md:w-[40%] bg-on-secondary-fixed text-on-secondary p-lg md:p-3xl flex flex-col justify-between relative overflow-hidden">
<div class="absolute -top-24 -right-24 w-96 h-96 bg-primary opacity-10 rounded-full blur-3xl"></div>
<div class="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
<div class="login-left-visual" aria-hidden="true">
<div class="login-ai-node login-ai-node-a"></div>
<div class="login-ai-node login-ai-node-b"></div>
<div class="login-ai-node login-ai-node-c"></div>
<div class="login-mockup-card">
<div class="flex items-center justify-between mb-md">
<div class="space-y-xs">
<div class="login-mock-line w-24"></div>
<div class="login-mock-line w-16"></div>
</div>
<span class="material-symbols-outlined text-primary-fixed-dim text-xl" data-icon="shield_lock">shield_lock</span>
</div>
<div class="login-mock-chart">
<span style="height: 46%"></span>
<span style="height: 66%"></span>
<span style="height: 54%"></span>
<span style="height: 88%"></span>
<span style="height: 74%"></span>
<span style="height: 96%"></span>
</div>
<div class="login-mock-insight">
<span class="material-symbols-outlined text-sm" data-icon="verified_user">verified_user</span>
<span>SSO secured</span>
</div>
</div>
</div>
<div class="relative z-10 login-left-content">
<div class="flex items-center gap-sm mb-3xl">
<span class="material-symbols-outlined text-primary-fixed text-4xl" data-icon="psychology" style="font-variation-settings: 'FILL' 1;">psychology</span>
<span class="font-headline-md text-headline-md font-bold tracking-tight text-surface-container-lowest">ReviewAI</span>
</div>
<h1 class="font-display-lg text-display-lg-mobile md:text-display-lg mb-lg leading-tight">
                    Đăng nhập an toàn bằng <span class="text-primary-fixed-dim">Google Workspace.</span>
</h1>
<p class="font-body-lg text-body-lg text-surface-variant/80 mb-2xl max-w-md">
                    Kết nối tài khoản doanh nghiệp của bạn để truy cập dashboard, cảnh báo AI và báo cáo vận hành trong một phiên bảo mật.
                </p>
<ul class="space-y-md">
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="admin_panel_settings">admin_panel_settings</span>
<span class="font-label-md text-label-md">Xác thực doanh nghiệp qua Google</span>
</li>
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="sync_lock">sync_lock</span>
<span class="font-label-md text-label-md">Đồng bộ phiên đăng nhập bảo mật</span>
</li>
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="dashboard">dashboard</span>
<span class="font-label-md text-label-md">Vào dashboard ngay sau khi xác nhận</span>
</li>
</ul>
</div>
</section>
<section class="login-form-panel md:w-[60%] bg-surface-container-lowest flex items-center justify-center p-lg md:p-3xl relative">
<div class="login-language-switch" aria-label="Language selector">
<button class="is-active" type="button">VI</button>
<span></span>
<button type="button">EN</button>
</div>
<div class="w-full max-w-md space-y-2xl">
<div class="text-center md:text-left">
<a class="inline-flex items-center gap-xs text-label-md font-label-md text-on-surface-variant hover:text-primary transition-colors mb-lg" href="/login">
<span class="material-symbols-outlined text-base" data-icon="arrow_back">arrow_back</span>
                    Quay lại đăng nhập
                </a>
<h2 class="font-headline-lg text-headline-lg text-on-surface mb-xs">Tiếp tục với Google</h2>
<p class="font-body-md text-body-md text-on-surface-variant">Chọn tài khoản Google Workspace để ReviewAI xác thực phiên đăng nhập của bạn.</p>
</div>
<div class="space-y-lg">
<button class="login-google-button w-full flex items-center justify-center gap-md py-md px-lg border rounded-lg font-label-md text-label-md text-on-surface transition-all active:scale-95" data-route="/dashboard">
<img alt="Google Logo" class="w-5 h-5" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCbPNswrakvXDDbYLW_yZXUDsVFPA3XzxLq0ouRVsK0IE1nb4Ps5iKB9oM5NVdGDNGQNBcXHWZb-tNtsSdKiR3Jxj06FOWqPEhVLlGfnizx6HZ9dbjJ5js-D-Z-pO0T4_RIQ_n1zr0tBt6RHgqViid6MB7xVe72-NIGQOY4ybYK_R7HZ1f6GEtuLCgoVvGAb1cen-uxllLxccmo46yEAvTVYeTK5YYOLBPSs0Vn0C9Avlc4lP3kSknCb_nCrLX-QJRgl-OV4yE2npM"/>
                    Tiếp tục với Google
                </button>
<div class="login-auth-card">
<div class="flex items-start gap-md">
<div class="login-auth-icon">
<span class="material-symbols-outlined" data-icon="workspace_premium">workspace_premium</span>
</div>
<div class="min-w-0">
<p class="font-label-md text-label-md text-on-surface font-bold">ReviewAI chỉ đọc thông tin hồ sơ cơ bản</p>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-xs">Tên, email công việc và tổ chức dùng để xác thực quyền truy cập dashboard. Không truy cập email hay Drive.</p>
</div>
</div>
</div>
<div class="grid grid-cols-1 gap-sm">
<button class="login-account-option" data-route="/dashboard">
<span class="login-account-avatar">A</span>
<span class="min-w-0 text-left">
<span class="block font-label-md text-label-md text-on-surface">admin@resort-demo.com</span>
<span class="block font-body-sm text-body-sm text-on-surface-variant">Resort Đà Nẵng Workspace</span>
</span>
<span class="material-symbols-outlined ml-auto text-on-surface-variant" data-icon="chevron_right">chevron_right</span>
</button>
<button class="login-account-option" data-route="/dashboard">
<span class="login-account-avatar">M</span>
<span class="min-w-0 text-left">
<span class="block font-label-md text-label-md text-on-surface">manager@reviewai.com</span>
<span class="block font-body-sm text-body-sm text-on-surface-variant">Tài khoản quản lý mẫu</span>
</span>
<span class="material-symbols-outlined ml-auto text-on-surface-variant" data-icon="chevron_right">chevron_right</span>
</button>
</div>
<div class="relative flex items-center">
<div class="flex-grow border-t border-outline-variant"></div>
<span class="flex-shrink mx-md font-label-md text-label-md text-on-surface-variant/50">Hoặc</span>
<div class="flex-grow border-t border-outline-variant"></div>
</div>
<button class="w-full border border-outline-variant text-on-surface py-md px-lg rounded-lg font-label-md text-label-md hover:bg-surface-container-low transition-all" data-route="/login">
                    Đăng nhập bằng Email
                </button>
</div>
</div>
<div class="login-corner-footer hidden md:flex">
<span>© 2024 ReviewAI</span>
<a href="#">Privacy</a>
<a href="#">Terms</a>
<a href="#">Support</a>
</div>
</section>
</main>`;
