import { BRAND_FOOTER_WORDMARK_HTML } from '@/lib/brand';

export const layout = "app";
export const title = "Vấn đề lặp lại";
export const html = `<section class="mb-lg">
<div class="flex flex-col md:flex-row md:items-end justify-between gap-md mb-lg">
<div>
<h2 class="font-headline-md text-headline-md text-on-surface mb-xs">Phân tích vấn đề lặp lại</h2>
<p class="text-on-surface-variant font-body-md text-body-md">AI phát hiện các vấn đề khách hàng đề cập nhiều lần trong các đánh giá gần đây.</p>
</div>
<div class="flex gap-sm">
<button class="flex items-center gap-xs px-md py-sm bg-surface border border-outline-variant rounded-lg text-label-md font-label-md hover:bg-surface-container-low transition-all">
<span class="material-symbols-outlined text-body-md">download</span>
                        Xuất báo cáo
                    </button>
<button class="flex items-center gap-xs px-md py-sm bg-primary text-on-primary rounded-lg text-label-md font-label-md hover:opacity-90 active:scale-95 transition-all">
<span class="material-symbols-outlined text-body-md">auto_awesome</span>
                        AI Re-scan
                    </button>
</div>
</div>
<!-- Filters Card -->
<div class="bg-surface-container-lowest p-md rounded-xl border border-outline-variant flex flex-wrap gap-md items-center shadow-sm">
<div class="flex flex-col gap-1 min-w-[160px]">
<label class="text-label-md font-label-md text-on-surface-variant">Khía cạnh</label>
<select class="bg-surface border-outline-variant rounded-lg font-body-sm text-body-sm focus:ring-primary-container focus:border-primary-container">
<option>Tất cả khía cạnh</option>
<option>Phòng ở</option>
<option>Dịch vụ khách hàng</option>
<option>Ăn uống (F&amp;B)</option>
<option>Tiện ích (Pool, Gym)</option>
</select>
</div>
<div class="flex flex-col gap-1 min-w-[160px]">
<label class="text-label-md font-label-md text-on-surface-variant">Nghiêm trọng</label>
<select class="bg-surface border-outline-variant rounded-lg font-body-sm text-body-sm focus:ring-primary-container">
<option>Tất cả mức độ</option>
<option>Cao (&gt;30 lần)</option>
<option>Trung bình (15-30 lần)</option>
<option>Thấp (5-15 lần)</option>
</select>
</div>
<div class="flex flex-col gap-1 min-w-[160px]">
<label class="text-label-md font-label-md text-on-surface-variant">Trạng thái</label>
<select class="bg-surface border-outline-variant rounded-lg font-body-sm text-body-sm focus:ring-primary-container">
<option>Đang mở</option>
<option>Đang xử lý</option>
<option>Đã hoàn thành</option>
</select>
</div>
<div class="flex flex-col gap-1 min-w-[200px]">
<label class="text-label-md font-label-md text-on-surface-variant">Thời gian</label>
<div class="flex items-center gap-xs bg-surface border border-outline-variant rounded-lg px-sm py-[7px] cursor-pointer">
<span class="material-symbols-outlined text-body-md">calendar_today</span>
<span class="text-body-sm">30 ngày gần nhất</span>
</div>
</div>
<button class="mt-auto h-[38px] px-lg bg-surface-container-high text-on-surface font-label-md text-label-md rounded-lg hover:bg-surface-dim transition-colors">
                    Áp dụng bộ lọc
                </button>
</div>
</section>
<!-- Issues List (Bento-ish Grid) -->
<div class="grid grid-cols-1 gap-lg">
<!-- Issue Item 1: High Severity -->
<div class="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden hover:shadow-md transition-all-200">
<div class="p-lg flex flex-col md:flex-row gap-lg">
<!-- Left: Counter & Stats -->
<div class="flex flex-col items-center justify-center min-w-[140px] bg-error-soft border border-error/10 rounded-lg p-md">
<span class="text-display-lg text-error font-bold leading-none">42</span>
<span class="text-label-md font-label-md text-error-container mt-xs">Lần đề cập</span>
<div class="mt-md flex items-center gap-xs text-error font-bold">
<span class="material-symbols-outlined text-body-md">trending_up</span>
<span class="text-body-sm">+12%</span>
</div>
</div>
<!-- Middle: Details -->
<div class="flex-1">
<div class="flex items-center justify-between mb-sm">
<div class="flex items-center gap-sm">
<h3 class="font-headline-sm text-headline-sm text-on-surface">Tiếng ồn công trường tại khu vực tầng 2-4</h3>
<span class="px-sm py-xs bg-surface-container-highest text-primary font-bold text-[11px] rounded-full uppercase tracking-wider">Phòng ở</span>
<span class="px-sm py-xs bg-error text-on-error font-bold text-[11px] rounded-full uppercase tracking-wider">Đang mở</span>
</div>
<div class="flex gap-2">
<button class="p-xs hover:bg-surface-container-low rounded transition-colors">
<span class="material-symbols-outlined text-on-surface-variant">more_vert</span>
</button>
</div>
</div>
<p class="text-body-md text-on-surface-variant mb-md line-clamp-2 italic">
                            "Không thể ngủ được vì tiếng khoan đục từ phía khách sạn bên cạnh bắt đầu từ 7h sáng. Đã đổi phòng nhưng tình trạng vẫn tương tự..."
                        </p>
<!-- AI Suggestions -->
<div class="bg-surface-container p-md rounded-lg border-l-4 border-primary">
<div class="flex items-center gap-xs mb-xs">
<span class="material-symbols-outlined text-primary text-body-md">lightbulb</span>
<span class="text-label-md font-bold text-primary uppercase tracking-tight">AI Gợi ý giải pháp</span>
</div>
<ul class="text-body-sm text-on-surface-variant space-y-1 list-disc ml-md">
<li>Chủ động thông báo và tặng voucher giảm giá 15% cho khách check-in tầng 2-4.</li>
<li>Lắp đặt rèm cửa cách âm tăng cường hoặc cung cấp bộ nút tai (earplugs) cao cấp trong phòng.</li>
</ul>
</div>
</div>
<!-- Right: Actions & Small Chart Placeholder -->
<div class="flex flex-col justify-between items-end min-w-[200px]">
<div class="w-full h-12 flex items-end gap-1 px-sm">
<div class="w-2 bg-error h-1/4 rounded-t-sm"></div>
<div class="w-2 bg-error h-2/4 rounded-t-sm"></div>
<div class="w-2 bg-error h-3/4 rounded-t-sm"></div>
<div class="w-2 bg-error h-2/4 rounded-t-sm"></div>
<div class="w-2 bg-error h-full rounded-t-sm"></div>
<div class="w-2 bg-error h-4/5 rounded-t-sm"></div>
<div class="w-2 bg-error h-full rounded-t-sm"></div>
</div>
<div class="flex flex-col gap-2 w-full mt-lg">
<button class="w-full py-sm bg-surface-container-low border border-outline-variant text-on-surface font-label-md text-label-md rounded-lg hover:bg-surface-dim transition-all">
                                Đánh dấu đang xử lý
                            </button>
<button class="w-full py-sm bg-primary text-on-primary font-label-md text-label-md rounded-lg shadow-sm hover:opacity-90 active:scale-95 transition-all">
                                Xem chi tiết
                            </button>
</div>
</div>
</div>
<!-- Expandable Review Quotes -->
<details class="group border-t border-outline-variant">
<summary class="flex items-center justify-between px-lg py-sm cursor-pointer hover:bg-surface-container-lowest transition-colors list-none">
<span class="text-label-md font-label-md text-primary">Xem 5 trích dẫn đánh giá liên quan</span>
<span class="material-symbols-outlined transition-transform group-open:rotate-180">expand_more</span>
</summary>
<div class="px-lg pb-lg grid grid-cols-1 md:grid-cols-2 gap-md pt-sm">
<div class="p-md bg-background rounded-lg border border-outline-variant/30 text-body-sm italic text-on-surface-variant relative">
<span class="absolute -top-3 left-3 bg-background px-1 text-primary material-symbols-outlined">format_quote</span>
                            "Khách sạn rất đẹp nhưng tiếng ồn từ công trình bên cạnh khiến kỳ nghỉ của gia đình tôi trở thành thảm họa. Nhân viên lễ tân chỉ biết xin lỗi mà không có phương án hỗ trợ thỏa đáng."
                            <div class="mt-xs text-right font-bold not-italic">— Nguyễn Văn A, Tripadvisor</div>
</div>
<div class="p-md bg-background rounded-lg border border-outline-variant/30 text-body-sm italic text-on-surface-variant relative">
<span class="absolute -top-3 left-3 bg-background px-1 text-primary material-symbols-outlined">format_quote</span>
                            "Noise is unacceptable. Construction nearby starts at 7 AM. Avoid floors 2 and 3 if you value your sleep."
                            <div class="mt-xs text-right font-bold not-italic">— John Doe, Booking.com</div>
</div>
</div>
</details>
</div>
<!-- Issue Item 2: Medium Severity -->
<div class="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden hover:shadow-md transition-all-200">
<div class="p-lg flex flex-col md:flex-row gap-lg">
<div class="flex flex-col items-center justify-center min-w-[140px] bg-orange-soft border border-orange-deep/10 rounded-lg p-md">
<span class="text-display-lg text-orange-deep font-bold leading-none">24</span>
<span class="text-label-md font-label-md text-on-secondary-container mt-xs">Lần đề cập</span>
<div class="mt-md flex items-center gap-xs text-on-primary-container">
<span class="material-symbols-outlined text-body-md text-primary">trending_down</span>
<span class="text-body-sm font-bold text-primary">-5%</span>
</div>
</div>
<div class="flex-1">
<div class="flex items-center justify-between mb-sm">
<div class="flex items-center gap-sm">
<h3 class="font-headline-sm text-headline-sm text-on-surface">Bữa sáng thiếu sự đa dạng cho khách ăn chay</h3>
<span class="px-sm py-xs bg-surface-container-highest text-primary font-bold text-[11px] rounded-full uppercase tracking-wider">Ăn uống</span>
<span class="px-sm py-xs bg-orange-deep text-on-primary font-bold text-[11px] rounded-full uppercase tracking-wider">Đang xử lý</span>
</div>
</div>
<p class="text-body-md text-on-surface-variant mb-md line-clamp-2 italic">
                            "Món ăn sáng khá ngon nhưng thực đơn lặp lại mỗi ngày. Rất ít lựa chọn cho người ăn thuần chay ngoại trừ salad và trái cây."
                        </p>
<div class="bg-surface-container p-md rounded-lg border-l-4 border-primary">
<div class="flex items-center gap-xs mb-xs">
<span class="material-symbols-outlined text-primary text-body-md">lightbulb</span>
<span class="text-label-md font-bold text-primary uppercase tracking-tight">AI Gợi ý giải pháp</span>
</div>
<ul class="text-body-sm text-on-surface-variant space-y-1 list-disc ml-md">
<li>Bổ sung 2-3 món nóng thuần chay vào buffet (vd: súp đậu, mì xào rau củ).</li>
<li>Gắn nhãn "Vegan-friendly" rõ ràng trên các khay thức ăn tại quầy buffet.</li>
</ul>
</div>
</div>
<div class="flex flex-col justify-between items-end min-w-[200px]">
<div class="w-full h-12 flex items-end gap-1 px-sm">
<div class="w-2 bg-orange-deep h-4/5 rounded-t-sm"></div>
<div class="w-2 bg-orange-deep h-full rounded-t-sm"></div>
<div class="w-2 bg-orange-deep h-3/4 rounded-t-sm"></div>
<div class="w-2 bg-orange-deep h-2/4 rounded-t-sm"></div>
<div class="w-2 bg-orange-deep h-2/5 rounded-t-sm"></div>
<div class="w-2 bg-orange-deep h-1/3 rounded-t-sm"></div>
<div class="w-2 bg-orange-deep h-1/4 rounded-t-sm"></div>
</div>
<div class="flex flex-col gap-2 w-full mt-lg">
<button class="w-full py-sm bg-surface-container-low border border-outline-variant text-on-surface font-label-md text-label-md rounded-lg hover:bg-surface-dim transition-all">
                                Xem tiến độ
                            </button>
<button class="w-full py-sm bg-primary text-on-primary font-label-md text-label-md rounded-lg shadow-sm hover:opacity-90 transition-all">
                                Xem chi tiết
                            </button>
</div>
</div>
</div>
</div>
<!-- Issue Item 3: Low Severity -->
<div class="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden hover:shadow-md transition-all-200">
<div class="p-lg flex flex-col md:flex-row gap-lg">
<div class="flex flex-col items-center justify-center min-w-[140px] bg-warning-soft border border-warning-deep/10 rounded-lg p-md">
<span class="text-display-lg text-warning-deep font-bold leading-none">08</span>
<span class="text-label-md font-label-md text-on-secondary-container mt-xs">Lần đề cập</span>
<div class="mt-md flex items-center gap-xs text-on-surface-variant font-medium">
<span class="material-symbols-outlined text-body-md">horizontal_rule</span>
<span class="text-body-sm">Ổn định</span>
</div>
</div>
<div class="flex-1">
<div class="flex items-center justify-between mb-sm">
<div class="flex items-center gap-sm">
<h3 class="font-headline-sm text-headline-sm text-on-surface">Tốc độ Wifi tại khu vực hồ bơi yếu</h3>
<span class="px-sm py-xs bg-surface-container-highest text-primary font-bold text-[11px] rounded-full uppercase tracking-wider">Tiện ích</span>
<span class="px-sm py-xs bg-on-surface-variant text-on-primary font-bold text-[11px] rounded-full uppercase tracking-wider">Đã xử lý</span>
</div>
</div>
<p class="text-body-md text-on-surface-variant mb-md line-clamp-2 italic">
                            "Wifi ngoài hồ bơi hầu như không thể kết nối. Tôi cần làm việc từ xa nhưng phải quay lại phòng."
                        </p>
<div class="bg-surface-container p-md rounded-lg border-l-4 border-primary">
<div class="flex items-center gap-xs mb-xs">
<span class="material-symbols-outlined text-primary text-body-md">lightbulb</span>
<span class="text-label-md font-bold text-primary uppercase tracking-tight">AI Gợi ý giải pháp</span>
</div>
<ul class="text-body-sm text-on-surface-variant space-y-1 list-disc ml-md">
<li>Lắp đặt thêm các điểm truy cập (Access Point) chịu được thời tiết tại khu vực Pool Bar.</li>
<li>Kiểm tra lại băng thông phân bổ cho khu vực công cộng vào giờ cao điểm.</li>
</ul>
</div>
</div>
<div class="flex flex-col justify-between items-end min-w-[200px]">
<div class="w-full h-12 flex items-end gap-1 px-sm">
<div class="w-2 bg-warning-deep h-1/4 rounded-t-sm"></div>
<div class="w-2 bg-warning-deep h-1/3 rounded-t-sm"></div>
<div class="w-2 bg-warning-deep h-1/2 rounded-t-sm"></div>
<div class="w-2 bg-warning-deep h-1/2 rounded-t-sm"></div>
<div class="w-2 bg-warning-deep h-1/2 rounded-t-sm"></div>
<div class="w-2 bg-warning-deep h-1/2 rounded-t-sm"></div>
<div class="w-2 bg-warning-deep h-1/2 rounded-t-sm"></div>
</div>
<div class="flex flex-col gap-2 w-full mt-lg">
<button class="w-full py-sm bg-surface-container-low border border-outline-variant text-on-surface font-label-md text-label-md rounded-lg opacity-50 cursor-pointer">
                                Đã lưu trữ
                            </button>
<button class="w-full py-sm bg-primary text-on-primary font-label-md text-label-md rounded-lg shadow-sm hover:opacity-90 transition-all">
                                Xem chi tiết
                            </button>
</div>
</div>
</div>
</div>
</div>
<!-- Footer -->
<footer class="mt-3xl pt-xl border-t border-outline-variant flex flex-col md:flex-row justify-between items-center gap-md">
<div class="flex items-center gap-lg">
${BRAND_FOOTER_WORDMARK_HTML}
<p class="font-body-sm text-body-sm text-secondary-fixed-dim">© 2024 ReviewAI Tourism Intelligence Platform. All rights reserved.</p>
</div>
<div class="flex items-center gap-xl">
<a class="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-opacity" href="#">Privacy Policy</a>
<a class="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-opacity" href="#">Terms of Service</a>
<a class="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-opacity" href="#">Support</a>
</div>
</footer>`;
