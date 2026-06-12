export const layout = "public";
export const title = "Đăng ký";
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
<span class="material-symbols-outlined text-primary-fixed-dim text-xl" data-icon="rocket_launch">rocket_launch</span>
</div>
<div class="login-mock-chart">
<span style="height: 44%"></span>
<span style="height: 58%"></span>
<span style="height: 76%"></span>
<span style="height: 62%"></span>
<span style="height: 88%"></span>
<span style="height: 96%"></span>
</div>
<div class="login-mock-insight">
<span class="material-symbols-outlined text-sm" data-icon="auto_awesome">auto_awesome</span>
<span>Setup in 3 steps</span>
</div>
</div>
</div>
<div class="relative z-10 login-left-content">
<div class="flex items-center gap-sm mb-3xl">
<span class="material-symbols-outlined text-primary-fixed text-4xl" data-icon="psychology" style="font-variation-settings: 'FILL' 1;">psychology</span>
<span class="font-headline-md text-headline-md font-bold tracking-tight text-surface-container-lowest">ReviewAI</span>
</div>
<h1 class="font-display-lg text-display-lg-mobile md:text-display-lg mb-lg leading-tight">
                    Thiết lập nền tảng phân tích <span class="text-primary-fixed-dim">trong vài phút.</span>
</h1>
<p class="font-body-lg text-body-lg text-surface-variant/80 mb-2xl max-w-md">
                    Tạo tài khoản doanh nghiệp, kết nối nguồn review và để AI ưu tiên những hành động tác động nhất cho đội vận hành.
                </p>
<ul class="space-y-md">
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="person_add">person_add</span>
<span class="font-label-md text-label-md">Bước 1: tạo tài khoản quản trị</span>
</li>
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="hub">hub</span>
<span class="font-label-md text-label-md">Bước 2: kết nối nền tảng review</span>
</li>
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="monitoring">monitoring</span>
<span class="font-label-md text-label-md">Bước 3: nhận dashboard AI realtime</span>
</li>
</ul>
</div>
<div class="relative z-10 mt-3xl">
<div class="bg-white/8 border border-white/12 rounded-xl p-lg backdrop-blur-sm">
<p class="font-body-sm text-body-sm italic mb-md text-surface-variant/86">"ReviewAI giúp đội vận hành nhìn thấy vấn đề lặp lại nhanh hơn thay vì chờ báo cáo thủ công cuối tuần."</p>
<div class="flex items-center gap-sm">
<div class="w-10 h-10 rounded-full bg-primary-fixed/18 text-primary-fixed flex items-center justify-center font-bold">R</div>
<div>
<p class="font-label-md text-label-md">Resort Đà Nẵng Demo</p>
<p class="font-body-sm text-body-sm text-surface-variant/60">Operations team</p>
</div>
</div>
</div>
</div>
</section>
<section class="login-form-panel md:w-[60%] bg-surface-container-lowest flex items-center justify-center p-lg md:p-3xl relative">
<div class="login-language-switch" aria-label="Language selector">
<button class="is-active" type="button">VI</button>
<span></span>
<button type="button">EN</button>
</div>
<div class="w-full max-w-[560px] space-y-2xl">
<div class="text-center md:text-left">
<a class="inline-flex items-center gap-xs text-label-md font-label-md text-on-surface-variant hover:text-primary transition-colors mb-lg" href="/login">
<span class="material-symbols-outlined text-base" data-icon="arrow_back">arrow_back</span>
                    Quay lại đăng nhập
                </a>
<h2 class="font-headline-lg text-headline-lg text-on-surface mb-xs">Đăng ký tài khoản</h2>
<p class="font-body-md text-body-md text-on-surface-variant">Bắt đầu với tài khoản quản trị mẫu cho khách sạn hoặc resort của bạn.</p>
</div>
<form class="space-y-lg" id="register-form">
<div class="grid grid-cols-1 md:grid-cols-2 gap-lg">
<div class="space-y-xs">
<label class="font-label-md text-label-md text-on-surface-variant" for="full_name">Họ và tên</label>
<input class="login-input w-full px-md py-md rounded-lg border bg-white transition-all font-body-md text-body-md" id="full_name" name="full_name" placeholder="Nguyễn Văn A" required="" type="text"/>
</div>
<div class="space-y-xs">
<label class="font-label-md text-label-md text-on-surface-variant" for="email">Email công ty</label>
<input class="login-input w-full px-md py-md rounded-lg border bg-white transition-all font-body-md text-body-md" id="email" name="email" placeholder="email@congty.com" required="" type="email"/>
</div>
</div>
<div class="grid grid-cols-1 md:grid-cols-2 gap-lg">
<div class="space-y-xs">
<label class="font-label-md text-label-md text-on-surface-variant" for="phone">Số điện thoại</label>
<input class="login-input w-full px-md py-md rounded-lg border bg-white transition-all font-body-md text-body-md" id="phone" name="phone" placeholder="090 123 4567" required="" type="tel"/>
</div>
<div class="space-y-xs">
<label class="font-label-md text-label-md text-on-surface-variant" for="property_name">Tên khách sạn/resort</label>
<input class="login-input w-full px-md py-md rounded-lg border bg-white transition-all font-body-md text-body-md" id="property_name" name="property_name" placeholder="Emerald Bay Resort" required="" type="text"/>
</div>
</div>
<div class="grid grid-cols-1 md:grid-cols-2 gap-lg">
<div class="space-y-xs">
<label class="font-label-md text-label-md text-on-surface-variant" for="password">Mật khẩu</label>
<div class="relative">
<input class="login-input w-full px-md py-md pr-12 rounded-lg border bg-white transition-all font-body-md text-body-md" id="password" name="password" placeholder="Tối thiểu 8 ký tự" required="" type="password"/>
<button class="login-password-toggle absolute right-md top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors" data-action="toggle-password" type="button">
<span class="login-password-icon material-symbols-outlined" data-icon="visibility">visibility</span>
</button>
</div>
</div>
<div class="space-y-xs">
<label class="font-label-md text-label-md text-on-surface-variant" for="confirm_password">Xác nhận mật khẩu</label>
<div class="relative">
<input class="login-input w-full px-md py-md pr-12 rounded-lg border bg-white transition-all font-body-md text-body-md" id="confirm_password" name="confirm_password" placeholder="Nhập lại mật khẩu" required="" type="password"/>
<button class="login-password-toggle absolute right-md top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors" data-action="toggle-password" type="button">
<span class="login-password-icon material-symbols-outlined" data-icon="visibility">visibility</span>
</button>
</div>
</div>
</div>
<div class="login-auth-card">
<div class="flex items-start gap-md">
<div class="login-auth-icon">
<span class="material-symbols-outlined" data-icon="verified_user">verified_user</span>
</div>
<div>
<p class="font-label-md text-label-md text-on-surface font-bold">Dữ liệu demo, chưa tạo tài khoản thật</p>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-xs">Sau khi bấm đăng ký, bạn sẽ đi qua luồng onboarding để kết nối nguồn review mẫu.</p>
</div>
</div>
</div>
<label class="register-terms flex items-start gap-md cursor-pointer">
<input class="mt-1 w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary-container bg-white cursor-pointer" id="terms" name="terms" required="" type="checkbox"/>
<span class="font-body-sm text-body-sm text-on-surface-variant">Tôi đồng ý với <a class="text-primary font-bold hover:underline" href="#">Điều khoản dịch vụ</a> và <a class="text-primary font-bold hover:underline" href="#">Chính sách bảo mật</a> của ReviewAI.</span>
</label>
<button class="login-primary-button w-full text-on-primary py-md px-lg rounded-lg font-headline-sm text-headline-sm active:scale-95 transition-all" type="submit" data-route="/onboarding/connect">
                    Đăng ký
                </button>
<p class="text-center font-body-sm text-body-sm text-on-surface-variant">
                    Đã có tài khoản? 
                    <a class="text-primary font-bold hover:underline" href="/login">Đăng nhập</a>
</p>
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
