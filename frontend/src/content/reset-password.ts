export const layout = "public";
export const title = "Đặt lại mật khẩu";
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
<span class="material-symbols-outlined text-primary-fixed-dim text-xl" data-icon="encrypted">encrypted</span>
</div>
<div class="login-mock-chart">
<span style="height: 50%"></span>
<span style="height: 72%"></span>
<span style="height: 58%"></span>
<span style="height: 84%"></span>
<span style="height: 78%"></span>
<span style="height: 94%"></span>
</div>
<div class="login-mock-insight">
<span class="material-symbols-outlined text-sm" data-icon="verified_user">verified_user</span>
<span>New credentials</span>
</div>
</div>
</div>
<div class="relative z-10 login-left-content">
<div class="flex items-center gap-sm mb-3xl">
<span class="material-symbols-outlined text-primary-fixed text-4xl" data-icon="psychology" style="font-variation-settings: 'FILL' 1;">psychology</span>
<span class="font-headline-md text-headline-md font-bold tracking-tight text-surface-container-lowest">ReviewAI</span>
</div>
<h1 class="font-display-lg text-display-lg-mobile md:text-display-lg mb-lg leading-tight">
                    Tạo mật khẩu mới cho <span class="text-primary-fixed-dim">tài khoản ReviewAI.</span>
</h1>
<p class="font-body-lg text-body-lg text-surface-variant/80 mb-2xl max-w-md">
                    Chọn mật khẩu mạnh để bảo vệ dữ liệu phân tích khách hàng, cảnh báo vận hành và báo cáo nội bộ.
                </p>
<ul class="space-y-md">
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="password">password</span>
<span class="font-label-md text-label-md">Tối thiểu 8 ký tự</span>
</li>
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="key">key</span>
<span class="font-label-md text-label-md">Nên có chữ hoa, số và ký tự đặc biệt</span>
</li>
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="login">login</span>
<span class="font-label-md text-label-md">Đăng nhập lại sau khi cập nhật</span>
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
<h2 class="font-headline-lg text-headline-lg text-on-surface mb-xs">Đặt lại mật khẩu</h2>
<p class="font-body-md text-body-md text-on-surface-variant">Nhập mật khẩu mới và xác nhận lại để hoàn tất khôi phục tài khoản.</p>
</div>
<form class="space-y-lg" id="resetPasswordForm">
<div class="space-y-xs">
<label class="font-label-md text-label-md text-on-surface-variant" for="new-password">Mật khẩu mới</label>
<div class="relative">
<input class="login-input w-full px-md py-md rounded-lg border bg-white transition-all font-body-md text-body-md" id="new-password" name="password" placeholder="••••••••" required="" type="password"/>
<button class="login-password-toggle absolute right-md top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors" data-action="toggle-password" type="button">
<span class="login-password-icon material-symbols-outlined" data-icon="visibility">visibility</span>
</button>
</div>
</div>
<div class="space-y-xs">
<label class="font-label-md text-label-md text-on-surface-variant" for="confirm-password">Xác nhận mật khẩu</label>
<div class="relative">
<input class="login-input w-full px-md py-md rounded-lg border bg-white transition-all font-body-md text-body-md" id="confirm-password" name="confirmPassword" placeholder="••••••••" required="" type="password"/>
<button class="login-password-toggle absolute right-md top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors" data-action="toggle-password" type="button">
<span class="login-password-icon material-symbols-outlined" data-icon="visibility">visibility</span>
</button>
</div>
</div>
<div class="login-auth-card">
<div class="flex items-start gap-md">
<div class="login-auth-icon">
<span class="material-symbols-outlined" data-icon="shield">shield</span>
</div>
<p class="font-body-sm text-body-sm text-on-surface-variant">Demo hiện chưa kiểm tra độ mạnh mật khẩu. Khi tích hợp thật, form này sẽ xác thực token email và cập nhật mật khẩu qua API.</p>
</div>
</div>
<button class="login-primary-button w-full text-on-primary py-md px-lg rounded-lg font-headline-sm text-headline-sm active:scale-95 transition-all" type="submit" data-route="/login">
                    Cập nhật mật khẩu
                </button>
</form>
</div>
<div class="login-corner-footer hidden md:flex">
<span>© 2024 ReviewAI</span>
<a href="#">Privacy</a>
<a href="#">Terms</a>
<a href="#">Support</a>
</div>
</section>
</main>`;
