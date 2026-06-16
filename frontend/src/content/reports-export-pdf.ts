import { brandLogoHtml } from '@/lib/brand';

export const layout = 'app';
export const title = 'Xuất báo cáo PDF';
export const html = `<div class="p-lg max-w-6xl mx-auto w-full space-y-lg">
<nav class="flex items-center gap-xs text-on-surface-variant font-label-md">
<a href="/priorities" class="hover:text-primary transition-colors">Ưu tiên hành động</a>
<span class="material-symbols-outlined text-[16px]">chevron_right</span>
<span class="text-primary font-bold">Xuất PDF</span>
</nav>

<header class="flex flex-col md:flex-row md:items-end justify-between gap-md">
<div>
<h2 class="font-headline-lg text-on-surface">Xuất báo cáo PDF</h2>
<p class="font-body-md text-on-surface-variant mt-xs">Xem trước và tải báo cáo ưu tiên hành động — US-013</p>
</div>
<button class="flex items-center gap-sm bg-primary-container text-white px-lg py-sm rounded-lg font-label-md hover:opacity-90 shadow-sm" data-action="download-pdf">
<span class="material-symbols-outlined text-[20px]" data-icon="download">download</span>
Tải PDF
</button>
</header>

<div class="grid grid-cols-1 lg:grid-cols-3 gap-lg">
<aside class="lg:col-span-1 space-y-lg">
<section class="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg">
<h3 class="font-headline-sm text-on-surface mb-md">Tùy chọn xuất</h3>
<div class="space-y-md">
<div>
<label class="block font-label-md text-on-surface-variant mb-xs">Loại báo cáo</label>
<select class="w-full p-sm border border-outline-variant rounded-lg font-body-md bg-white">
<option selected="">Ưu tiên hành động</option>
<option>Tổng quan bảng điều khiển</option>
<option>Phân tích AI</option>
<option>So sánh đối thủ</option>
</select>
</div>
<div>
<label class="block font-label-md text-on-surface-variant mb-xs">Khoảng thời gian</label>
<select class="w-full p-sm border border-outline-variant rounded-lg font-body-md bg-white">
<option>7 ngày qua</option>
<option selected="">30 ngày qua</option>
<option>90 ngày qua</option>
</select>
</div>
<div>
<label class="block font-label-md text-on-surface-variant mb-xs">Ngôn ngữ báo cáo</label>
<select class="w-full p-sm border border-outline-variant rounded-lg font-body-md bg-white">
<option selected="">Tiếng Việt</option>
<option>Tiếng Anh</option>
</select>
</div>
<label class="flex items-center gap-sm cursor-pointer">
<input type="checkbox" checked class="rounded border-outline-variant text-primary-container"/>
<span class="font-label-md text-on-surface">Bao gồm biểu đồ</span>
</label>
<label class="flex items-center gap-sm cursor-pointer">
<input type="checkbox" checked class="rounded border-outline-variant text-primary-container"/>
<span class="font-label-md text-on-surface">Bao gồm khuyến nghị AI</span>
</label>
</div>
<button class="w-full mt-lg px-md py-sm border border-primary text-primary rounded-lg font-label-md hover:bg-primary/5" data-action="download-pdf">
Cập nhật &amp; tải xuống
</button>
</section>
<section class="bg-primary/5 border border-primary/20 rounded-xl p-md">
<p class="font-label-md text-on-surface flex items-center gap-sm">
<span class="material-symbols-outlined text-primary text-[18px]" data-icon="description">description</span>
reviewai-priorities-2024-05.pdf
</p>
<p class="text-[12px] text-on-surface-variant mt-xs">~2.4 MB · 12 trang · Tạo lúc 14:32 hôm nay</p>
</section>
</aside>

<main class="lg:col-span-2">
<div class="bg-white border border-outline-variant rounded-xl shadow-lg overflow-hidden">
<div class="bg-surface-container-high px-lg py-md border-b border-outline-variant flex items-center justify-between">
<span class="font-label-md text-on-surface-variant">Xem trước</span>
<span class="text-[12px] text-on-surface-variant">Trang 1 / 12</span>
</div>
<div class="p-xl min-h-[520px] bg-white text-on-surface">
<div class="border-b-2 border-primary pb-md mb-xl flex justify-between items-start">
<div>
${brandLogoHtml('full-light', 'header', { label: 'ReviewAI' })}
<p class="text-sm text-gray-600 mt-xs">Báo cáo ưu tiên hành động</p>
</div>
<div class="text-right text-sm text-gray-600">
<p>Khu nghỉ dưỡng cao cấp Đà Nẵng</p>
<p>Tháng 5, 2024</p>
</div>
</div>
<h2 class="text-lg font-bold mb-md">Tóm tắt điều hành</h2>
<p class="text-sm text-gray-700 leading-relaxed mb-lg">
Hệ thống AI đã phân tích 2,139 đánh giá đa nền tảng và xác định 24 hành động ưu tiên. 3 vấn đề khẩn cấp cần xử lý trong 48 giờ.
</p>
<div class="grid grid-cols-3 gap-md mb-xl">
<div class="bg-gray-50 p-md rounded-lg text-center">
<p class="text-2xl font-bold text-red-600">3</p>
<p class="text-xs text-gray-600">Khẩn cấp</p>
</div>
<div class="bg-gray-50 p-md rounded-lg text-center">
<p class="text-2xl font-bold text-amber-600">8</p>
<p class="text-xs text-gray-600">Cao</p>
</div>
<div class="bg-gray-50 p-md rounded-lg text-center">
<p class="text-2xl font-bold text-green-600">13</p>
<p class="text-xs text-gray-600">Trung bình</p>
</div>
</div>
<h3 class="text-base font-bold mb-sm">Top 3 hành động ưu tiên</h3>
<ol class="text-sm text-gray-700 space-y-sm list-decimal list-inside">
<li>Cải thiện quy trình vệ sinh phòng — 8 mention/tuần</li>
<li>Đào tạo front desk phản hồi trong 15 phút</li>
<li>Nâng cấp hạ tầng WiFi khu vực hồ bơi</li>
</ol>
<div class="mt-xl pt-md border-t border-gray-200 text-[10px] text-gray-400 text-center">
ReviewAI Trí tuệ du lịch · Báo cáo tự động · Không chia sẻ ra bên ngoài
</div>
</div>
</div>
</main>
</div>
</div>`;
