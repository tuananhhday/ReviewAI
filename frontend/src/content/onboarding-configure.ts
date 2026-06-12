export const layout = "onboarding";
export const title = "Onboarding - Cấu hình";
export const html = `<!-- Background Decorative Elements -->
<div class="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
<div class="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary-container/5 rounded-full blur-3xl"></div>
<div class="absolute bottom-[-10%] left-[-10%] w-[30%] h-[30%] bg-tertiary-container/5 rounded-full blur-3xl"></div>
</div>
<!-- Onboarding Container -->
<header class="onboarding-step-header w-full px-lg">
<div class="max-w-4xl mx-auto">
<div class="flex flex-col items-center gap-md">
<div class="flex items-center gap-sm">
<span class="font-label-md text-label-md text-primary font-bold uppercase tracking-wider">Bước 2/3</span>
<div class="w-1.5 h-1.5 rounded-full bg-outline-variant"></div>
<span class="font-label-md text-label-md text-on-surface-variant">Cấu hình hệ thống</span>
</div>
<div class="w-full h-2 bg-surface-container-high rounded-full overflow-hidden max-w-md">
<div class="active-step-bar h-full bg-primary-container w-2/3"></div>
</div>
</div>
</div>
</header>
<main class="w-full max-w-2xl">
<!-- Main Configuration Card -->
<div class="glass-panel bg-surface-container-lowest rounded-xl shadow-sm p-lg md:p-xl space-y-xl">
<!-- Header -->
<div class="onboarding-card-heading text-center space-y-xs">
<h1 class="font-headline-lg text-headline-lg text-on-surface">Cấu hình phân tích AI</h1>
<p class="font-body-md text-body-md text-on-surface-variant">Thiết lập các thông số cơ bản để hệ thống ReviewAI bắt đầu xử lý dữ liệu của bạn một cách chính xác nhất.</p>
</div>
<!-- Form Sections -->
<form class="space-y-2xl" id="config-form">
<!-- Section 1: Language -->
<section class="space-y-md">
<div class="flex items-center gap-sm">
<span class="material-symbols-outlined text-primary" data-icon="translate">translate</span>
<h2 class="font-headline-sm text-headline-sm">Chọn ngôn ngữ phân tích</h2>
</div>
<div class="grid grid-cols-2 md:grid-cols-3 gap-md">
<label class="flex items-center p-md border border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container-low transition-colors group">
<input checked="" class="custom-checkbox w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary-container" type="checkbox"/>
<span class="ml-sm font-body-md text-body-md text-on-surface group-hover:text-primary transition-colors">Tiếng Việt</span>
</label>
<label class="flex items-center p-md border border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container-low transition-colors group">
<input checked="" class="custom-checkbox w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary-container" type="checkbox"/>
<span class="ml-sm font-body-md text-body-md text-on-surface group-hover:text-primary transition-colors">English</span>
</label>
<label class="flex items-center p-md border border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container-low transition-colors group">
<input class="custom-checkbox w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary-container" type="checkbox"/>
<span class="ml-sm font-body-md text-body-md text-on-surface group-hover:text-primary transition-colors">中文</span>
</label>
<label class="flex items-center p-md border border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container-low transition-colors group">
<input class="custom-checkbox w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary-container" type="checkbox"/>
<span class="ml-sm font-body-md text-body-md text-on-surface group-hover:text-primary transition-colors">한국어</span>
</label>
<label class="flex items-center p-md border border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container-low transition-colors group">
<input class="custom-checkbox w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary-container" type="checkbox"/>
<span class="ml-sm font-body-md text-body-md text-on-surface group-hover:text-primary transition-colors">日本語</span>
</label>
</div>
</section>
<!-- Section 2: Timezone -->
<section class="space-y-md">
<div class="flex items-center gap-sm">
<span class="material-symbols-outlined text-primary" data-icon="schedule">schedule</span>
<h2 class="font-headline-sm text-headline-sm">Múi giờ</h2>
</div>
<div class="relative">
<select class="w-full h-12 px-md appearance-none bg-surface-container-lowest border border-outline-variant rounded-lg font-body-md text-body-md focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 transition-all outline-none">
<option selected="" value="GMT+7">(GMT+07:00) Bangkok, Hanoi, Jakarta</option>
<option value="GMT+8">(GMT+08:00) Singapore, Kuala Lumpur</option>
<option value="GMT+9">(GMT+09:00) Tokyo, Seoul</option>
<option value="GMT+0">(GMT+00:00) London, Lisbon</option>
</select>
<div class="absolute right-md top-1/2 -translate-y-1/2 pointer-events-none">
<span class="material-symbols-outlined text-on-surface-variant" data-icon="expand_more">expand_more</span>
</div>
</div>
</section>
<!-- Section 3: Sync Frequency -->
<section class="space-y-md">
<div class="flex items-center gap-sm">
<span class="material-symbols-outlined text-primary" data-icon="sync">sync</span>
<h2 class="font-headline-sm text-headline-sm">Tần suất đồng bộ dữ liệu</h2>
</div>
<div class="space-y-sm">
<label class="flex items-center p-md border border-outline-variant rounded-lg cursor-pointer transition-all hover:bg-surface-container-low group [&amp;:has(input:checked)]:border-primary-container [&amp;:has(input:checked)]:bg-primary-container/5">
<input checked="" class="w-5 h-5 text-primary focus:ring-primary-container" name="sync" type="radio"/>
<div class="ml-md">
<p class="font-label-md text-label-md text-on-surface font-bold">Thời gian thực</p>
<p class="font-body-sm text-body-sm text-on-surface-variant">Dữ liệu được cập nhật ngay khi có đánh giá mới.</p>
</div>
</label>
<label class="flex items-center p-md border border-outline-variant rounded-lg cursor-pointer transition-all hover:bg-surface-container-low group [&amp;:has(input:checked)]:border-primary-container [&amp;:has(input:checked)]:bg-primary-container/5">
<input class="w-5 h-5 text-primary focus:ring-primary-container" name="sync" type="radio"/>
<div class="ml-md">
<p class="font-label-md text-label-md text-on-surface font-bold">Mỗi giờ</p>
<p class="font-body-sm text-body-sm text-on-surface-variant">Tổng hợp và phân tích dữ liệu sau mỗi 60 phút.</p>
</div>
</label>
<label class="flex items-center p-md border border-outline-variant rounded-lg cursor-pointer transition-all hover:bg-surface-container-low group [&amp;:has(input:checked)]:border-primary-container [&amp;:has(input:checked)]:bg-primary-container/5">
<input class="w-5 h-5 text-primary focus:ring-primary-container" name="sync" type="radio"/>
<div class="ml-md">
<p class="font-label-md text-label-md text-on-surface font-bold">Mỗi ngày</p>
<p class="font-body-sm text-body-sm text-on-surface-variant">Báo cáo tóm tắt được gửi vào 8:00 sáng hàng ngày.</p>
</div>
</label>
</div>
</section>
<!-- Action Buttons -->
<div class="flex flex-col sm:flex-row justify-between items-center gap-md pt-lg border-t border-outline-variant">
<button class="onboarding-secondary-button flex items-center justify-center gap-sm font-label-md text-label-md transition-all" type="button" data-route="/onboarding/connect">
                        <span class="material-symbols-outlined">arrow_back</span>
                        Quay lại
                    </button>
<button class="onboarding-primary-button flex items-center justify-center gap-sm font-label-md text-label-md transition-all" type="submit" data-route="/onboarding/complete">
                        Tiếp tục
                        <span class="material-symbols-outlined" data-icon="arrow_forward">arrow_forward</span>
</button>
</div>
</form>
</div>
<!-- Support Info -->
<div class="mt-lg text-center">
<p class="font-body-sm text-body-sm text-on-surface-variant">
                Cần hỗ trợ thiết lập? <a class="text-primary font-bold hover:underline" href="/">Liên hệ chuyên gia ReviewAI</a>
</p>
</div>
</main>
<!-- Visual Polish: Decorative side card (Only visible on large screens) -->
<div class="hidden xl:block fixed right-xl top-1/2 -translate-y-1/2 w-[340px] glass-panel rounded-xl p-lg space-y-md">
<div class="w-12 h-12 rounded-full bg-primary-container/10 flex items-center justify-center">
<span class="material-symbols-outlined text-primary" data-icon="lightbulb">lightbulb</span>
</div>
<h3 class="font-headline-sm text-headline-sm">Mẹo cấu hình</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
            Việc chọn <b>"Thời gian thực"</b> giúp doanh nghiệp phản hồi các đánh giá tiêu cực nhanh chóng, cải thiện chỉ số hài lòng khách hàng (CSAT) lên đến 40%.
        </p>
<div class="pt-sm border-t border-outline-variant">
<img alt="Data Analytics Visualization" class="w-full h-32 object-cover rounded-lg" data-alt="A clean, professional data visualization dashboard shown on a sleek tablet screen. The interface displays emerald green upward trending line charts and soft navy bar graphs representing tourism growth metrics. The lighting is bright and high-key, creating a modern SaaS environment aesthetic. The style is minimalist corporate with a focus on emerald and navy blue brand colors." src="https://lh3.googleusercontent.com/aida-public/AB6AXuCBbyDdrqf-wN6WhY3XQW4BCkLQx_ym-zvzfJQ8wTwrYYzc7oJ1mXUIUlSbBmEhL4KjaW8fF9NbAvuxMTCHgrWAb_HqitmEz6Ur_JdQSL0tNkJLa60-srS7p8rID_gnqIaQhkANjalahVwQ21FS-oVbgepTkwWYjPJw9CGw2Vs2qXRGjtvwSTN-QUR0pzyLq4LWeP5J3XixlfisugrKjnfFQw7UXVASvP2I67cHiK-ZjNYJ2pw29WCrU3B8BX6VfaM12MsZCF51wEY"/>
</div>
</div>`;
