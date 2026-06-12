export const layout = "public";
export const title = "Quên mật khẩu";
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
<span class="material-symbols-outlined text-primary-fixed-dim text-xl" data-icon="mark_email_unread">mark_email_unread</span>
</div>
<div class="login-mock-chart">
<span style="height: 52%"></span>
<span style="height: 44%"></span>
<span style="height: 70%"></span>
<span style="height: 64%"></span>
<span style="height: 86%"></span>
<span style="height: 78%"></span>
</div>
<div class="login-mock-insight">
<span class="material-symbols-outlined text-sm" data-icon="lock_reset">lock_reset</span>
<span>Secure reset link</span>
</div>
</div>
</div>
<div class="relative z-10 login-left-content">
<div class="flex items-center gap-sm mb-3xl">
<span class="material-symbols-outlined text-primary-fixed text-4xl" data-icon="psychology" style="font-variation-settings: 'FILL' 1;">psychology</span>
<span class="font-headline-md text-headline-md font-bold tracking-tight text-surface-container-lowest">ReviewAI</span>
</div>
<h1 class="font-display-lg text-display-lg-mobile md:text-display-lg mb-lg leading-tight">
                    Khôi phục quyền truy cập <span class="text-primary-fixed-dim">an toàn.</span>
</h1>
<p class="font-body-lg text-body-lg text-surface-variant/80 mb-2xl max-w-md">
                    Gửi liên kết đặt lại mật khẩu tới email công việc để bạn nhanh chóng quay lại dashboard phân tích vận hành.
                </p>
<ul class="space-y-md">
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="mail_lock">mail_lock</span>
<span class="font-label-md text-label-md">Link đặt lại hết hạn sau 15 phút</span>
</li>
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="verified_user">verified_user</span>
<span class="font-label-md text-label-md">Xác thực theo email doanh nghiệp</span>
</li>
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="support_agent">support_agent</span>
<span class="font-label-md text-label-md">Có hỗ trợ nếu tài khoản bị khóa</span>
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
<h2 class="font-headline-lg text-headline-lg text-on-surface mb-xs">Quên mật khẩu?</h2>
<p class="font-body-md text-body-md text-on-surface-variant">Nhập email công việc của bạn. ReviewAI sẽ gửi hướng dẫn đặt lại mật khẩu nếu email tồn tại trong hệ thống.</p>
</div>
<form class="space-y-lg" id="forgotPasswordForm">
<div class="space-y-xs">
<label class="font-label-md text-label-md text-on-surface-variant" for="reset-email">Email công việc</label>
<input class="login-input w-full px-md py-md rounded-lg border bg-white transition-all font-body-md text-body-md" id="reset-email" name="email" placeholder="example@tourism.com" required="" type="email"/>
</div>
<div class="login-auth-card">
<div class="flex items-start gap-md">
<div class="login-auth-icon">
<span class="material-symbols-outlined" data-icon="info">info</span>
</div>
<div>
<p class="font-label-md text-label-md text-on-surface font-bold">Kiểm tra cả hộp thư spam</p>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-xs">Nếu chưa nhận được email sau vài phút, hãy thử lại hoặc liên hệ quản trị viên tài khoản ReviewAI.</p>
</div>
</div>
</div>
<button class="login-primary-button w-full text-on-primary py-md px-lg rounded-lg font-headline-sm text-headline-sm active:scale-95 transition-all" type="submit" data-route="/forgot-password/sent">
                    Gửi liên kết đặt lại mật khẩu
                </button>
</form>
<div class="text-center">
<p class="font-body-sm text-body-sm text-on-surface-variant">
                    Nhớ mật khẩu rồi? 
                    <a class="text-primary font-bold hover:underline" href="/login">Đăng nhập</a>
</p>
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
