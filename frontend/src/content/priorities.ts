export const layout = "app";
export const title = "Ưu tiên hành động";
export const html = `<!-- Page Content -->
<div class="p-lg space-y-lg max-w-[1600px] mx-auto w-full">
<!-- Header Section -->
<section class="flex flex-col md:flex-row md:items-end justify-between gap-md">
<div>
<h2 class="font-headline-lg text-headline-lg text-on-surface">Ưu tiên hành động</h2>
<p class="font-body-md text-body-md text-on-surface-variant mt-xs max-w-2xl">
                        Chuyển hóa dữ liệu thành hành động cụ thể để nâng cao chất lượng dịch vụ và tối ưu hóa trải nghiệm khách hàng dựa trên phân tích AI.
                    </p>
</div>
<button class="flex items-center gap-sm bg-primary hover:bg-primary/90 text-on-primary px-lg py-sm rounded-lg font-label-md transition-all shadow-sm" data-route="/reports/export-pdf">
<span class="material-symbols-outlined text-[20px]" data-icon="picture_as_pdf">picture_as_pdf</span>
                    Xuất báo cáo PDF
                </button>
</section>
<!-- Summary Stats -->
<section class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-lg">
<div class="bg-surface-container-lowest p-lg rounded-xl border border-outline-variant shadow-sm flex items-center gap-lg">
<div class="w-12 h-12 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container">
<span class="material-symbols-outlined" data-icon="task">task</span>
</div>
<div>
<p class="font-label-md text-label-md text-on-surface-variant">Tổng số hành động</p>
<h3 class="font-headline-md text-headline-md text-on-surface">24</h3>
</div>
</div>
<div class="bg-surface-container-lowest p-lg rounded-xl border border-outline-variant shadow-sm flex items-center gap-lg">
<div class="w-12 h-12 rounded-full bg-error-container flex items-center justify-center text-error">
<span class="material-symbols-outlined" data-icon="bolt">bolt</span>
</div>
<div>
<p class="font-label-md text-label-md text-on-surface-variant">Ảnh hưởng cao</p>
<h3 class="font-headline-md text-headline-md text-on-surface">08</h3>
</div>
</div>
<div class="bg-surface-container-lowest p-lg rounded-xl border border-outline-variant shadow-sm flex items-center gap-lg">
<div class="w-12 h-12 rounded-full bg-tertiary-container/20 flex items-center justify-center text-tertiary">
<span class="material-symbols-outlined" data-icon="autorenew">autorenew</span>
</div>
<div>
<p class="font-label-md text-label-md text-on-surface-variant">Đang thực hiện</p>
<h3 class="font-headline-md text-headline-md text-on-surface">12</h3>
</div>
</div>
<div class="bg-surface-container-lowest p-lg rounded-xl border border-outline-variant shadow-sm flex items-center gap-lg">
<div class="w-12 h-12 rounded-full bg-primary-container/20 flex items-center justify-center text-primary">
<span class="material-symbols-outlined" data-icon="check_circle">check_circle</span>
</div>
<div>
<p class="font-label-md text-label-md text-on-surface-variant">Đã hoàn thành</p>
<h3 class="font-headline-md text-headline-md text-on-surface">04</h3>
</div>
</div>
</section>
<!-- Main Layout: Action Board & AI Sidebar -->
<div class="grid grid-cols-1 lg:grid-cols-12 gap-lg">
<!-- Action Board (Table Container) -->
<section class="lg:col-span-8 space-y-md">
<div class="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
<div class="p-lg border-b border-outline-variant flex justify-between items-center">
<h3 class="font-headline-sm text-headline-sm text-on-surface">Danh sách hành động</h3>
<div class="flex items-center gap-sm">
<span class="font-label-md text-label-md text-on-surface-variant">Lọc theo:</span>
<select class="bg-surface-container-low border-none rounded-lg text-label-md focus:ring-primary py-1 px-3">
<option>Tất cả mức độ</option>
<option>Cao</option>
<option>Trung bình</option>
<option>Thấp</option>
</select>
</div>
</div>
<div class="overflow-x-auto">
<table class="w-full text-left border-collapse">
<thead class="bg-background">
<tr>
<th class="px-lg py-md font-label-md text-label-md text-on-surface-variant">Mức độ</th>
<th class="px-lg py-md font-label-md text-label-md text-on-surface-variant">Hành động</th>
<th class="px-lg py-md font-label-md text-label-md text-on-surface-variant">Nguồn / Đội ngũ</th>
<th class="px-lg py-md font-label-md text-label-md text-on-surface-variant">Tác động dự kiến</th>
<th class="px-lg py-md font-label-md text-label-md text-on-surface-variant">Trạng thái</th>
</tr>
</thead>
<tbody class="divide-y divide-outline-variant">
<!-- Row 1 -->
<tr class="hover:bg-surface-container-low transition-colors group">
<td class="px-lg py-lg">
<span class="px-3 py-1 bg-error-container text-error text-[12px] font-bold rounded-full uppercase">Cao</span>
</td>
<td class="px-lg py-lg">
<p class="font-label-md text-on-surface font-semibold">Khắc phục tiếng ồn khu vực hồ bơi</p>
<p class="text-[12px] text-on-surface-variant mt-xs">Lắp đặt vách ngăn tiêu âm và điều chỉnh giờ vận hành thiết bị.</p>
</td>
<td class="px-lg py-lg">
<div class="flex flex-col">
<span class="text-xs font-medium text-tertiary">#RecurringIssues</span>
<span class="text-sm text-on-secondary-fixed-variant">Maintenance</span>
</div>
</td>
<td class="px-lg py-lg">
<div class="flex items-center gap-xs text-primary font-bold">
<span class="material-symbols-outlined text-[16px]" data-icon="trending_up">trending_up</span>
                                                +0.4 Rating
                                            </div>
</td>
<td class="px-lg py-lg">
<div class="flex items-center gap-sm">
<button class="w-8 h-8 rounded-full bg-tertiary/10 text-tertiary flex items-center justify-center hover:bg-tertiary hover:text-on-primary transition-all">
<span class="material-symbols-outlined text-[18px]" data-icon="play_arrow">play_arrow</span>
</button>
<span class="text-xs font-medium text-tertiary">Đang chạy</span>
</div>
</td>
</tr>
<!-- Row 2 -->
<tr class="hover:bg-surface-container-low transition-colors group">
<td class="px-lg py-lg">
<span class="px-3 py-1 bg-orange-100 text-orange-700 text-[12px] font-bold rounded-full uppercase">Trung bình</span>
</td>
<td class="px-lg py-lg">
<p class="font-label-md text-on-surface font-semibold">Đa dạng hóa thực đơn sáng cho khách chay</p>
<p class="text-[12px] text-on-surface-variant mt-xs">Thêm 5 món thực dưỡng mới vào buffet sáng hàng ngày.</p>
</td>
<td class="px-lg py-lg">
<div class="flex flex-col">
<span class="text-xs font-medium text-primary">#Trends</span>
<span class="text-sm text-on-secondary-fixed-variant">F&amp;B Dept</span>
</div>
</td>
<td class="px-lg py-lg">
<div class="flex items-center gap-xs text-primary font-bold">
<span class="material-symbols-outlined text-[16px]" data-icon="keyboard_double_arrow_down">keyboard_double_arrow_down</span>
                                                -15% khiếu nại
                                            </div>
</td>
<td class="px-lg py-lg">
<div class="flex items-center gap-sm">
<button class="w-8 h-8 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center hover:bg-primary hover:text-on-primary transition-all">
<span class="material-symbols-outlined text-[18px]" data-icon="schedule">schedule</span>
</button>
<span class="text-xs font-medium text-on-surface-variant">Chưa bắt đầu</span>
</div>
</td>
</tr>
<!-- Row 3 -->
<tr class="hover:bg-surface-container-low transition-colors group">
<td class="px-lg py-lg">
<span class="px-3 py-1 bg-primary-container/20 text-primary text-[12px] font-bold rounded-full uppercase">Thấp</span>
</td>
<td class="px-lg py-lg">
<p class="font-label-md text-on-surface font-semibold">Cập nhật hệ thống WiFi tại Sảnh</p>
<p class="text-[12px] text-on-surface-variant mt-xs">Thay thế 2 điểm truy cập cũ bằng công nghệ WiFi 6.</p>
</td>
<td class="px-lg py-lg">
<div class="flex flex-col">
<span class="text-xs font-medium text-secondary">#Competitor</span>
<span class="text-sm text-on-secondary-fixed-variant">IT Team</span>
</div>
</td>
<td class="px-lg py-lg">
<div class="flex items-center gap-xs text-primary font-bold">
<span class="material-symbols-outlined text-[16px]" data-icon="thumb_up">thumb_up</span>
                                                +0.1 Rating
                                            </div>
</td>
<td class="px-lg py-lg">
<div class="flex items-center gap-sm">
<div class="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center">
<span class="material-symbols-outlined text-[18px]" data-icon="check">check</span>
</div>
<span class="text-xs font-medium text-primary">Hoàn thành</span>
</div>
</td>
</tr>
<!-- Row 4 -->
<tr class="hover:bg-surface-container-low transition-colors group">
<td class="px-lg py-lg">
<span class="px-3 py-1 bg-error-container text-error text-[12px] font-bold rounded-full uppercase">Cao</span>
</td>
<td class="px-lg py-lg">
<p class="font-label-md text-on-surface font-semibold">Đào tạo lại quy trình Check-in nhanh</p>
<p class="text-[12px] text-on-surface-variant mt-xs">Giảm thời gian chờ đợi trung bình từ 12 phút xuống 5 phút.</p>
</td>
<td class="px-lg py-lg">
<div class="flex flex-col">
<span class="text-xs font-medium text-tertiary">#RecurringIssues</span>
<span class="text-sm text-on-secondary-fixed-variant">Front Office</span>
</div>
</td>
<td class="px-lg py-lg">
<div class="flex items-center gap-xs text-primary font-bold">
<span class="material-symbols-outlined text-[16px]" data-icon="expand_less">expand_less</span>
                                                +0.5 Rating
                                            </div>
</td>
<td class="px-lg py-lg">
<div class="flex items-center gap-sm">
<button class="w-8 h-8 rounded-full bg-tertiary/10 text-tertiary flex items-center justify-center hover:bg-tertiary hover:text-on-primary transition-all">
<span class="material-symbols-outlined text-[18px]" data-icon="play_arrow">play_arrow</span>
</button>
<span class="text-xs font-medium text-tertiary">Đang chạy</span>
</div>
</td>
</tr>
</tbody>
</table>
</div>
<div class="p-md bg-surface-container-low flex justify-center">
<button class="text-label-md font-bold text-primary hover:underline flex items-center gap-xs">
                                Xem tất cả hành động (24)
                                <span class="material-symbols-outlined text-[18px]" data-icon="arrow_forward">arrow_forward</span>
</button>
</div>
</div>
</section>
<!-- AI Strategy Sidebar -->

</div>
<!-- Dashboard Visualization -->
<section class="grid grid-cols-1 md:grid-cols-2 gap-lg">
<div class="bg-surface-container-lowest p-lg rounded-xl border border-outline-variant shadow-sm h-64 flex flex-col">
<h4 class="font-label-md font-bold text-on-surface mb-lg">Xu hướng hoàn thành nhiệm vụ</h4>
<div class="flex-grow flex items-end justify-between gap-sm px-md pb-sm">
<div class="w-full bg-primary/20 rounded-t-sm h-1/3 hover:bg-primary transition-all relative group">
<span class="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">12</span>
</div>
<div class="w-full bg-primary/20 rounded-t-sm h-2/3 hover:bg-primary transition-all relative group">
<span class="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">24</span>
</div>
<div class="w-full bg-primary/20 rounded-t-sm h-1/2 hover:bg-primary transition-all relative group">
<span class="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">18</span>
</div>
<div class="w-full bg-primary h-4/5 rounded-t-sm relative group">
<span class="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold">32</span>
</div>
<div class="w-full bg-primary/20 rounded-t-sm h-1/4 hover:bg-primary transition-all relative group">
<span class="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">8</span>
</div>
<div class="w-full bg-primary/20 rounded-t-sm h-1/2 hover:bg-primary transition-all relative group">
<span class="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">20</span>
</div>
</div>
<div class="flex justify-between px-md pt-sm text-[10px] text-on-surface-variant border-t border-outline-variant">
<span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span>
</div>
</div>
<div class="bg-surface-container-lowest p-lg rounded-xl border border-outline-variant shadow-sm overflow-hidden relative">
<div class="flex justify-between items-start">
<div>
<h4 class="font-label-md font-bold text-on-surface mb-xs">Bản đồ tác động chiến lược</h4>
<p class="text-xs text-on-surface-variant">Mối tương quan giữa chi phí đầu tư và ROI dự kiến</p>
</div>
<span class="material-symbols-outlined text-primary" data-icon="info">info</span>
</div>
<div class="relative w-full h-40 mt-lg border-l border-b border-outline-variant flex items-center justify-center">
<!-- Simulated scatter plot -->
<div class="absolute bottom-1/4 left-1/4 w-3 h-3 bg-primary rounded-full animate-pulse"></div>
<div class="absolute bottom-1/2 left-1/3 w-4 h-4 bg-tertiary rounded-full opacity-50"></div>
<div class="absolute bottom-2/3 left-2/3 w-2 h-2 bg-error rounded-full opacity-70"></div>
<div class="absolute top-1/4 right-1/4 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
<span class="text-[8px] text-on-primary font-bold">TOP</span>
</div>
<!-- Axis Labels -->
<span class="absolute -left-10 top-1/2 -rotate-90 text-[10px] text-on-surface-variant uppercase tracking-widest">Tác động</span>
<span class="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-on-surface-variant uppercase tracking-widest">Đầu tư</span>
</div>
</div>
</section>
</div>
<!-- Footer -->
<footer class="mt-auto w-full py-xl bg-surface-bright border-t border-outline-variant">
<div class="flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto px-lg">
<div class="mb-md md:mb-0">
<p class="font-body-sm text-body-sm text-on-surface-variant">© 2024 ReviewAI Tourism Intelligence. All rights reserved.</p>
</div>
<div class="flex gap-lg">
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">Privacy Policy</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">Terms of Service</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">Contact Support</a>
<a class="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#">API Documentation</a>
</div>
</div>
</footer>`;
