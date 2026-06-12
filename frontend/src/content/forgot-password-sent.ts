export const layout = "public";
export const title = "Đã gửi liên kết đặt lại mật khẩu";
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
<span class="material-symbols-outlined text-primary-fixed-dim text-xl" data-icon="outgoing_mail">outgoing_mail</span>
</div>
<div class="login-mock-chart">
<span style="height: 42%"></span>
<span style="height: 58%"></span>
<span style="height: 74%"></span>
<span style="height: 66%"></span>
<span style="height: 88%"></span>
<span style="height: 80%"></span>
</div>
<div class="login-mock-insight">
<span class="material-symbols-outlined text-sm" data-icon="mark_email_read">mark_email_read</span>
<span>Email sent</span>
</div>
</div>
</div>
<div class="relative z-10 login-left-content">
<div class="flex items-center gap-sm mb-3xl">
<span class="material-symbols-outlined text-primary-fixed text-4xl" data-icon="psychology" style="font-variation-settings: 'FILL' 1;">psychology</span>
<span class="font-headline-md text-headline-md font-bold tracking-tight text-surface-container-lowest">ReviewAI</span>
</div>
<h1 class="font-display-lg text-display-lg-mobile md:text-display-lg mb-lg leading-tight">
                    Kiểm tra email để <span class="text-primary-fixed-dim">đặt lại mật khẩu.</span>
</h1>
<p class="font-body-lg text-body-lg text-surface-variant/80 mb-2xl max-w-md">
                    Liên kết đặt lại mật khẩu chỉ có hiệu lực trong thời gian ngắn để bảo vệ dữ liệu dashboard và tài khoản doanh nghiệp.
                </p>
<ul class="space-y-md">
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="timer">timer</span>
<span class="font-label-md text-label-md">Link mẫu hết hạn sau 15 phút</span>
</li>
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="security">security</span>
<span class="font-label-md text-label-md">Không tiết lộ email có tồn tại hay không</span>
</li>
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="lock_reset">lock_reset</span>
<span class="font-label-md text-label-md">Đặt mật khẩu mới trước khi đăng nhập</span>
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
<h2 class="font-headline-lg text-headline-lg text-on-surface mb-xs">Đã gửi hướng dẫn</h2>
<p class="font-body-md text-body-md text-on-surface-variant">Nếu email thuộc tài khoản ReviewAI, bạn sẽ nhận được liên kết đặt lại mật khẩu trong vài phút.</p>
</div>
<div class="login-auth-card">
<div class="flex items-start gap-md">
<div class="login-auth-icon">
<span class="material-symbols-outlined" data-icon="mail">mail</span>
</div>
<div>
<p class="font-label-md text-label-md text-on-surface font-bold">Email mẫu trong demo</p>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-xs">Trong sản phẩm thật, liên kết sẽ được gửi qua email. Ở demo, bấm nút bên dưới để mở trang đặt mật khẩu mới.</p>
</div>
</div>
</div>
<button class="login-primary-button w-full text-on-primary py-md px-lg rounded-lg font-headline-sm text-headline-sm active:scale-95 transition-all" data-route="/reset-password">
                    Mở liên kết đặt lại mật khẩu
                </button>
<button class="w-full border border-outline-variant text-on-surface py-md px-lg rounded-lg font-label-md text-label-md hover:bg-surface-container-low transition-all" data-route="/forgot-password">
                    Gửi lại email
                </button>
<div class="text-center">
<a class="text-primary font-bold hover:underline font-body-sm text-body-sm" href="/login">Quay lại đăng nhập</a>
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
