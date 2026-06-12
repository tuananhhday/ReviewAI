export const layout = 'app';
export const title = 'Phản hồi review bằng AI';
export const html = `<div class="p-lg max-w-6xl mx-auto w-full space-y-lg">
<nav class="flex items-center gap-xs text-on-surface-variant font-label-md mb-md">
<a href="/reviews" class="hover:text-primary transition-colors">Đánh giá</a>
<span class="material-symbols-outlined text-[16px]">chevron_right</span>
<span class="text-primary font-bold">Phản hồi AI</span>
</nav>

<div class="grid grid-cols-1 lg:grid-cols-2 gap-lg">
<section class="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm">
<h3 class="font-headline-sm text-on-surface mb-lg flex items-center gap-sm">
<span class="material-symbols-outlined text-primary" data-icon="rate_review">rate_review</span>
Review gốc
</h3>
<div class="flex items-center gap-md mb-md">
<div class="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center">
<span class="material-symbols-outlined text-secondary" data-icon="book_online">book_online</span>
</div>
<div>
<p class="font-bold text-on-surface">James Wilson</p>
<p class="text-label-md text-on-surface-variant">Booking.com · 1 sao · 2 giờ trước</p>
</div>
</div>
<div class="flex gap-xs mb-md">
<span class="px-sm py-xs bg-error-container/30 text-error text-[12px] rounded-lg font-bold">Tiêu cực</span>
<span class="px-sm py-xs bg-surface-container-low border border-outline-variant text-[12px] rounded-lg">Tiếng Anh</span>
</div>
<p class="font-body-md text-on-surface leading-relaxed border-l-4 border-error pl-md">
"The room was not clean when we arrived. Staff took over an hour to respond to our complaint. Very disappointed with the service this time."
</p>
<div class="mt-lg pt-lg border-t border-outline-variant">
<p class="font-label-md text-on-surface-variant mb-sm">Khía cạnh AI phát hiện:</p>
<div class="flex flex-wrap gap-xs">
<span class="px-sm py-xs bg-surface-container-low border border-outline-variant rounded-lg text-[12px]">Vệ sinh phòng</span>
<span class="px-sm py-xs bg-surface-container-low border border-outline-variant rounded-lg text-[12px]">Thái độ nhân viên</span>
<span class="px-sm py-xs bg-surface-container-low border border-outline-variant rounded-lg text-[12px]">Thời gian phản hồi</span>
</div>
</div>
</section>

<section class="bg-surface-container-lowest border border-primary/30 rounded-xl p-lg shadow-sm">
<div class="flex items-center justify-between mb-lg">
<h3 class="font-headline-sm text-on-surface flex items-center gap-sm">
<span class="material-symbols-outlined text-primary-container" data-icon="auto_awesome">auto_awesome</span>
Gợi ý phản hồi AI
</h3>
<span class="px-sm py-[2px] bg-primary-container/10 text-primary-container text-[11px] font-bold rounded uppercase">US-011</span>
</div>

<div class="space-y-md mb-lg">
<label class="block font-label-md text-on-surface-variant">Giọng điệu</label>
<select class="w-full p-sm bg-white border border-outline-variant rounded-lg font-body-md focus:ring-2 focus:ring-primary-container outline-none">
<option selected="">Chuyên nghiệp &amp; đồng cảm</option>
<option>Thân thiện &amp; ấm áp</option>
<option>Trang trọng &amp; chính thức</option>
</select>
<label class="block font-label-md text-on-surface-variant">Ngôn ngữ phản hồi</label>
<select class="w-full p-sm bg-white border border-outline-variant rounded-lg font-body-md focus:ring-2 focus:ring-primary-container outline-none">
<option selected="">Tiếng Anh (theo review gốc)</option>
<option>Tiếng Việt</option>
<option>Tự động dịch</option>
</select>
</div>

<div class="bg-surface-container-low border border-outline-variant rounded-xl p-md mb-lg">
<p class="font-body-md text-on-surface leading-relaxed">
Dear James, thank you for sharing your feedback. We sincerely apologize for the cleanliness issue and the delayed response from our team. This does not reflect our standards. We have addressed this with our housekeeping and front desk teams. We would welcome the opportunity to make this right — please contact us directly so we can assist you personally.
</p>
</div>

<div class="flex flex-wrap gap-sm mb-lg">
<button class="px-md py-sm border border-outline-variant rounded-lg font-label-md hover:bg-surface-container-low">Tạo lại</button>
<button class="px-md py-sm border border-outline-variant rounded-lg font-label-md hover:bg-surface-container-low">Ngắn gọn hơn</button>
<button class="px-md py-sm border border-outline-variant rounded-lg font-label-md hover:bg-surface-container-low">Chi tiết hơn</button>
</div>

<div class="flex flex-col sm:flex-row gap-sm pt-lg border-t border-outline-variant">
<button class="flex-1 px-lg py-sm bg-primary-container text-white rounded-lg font-label-md font-bold hover:opacity-90 flex items-center justify-center gap-sm">
<span class="material-symbols-outlined text-[18px]" data-icon="send">send</span>
Gửi phản hồi lên Booking.com
</button>
<button class="px-lg py-sm border border-outline-variant rounded-lg font-label-md" data-route="/reviews">Lưu nháp &amp; quay lại</button>
</div>
<p class="text-[12px] text-on-surface-variant mt-md flex items-center gap-xs">
<span class="material-symbols-outlined text-[14px]" data-icon="info">info</span>
Phản hồi sẽ được đăng qua API tích hợp (mock UI — chưa kết nối backend).
</p>
</section>
</div>
</div>`;
