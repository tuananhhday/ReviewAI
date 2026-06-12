export const layout = 'app';
export const title = 'Trung tâm cảnh báo';
export const html = `<div class="p-lg space-y-lg max-w-7xl mx-auto w-full">
<header class="flex flex-col md:flex-row md:items-end justify-between gap-md mb-lg">
<div>
<h2 class="font-headline-lg text-headline-lg text-on-surface">Trung tâm cảnh báo</h2>
<p class="font-body-md text-on-surface-variant mt-xs max-w-2xl">Theo dõi và xử lý cảnh báo thời gian thực từ đánh giá tiêu cực, sự cố dịch vụ và thay đổi đối thủ.</p>
</div>
<div class="flex gap-sm">
<button class="px-md py-sm border border-outline-variant rounded-lg font-label-md hover:bg-surface-container-low transition-colors" data-route="/settings">Cài đặt thông báo</button>
<button class="px-md py-sm bg-primary-container text-white rounded-lg font-label-md hover:opacity-90 transition-opacity">Đánh dấu tất cả đã đọc</button>
</div>
</header>

<section class="grid grid-cols-1 md:grid-cols-4 gap-lg">
<div class="bg-surface-container-lowest p-lg rounded-xl border border-outline-variant shadow-sm">
<p class="font-label-md text-on-surface-variant">Chưa xử lý</p>
<h3 class="font-headline-md text-error mt-xs">7</h3>
</div>
<div class="bg-surface-container-lowest p-lg rounded-xl border border-outline-variant shadow-sm">
<p class="font-label-md text-on-surface-variant">Đánh giá tiêu cực</p>
<h3 class="font-headline-md text-on-surface mt-xs">12</h3>
</div>
<div class="bg-surface-container-lowest p-lg rounded-xl border border-outline-variant shadow-sm">
<p class="font-label-md text-on-surface-variant">Sự cố lặp lại</p>
<h3 class="font-headline-md text-on-surface mt-xs">3</h3>
</div>
<div class="bg-surface-container-lowest p-lg rounded-xl border border-outline-variant shadow-sm">
<p class="font-label-md text-on-surface-variant">Đối thủ</p>
<h3 class="font-headline-md text-on-surface mt-xs">2</h3>
</div>
</section>

<div class="flex flex-wrap gap-sm items-center bg-surface-container-lowest p-md rounded-xl border border-outline-variant">
<span class="font-label-md text-on-surface-variant">Lọc:</span>
<select class="bg-surface-container-low border border-outline-variant rounded-lg px-sm py-xs text-label-md font-label-md">
<option>Tất cả mức độ</option>
<option>Khẩn cấp</option>
<option>Cao</option>
<option>Trung bình</option>
</select>
<select class="bg-surface-container-low border border-outline-variant rounded-lg px-sm py-xs text-label-md font-label-md">
<option>Tất cả loại</option>
<option>Đánh giá tiêu cực</option>
<option>Vấn đề lặp lại</option>
<option>Đối thủ</option>
<option>Đồng bộ dữ liệu</option>
</select>
<select class="bg-surface-container-low border border-outline-variant rounded-lg px-sm py-xs text-label-md font-label-md">
<option>Trạng thái: Tất cả</option>
<option>Chưa đọc</option>
<option>Đang xử lý</option>
<option>Đã xử lý</option>
</select>
</div>

<div class="space-y-md">
<div class="bg-error-container/10 border border-error/30 rounded-xl p-lg shadow-sm">
<div class="flex flex-col lg:flex-row lg:items-start justify-between gap-md">
<div class="flex gap-md">
<div class="w-10 h-10 rounded-full bg-error flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-white text-[20px]" data-icon="priority_high">priority_high</span>
</div>
<div>
<div class="flex flex-wrap items-center gap-sm mb-xs">
<span class="px-sm py-[2px] bg-error text-white text-[11px] font-bold rounded uppercase">Khẩn cấp</span>
<span class="text-label-md text-on-surface-variant">2 phút trước</span>
</div>
<h4 class="font-headline-sm text-on-surface mb-xs">Đánh giá 1 sao — James Wilson (Booking.com)</h4>
<p class="font-body-sm text-on-surface-variant">"Phòng không sạch, nhân viên phản hồi chậm. Rất thất vọng với dịch vụ lần này."</p>
<div class="flex flex-wrap gap-xs mt-sm">
<span class="px-sm py-xs bg-surface-container-low border border-outline-variant rounded-lg text-[12px]">Vệ sinh phòng</span>
<span class="px-sm py-xs bg-surface-container-low border border-outline-variant rounded-lg text-[12px]">Thái độ nhân viên</span>
</div>
</div>
</div>
<div class="flex flex-wrap gap-sm shrink-0">
<button class="px-md py-sm bg-primary-container text-white rounded-lg font-label-md" data-route="/reviews/reply">Phản hồi ngay</button>
<button class="px-md py-sm border border-outline-variant rounded-lg font-label-md" data-route="/reviews">Xem review</button>
</div>
</div>
</div>

<div class="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm">
<div class="flex flex-col lg:flex-row lg:items-start justify-between gap-md">
<div class="flex gap-md">
<div class="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-on-secondary-container text-[20px]" data-icon="report_problem">report_problem</span>
</div>
<div>
<div class="flex flex-wrap items-center gap-sm mb-xs">
<span class="px-sm py-[2px] bg-secondary-container text-on-secondary-container text-[11px] font-bold rounded uppercase">Cao</span>
<span class="text-label-md text-on-surface-variant">45 phút trước</span>
</div>
<h4 class="font-headline-sm text-on-surface mb-xs">Vấn đề lặp lại: WiFi chậm</h4>
<p class="font-body-sm text-on-surface-variant">Xuất hiện 8 lần trong 7 ngày qua — tăng 40% so với tuần trước.</p>
</div>
</div>
<div class="flex flex-wrap gap-sm shrink-0">
<button class="px-md py-sm border border-outline-variant rounded-lg font-label-md" data-route="/recurring-issues">Chi tiết</button>
<button class="px-md py-sm border border-outline-variant rounded-lg font-label-md" data-route="/priorities">Tạo hành động</button>
</div>
</div>
</div>

<div class="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm opacity-80">
<div class="flex flex-col lg:flex-row lg:items-start justify-between gap-md">
<div class="flex gap-md">
<div class="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-on-surface-variant text-[20px]" data-icon="compare_arrows">compare_arrows</span>
</div>
<div>
<div class="flex flex-wrap items-center gap-sm mb-xs">
<span class="px-sm py-[2px] bg-surface-container-high text-on-surface-variant text-[11px] font-bold rounded uppercase">Trung bình</span>
<span class="text-label-md text-on-surface-variant">3 giờ trước</span>
<span class="px-sm py-[2px] bg-primary/10 text-primary text-[11px] font-bold rounded">Đã đọc</span>
</div>
<h4 class="font-headline-sm text-on-surface mb-xs">Đối thủ tăng điểm đánh giá</h4>
<p class="font-body-sm text-on-surface-variant">Sunrise Beach Resort tăng từ 4.2 lên 4.5 sao trong 30 ngày qua.</p>
</div>
</div>
<button class="px-md py-sm border border-outline-variant rounded-lg font-label-md shrink-0" data-route="/competitor">So sánh</button>
</div>
</div>

<div class="bg-surface-container-lowest border border-error/20 rounded-xl p-lg shadow-sm">
<div class="flex flex-col lg:flex-row lg:items-start justify-between gap-md">
<div class="flex gap-md">
<div class="w-10 h-10 rounded-full bg-error/20 flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-error text-[20px]" data-icon="sync_problem">sync_problem</span>
</div>
<div>
<div class="flex flex-wrap items-center gap-sm mb-xs">
<span class="px-sm py-[2px] bg-error/20 text-error text-[11px] font-bold rounded uppercase">Cao</span>
<span class="text-label-md text-on-surface-variant">Hôm qua, 09:15</span>
</div>
<h4 class="font-headline-sm text-on-surface mb-xs">Đồng bộ thất bại — Google Business</h4>
<p class="font-body-sm text-on-surface-variant">Token hết hạn. Không thu thập được review mới từ nguồn này.</p>
</div>
</div>
<button class="px-md py-sm bg-error text-white rounded-lg font-label-md shrink-0" data-route="/integrations">Kết nối lại</button>
</div>
</div>
</div>
</div>`;
