export const layout = "public";
export const title = "Đăng nhập";
export const html = `<main class="login-page min-h-screen flex flex-col md:flex-row">
<!-- Left Section (40%) -->
<section class="login-left-panel md:w-[40%] bg-on-secondary-fixed text-on-secondary p-lg md:p-3xl flex flex-col justify-between relative overflow-hidden">
<!-- Decorative Background Element -->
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
<span class="material-symbols-outlined text-primary-fixed-dim text-xl" data-icon="auto_graph">auto_graph</span>
</div>
<div class="login-mock-chart">
<span style="height: 38%"></span>
<span style="height: 62%"></span>
<span style="height: 48%"></span>
<span style="height: 82%"></span>
<span style="height: 68%"></span>
<span style="height: 92%"></span>
</div>
<div class="login-mock-insight">
<span class="material-symbols-outlined text-sm" data-icon="psychology">psychology</span>
<span>AI sentiment +24%</span>
</div>
</div>
</div>
<div class="relative z-10 login-left-content">
<div class="flex items-center gap-sm mb-3xl">
<span class="material-symbols-outlined text-primary-fixed text-4xl" data-icon="psychology" style="font-variation-settings: 'FILL' 1;">psychology</span>
<span class="font-headline-md text-headline-md font-bold tracking-tight text-surface-container-lowest">ReviewAI</span>
</div>
<h1 class="font-display-lg text-display-lg-mobile md:text-display-lg mb-lg leading-tight">
                    Trí tuệ Nhân tạo cho <span class="text-primary-fixed-dim">Ngành Du lịch.</span>
</h1>
<p class="font-body-lg text-body-lg text-surface-variant/80 mb-2xl max-w-md">
                    Chuyển hóa hàng ngàn phản hồi của khách hàng thành những quyết định kinh doanh đột phá trong tích tắc.
                </p>
<ul class="space-y-md">
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="speed">speed</span>
<span class="font-label-md text-label-md">Phân tích 1,000+ review/phút</span>
</li>
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="translate">translate</span>
<span class="font-label-md text-label-md">Hỗ trợ 10+ ngôn ngữ quốc tế</span>
</li>
<li class="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
<span class="material-symbols-outlined text-primary-fixed" data-icon="monitoring">monitoring</span>
<span class="font-label-md text-label-md">Dashboard báo cáo real-time</span>
</li>
</ul>
</div>
<div class="relative z-10 mt-3xl">
<div class="flex items-center gap-md">
<div class="flex -space-x-sm">
<img class="w-8 h-8 rounded-full border-2 border-on-secondary-fixed" data-alt="Professional headshot of a business executive in the tourism industry, soft studio lighting, modern professional aesthetic." src="https://lh3.googleusercontent.com/aida-public/AB6AXuDHupUbFSpaHVm1nld8avzeMmLPbdDPEigIuVkjlQi4dnBtA3H7UZFyOJoRQHeuXayven-Upmj7gCuxMAvqkVjnzC2SPO8RFDCwpRIXAMSgnQ4Q8ONKQoC-8Ths4V9lb_x1RpJ1KA_wcaeMKeyE9LO0manLJ0UQp7xNvFPTCFDfF618z1Tvfb2ijHF7AvkRp6-LUhWSAn2ruyCB60IctF8uHpugil2-1S9gg1R_UJdB_shUp67aaO_-HUNJbeGAYPcMPOK3FSVAdNw"/>
<img class="w-8 h-8 rounded-full border-2 border-on-secondary-fixed" data-alt="Corporate headshot of a female tourism manager, warm professional lighting, high-end software company style." src="https://lh3.googleusercontent.com/aida-public/AB6AXuA8Lb4bJQlIH5JAIJFGnTGISo1O8YIrkSXcSeckEXXVGr-PcE3OhoK9-mfJGa001Yw5Yl26fDmGmbrOegbcIfgoTYH4H4ei_WCucVqR6ULBmTtrPBWOVUjJzvP-jzhsB_Oi0xHBpe2XFh0F8cbx1EJ_Q1s07vKV3D0VNhpe1axDLZewkZKQ0fiy1u6eohCYNrK6zgLNqBTYZEpZpvkduNdzkmvFuVnE3Qymn2ggBYwNjkoiY8A1aJS8mp_TPC9rRU8AJrWCubQZBvE"/>
<img class="w-8 h-8 rounded-full border-2 border-on-secondary-fixed" data-alt="Executive male profile photo, clean minimal background, professional lighting and composition." src="https://lh3.googleusercontent.com/aida-public/AB6AXuBLjs1N01EiYaDN5nld23A0YLPLaqVGq9Vw72onaArje7GgsMzPFtVBTrEIXXZP8NK-J9aQ52nsIIcUo1dB4SyxmJNV8p3-l-4KIsuYVKOfe7xr60KvLcVqtzjA2qh-P_xCo7icpDTbbXB4IYzU0Tuzcy4VWH1BZgZ1CXtw12nhu1xdHTGgIPGKqVpiJ0BLNPh-6x2erMlje0cG2z9fPvqY9757J4G2I8KOV3B7EroSgihByUVhnVW6VpbJuJs0O77Jv90WaUCcXXg"/>
</div>
<p class="text-body-sm font-body-sm text-surface-variant/70 italic">
                        "Giúp chúng tôi tăng 40% điểm hài lòng chỉ sau 3 tháng."
                    </p>
</div>
</div>
</section>
<!-- Right Section (60%) -->
<section class="login-form-panel md:w-[60%] bg-surface-container-lowest flex items-center justify-center p-lg md:p-3xl relative">
<div class="login-language-switch" aria-label="Language selector">
<button class="is-active" type="button">VI</button>
<span></span>
<button type="button">EN</button>
</div>
<div class="w-full max-w-md space-y-2xl">
<div class="text-center md:text-left">
<h2 class="font-headline-lg text-headline-lg text-on-surface mb-xs">Chào mừng trở lại</h2>
<p class="font-body-md text-body-md text-on-surface-variant">Vui lòng nhập thông tin của bạn để truy cập hệ thống.</p>
</div>
<div class="space-y-lg">
<!-- Google SSO Button -->
<button class="login-google-button w-full flex items-center justify-center gap-md py-md px-lg border rounded-lg font-label-md text-label-md text-on-surface transition-all active:scale-95" data-route="/login/google">
<img alt="Google Logo" class="w-5 h-5" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCbPNswrakvXDDbYLW_yZXUDsVFPA3XzxLq0ouRVsK0IE1nb4Ps5iKB9oM5NVdGDNGQNBcXHWZb-tNtsSdKiR3Jxj06FOWqPEhVLlGfnizx6HZ9dbjJ5js-D-Z-pO0T4_RIQ_n1zr0tBt6RHgqViid6MB7xVe72-NIGQOY4ybYK_R7HZ1f6GEtuLCgoVvGAb1cen-uxllLxccmo46yEAvTVYeTK5YYOLBPSs0Vn0C9Avlc4lP3kSknCb_nCrLX-QJRgl-OV4yE2npM"/>
                        Tiếp tục với Google
                    </button>
<div class="relative flex items-center">
<div class="flex-grow border-t border-outline-variant"></div>
<span class="flex-shrink mx-md font-label-md text-label-md text-on-surface-variant/50">Hoặc đăng nhập bằng Email</span>
<div class="flex-grow border-t border-outline-variant"></div>
</div>
<!-- Login Form -->
<form class="space-y-lg" id="loginForm">
<div class="space-y-xs">
<label class="font-label-md text-label-md text-on-surface-variant" for="email">Email công việc</label>
<input class="login-input w-full px-md py-md rounded-lg border bg-white transition-all font-body-md text-body-md" id="email" name="email" placeholder="example@tourism.com" required="" type="email"/>
</div>
<div class="space-y-xs">
<label class="font-label-md text-label-md text-on-surface-variant" for="password">Mật khẩu</label>
<div class="relative">
<input class="w-full px-md py-md rounded-lg border border-outline-variant bg-white focus:outline-none focus:ring-4 focus:ring-primary-container/10 focus:border-primary transition-all font-body-md text-body-md" id="password" name="password" placeholder="••••••••" required="" type="password"/>
<button class="login-password-toggle absolute right-md top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors" data-action="toggle-password" type="button">
<span class="login-password-icon material-symbols-outlined" data-icon="visibility" id="passwordIcon">visibility</span>
</button>
</div>
</div>
<div class="login-form-row flex items-center justify-between">
<label class="flex items-center gap-sm cursor-pointer group">
<input class="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary transition-all" type="checkbox"/>
<span class="font-label-md text-label-md text-on-surface-variant group-hover:text-on-surface">Ghi nhớ tôi</span>
</label>
<a class="font-label-md text-label-md text-primary hover:underline transition-all" href="/forgot-password">Quên mật khẩu?</a>
</div>
<button class="login-primary-button w-full text-on-primary py-md px-lg rounded-lg font-headline-sm text-headline-sm active:scale-95 transition-all" type="submit" data-route="/dashboard">
                            Đăng nhập
                        </button>
</form>
</div>
<div class="text-center">
<p class="font-body-sm text-body-sm text-on-surface-variant">
                        Chưa có tài khoản? 
                        <a class="text-primary font-bold hover:underline" href="/register">Đăng ký</a>
</p>
</div>
</div>
<div class="login-corner-footer hidden md:flex">
<span>Â© 2024 ReviewAI</span>
<a href="#">Privacy</a>
<a href="#">Terms</a>
<a href="#">Support</a>
</div>
</section>
</main>
<!-- Footer Partial - Only visible on web but keeping consistent with JSON requirements -->
<footer class="hidden">
<div class="flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto px-lg">
<p class="font-body-sm text-body-sm text-on-surface-variant">© 2024 ReviewAI Tourism Intelligence. All rights reserved.</p>
<div class="flex gap-lg">
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">Privacy Policy</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">Terms of Service</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">Contact Support</a>
</div>
</div>
</footer>`;
