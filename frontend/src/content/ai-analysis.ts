import { BRAND_FOOTER_WORDMARK_HTML } from '@/lib/brand';

export const layout = "app";
export const title = "Phân tích AI";
export const html = `<!-- Page Content -->
<div class="p-lg space-y-lg flex-1">
<!-- Tab Navigation -->
<div class="flex gap-xl border-b border-outline-variant">
<button class="tab-btn pb-md font-label-md text-label-md text-primary font-bold border-b-2 border-primary transition-colors" id="tab-overview" onclick="switchTab('overview')">
                    Tổng quan
                </button>
<button class="tab-btn pb-md font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" id="tab-aspect" onclick="switchTab('aspect')">
                    Theo khía cạnh
                </button>
<button class="tab-btn pb-md font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" id="tab-platform" onclick="switchTab('platform')">
                    Theo nền tảng
                </button>
<button class="tab-btn pb-md font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" id="tab-time" onclick="switchTab('time')">
                    Theo thời gian
                </button>
</div>
<!-- Content Canvas -->
<div class="space-y-lg" id="content-canvas">
<!-- Overview Section (Default) -->
<div class="grid grid-cols-12 gap-lg animate-in fade-in duration-300" id="view-overview">
<!-- Sentiment Donut -->
<div class="col-span-12 lg:col-span-4 bg-surface-container-lowest p-lg rounded-xl shadow-sm border border-outline-variant">
<div class="flex justify-between items-center mb-xl">
<h3 class="font-headline-sm text-headline-sm">Phân bổ cảm xúc</h3>
<span class="material-symbols-outlined text-on-surface-variant" data-icon="info">info</span>
</div>
<div class="relative h-64 flex items-center justify-center">
<!-- SVG Donut Chart -->
<svg class="w-48 h-48 transform -rotate-90" viewbox="0 0 36 36">
<circle cx="18" cy="18" fill="transparent" r="15.915" stroke="#ffdad6" stroke-width="3"></circle>
<circle cx="18" cy="18" fill="transparent" r="15.915" stroke="#dae2fd" stroke-dasharray="86 14" stroke-dashoffset="0" stroke-width="3"></circle>
<circle cx="18" cy="18" fill="transparent" r="15.915" stroke="#10b981" stroke-dasharray="68 32" stroke-dashoffset="0" stroke-width="3"></circle>
</svg>
<div class="absolute inset-0 flex flex-col items-center justify-center">
<span class="font-headline-md text-headline-md text-primary">68%</span>
<span class="text-[12px] text-on-surface-variant font-bold">TÍCH CỰC</span>
</div>
</div>
<div class="mt-lg space-y-sm">
<div class="flex justify-between items-center">
<div class="flex items-center gap-sm">
<div class="w-3 h-3 rounded-full bg-primary-container"></div>
<span class="text-body-sm font-medium">Tích cực</span>
</div>
<span class="text-body-sm font-bold">68%</span>
</div>
<div class="flex justify-between items-center">
<div class="flex items-center gap-sm">
<div class="w-3 h-3 rounded-full bg-secondary-container"></div>
<span class="text-body-sm font-medium">Trung lập</span>
</div>
<span class="text-body-sm font-bold">18%</span>
</div>
<div class="flex justify-between items-center">
<div class="flex items-center gap-sm">
<div class="w-3 h-3 rounded-full bg-error-container"></div>
<span class="text-body-sm font-medium">Tiêu cực</span>
</div>
<span class="text-body-sm font-bold">14%</span>
</div>
</div>
</div>
<!-- Top 5 Keywords -->
<div class="col-span-12 lg:col-span-8 bg-surface-container-lowest p-lg rounded-xl shadow-sm border border-outline-variant">
<div class="flex justify-between items-center mb-xl">
<h3 class="font-headline-sm text-headline-sm">Top 5 Từ khóa phổ biến</h3>
<button class="text-primary font-label-md hover:underline">Xem chi tiết</button>
</div>
<div class="space-y-lg h-64 flex flex-col justify-center">
<div class="space-y-xs">
<div class="flex justify-between text-body-sm font-medium mb-xs">
<span>Vị trí trung tâm</span>
<span>842 lượt nhắc</span>
</div>
<div class="w-full bg-surface-container h-3 rounded-full overflow-hidden">
<div class="bg-primary h-full rounded-full" style="width: 95%"></div>
</div>
</div>
<div class="space-y-xs">
<div class="flex justify-between text-body-sm font-medium mb-xs">
<span>Nhân viên thân thiện</span>
<span>715 lượt nhắc</span>
</div>
<div class="w-full bg-surface-container h-3 rounded-full overflow-hidden">
<div class="bg-primary h-full rounded-full opacity-80" style="width: 80%"></div>
</div>
</div>
<div class="space-y-xs">
<div class="flex justify-between text-body-sm font-medium mb-xs">
<span>Phòng sạch sẽ</span>
<span>620 lượt nhắc</span>
</div>
<div class="w-full bg-surface-container h-3 rounded-full overflow-hidden">
<div class="bg-primary h-full rounded-full opacity-60" style="width: 70%"></div>
</div>
</div>
<div class="space-y-xs">
<div class="flex justify-between text-body-sm font-medium mb-xs">
<span>Đồ ăn sáng</span>
<span>430 lượt nhắc</span>
</div>
<div class="w-full bg-surface-container h-3 rounded-full overflow-hidden">
<div class="bg-primary h-full rounded-full " style="width: 48%"></div>
</div>
</div>
<div class="space-y-xs">
<div class="flex justify-between text-body-sm font-medium mb-xs">
<span>Giá cả hợp lý</span>
<span>390 lượt nhắc</span>
</div>
<div class="w-full bg-surface-container h-3 rounded-full overflow-hidden">
<div class="bg-primary h-full rounded-full opacity-30" style="width: 42%"></div>
</div>
</div>
</div>
</div>
<!-- AI Insights -->
<div class="col-span-12 bg-primary-container text-on-primary-container p-xl rounded-xl shadow-sm relative overflow-hidden">
<div class="absolute top-0 right-0 p-lg opacity-20">
<span class="material-symbols-outlined text-[120px]" data-icon="auto_awesome">auto_awesome</span>
</div>
<div class="relative z-10 flex flex-col md:flex-row items-center gap-xl">
<div class="bg-white/20 p-md rounded-full">
<span class="material-symbols-outlined text-headline-lg" data-icon="psychology_alt">psychology_alt</span>
</div>
<div class="flex-1">
<h4 class="font-headline-sm text-headline-sm mb-sm">Thông tin chuyên sâu từ AI</h4>
<p class="font-body-md text-body-md opacity-90 max-w-4xl leading-relaxed">
                                    Dựa trên 1,200 đánh giá gần nhất, chúng tôi nhận thấy sự gia tăng 15% trong các phản hồi tích cực về "Thủ tục nhận phòng". Tuy nhiên, có một xu hướng nhỏ về phàn nàn "Thời gian chờ thang máy" vào khung giờ 8:00 - 10:00 sáng. Đề xuất: Điều chỉnh lịch bảo trì thang máy tránh khung giờ cao điểm để tối ưu trải nghiệm khách hàng.
                                </p>
</div>
<button class="bg-on-primary-container text-white px-lg py-md rounded-lg font-label-md whitespace-nowrap hover:bg-black/80 transition-all">
                                Xuất báo cáo AI
                            </button>
</div>
</div>
</div>
<!-- Aspect Section (Hidden by default) -->
<div class="hidden grid grid-cols-12 gap-lg animate-in fade-in duration-300" id="view-aspect">
<!-- Radar Chart Comparison -->
<div class="col-span-12 lg:col-span-5 bg-surface-container-lowest p-lg rounded-xl shadow-sm border border-outline-variant">
<div class="mb-xl">
<h3 class="font-headline-sm text-headline-sm">So sánh Khía cạnh</h3>
<p class="text-body-sm text-on-surface-variant">Đánh giá trung bình theo 5 trục chính</p>
</div>
<div class="relative h-[320px] flex items-center justify-center">
<!-- Visual placeholder for Radar Chart using SVG -->
<svg class="w-full h-full max-w-[280px]" viewbox="0 0 100 100">
<!-- Pentagonal Web -->
<polygon fill="none" points="50,5 95,35 80,90 20,90 5,35" stroke="#e2e8f0" stroke-width="1"></polygon>
<polygon fill="none" points="50,15 86,40 74,80 26,80 14,40" stroke="#e2e8f0" stroke-width="1"></polygon>
<polygon fill="none" points="50,30 72,48 64,70 36,70 28,48" stroke="#e2e8f0" stroke-width="1"></polygon>
<!-- Data Shape -->
<polygon fill="rgba(16, 185, 129, 0.2)" points="50,10 90,40 75,85 25,75 10,40" stroke="#10b981" stroke-width="2"></polygon>
<!-- Labels -->
<text class="font-bold fill-on-surface-variant" font-size="5" text-anchor="middle" x="50" y="3">Phòng</text>
<text class="font-bold fill-on-surface-variant" font-size="5" text-anchor="start" x="96" y="38">Dịch vụ</text>
<text class="font-bold fill-on-surface-variant" font-size="5" text-anchor="middle" x="82" y="96">Tiện nghi</text>
<text class="font-bold fill-on-surface-variant" font-size="5" text-anchor="middle" x="18" y="96">Ẩm thực</text>
<text class="font-bold fill-on-surface-variant" font-size="5" text-anchor="end" x="4" y="38">Giá trị</text>
</svg>
</div>
</div>
<!-- Quotes Table -->
<div class="col-span-12 lg:col-span-7 bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant flex flex-col">
<div class="p-lg border-b border-outline-variant flex justify-between items-center">
<div>
<h3 class="font-headline-sm text-headline-sm">Trích dẫn tiêu biểu</h3>
<div class="flex gap-sm mt-sm">
<span class="px-sm py-xs bg-primary-container/10 text-primary text-[10px] font-bold rounded">PHÒNG</span>
<span class="px-sm py-xs bg-surface-container text-on-surface-variant text-[10px] font-bold rounded">TÍCH CỰC</span>
</div>
</div>
<div class="flex items-center border border-outline-variant rounded-lg px-sm py-xs">
<span class="material-symbols-outlined text-on-surface-variant text-sm mr-xs" data-icon="filter_list">filter_list</span>
<span class="text-body-sm">Lọc</span>
</div>
</div>
<div class="flex-1 overflow-auto">
<table class="w-full text-left">
<thead class="bg-surface-container-low">
<tr>
<th class="p-md text-label-md font-bold text-on-surface-variant">Đánh giá</th>
<th class="p-md text-label-md font-bold text-on-surface-variant">Ngày</th>
<th class="p-md text-label-md font-bold text-on-surface-variant">Nền tảng</th>
</tr>
</thead>
<tbody class="divide-y divide-outline-variant">
<tr class="hover:bg-surface-container-low transition-colors">
<td class="p-md">
<p class="text-body-sm font-medium line-clamp-2">"Phòng Deluxe có tầm nhìn tuyệt vời ra biển, sạch sẽ và được dọn dẹp mỗi ngày."</p>
</td>
<td class="p-md text-body-sm whitespace-nowrap">24/05/2024</td>
<td class="p-md"><span class="bg-secondary-container text-on-secondary-container px-sm py-xs rounded text-[10px] font-bold">Booking.com</span></td>
</tr>
<tr class="hover:bg-surface-container-low transition-colors">
<td class="p-md">
<p class="text-body-sm font-medium line-clamp-2">"Máy lạnh trong phòng hơi ồn về đêm, nhưng ga giường rất êm ái."</p>
</td>
<td class="p-md text-body-sm whitespace-nowrap">20/05/2024</td>
<td class="p-md"><span class="bg-secondary-container text-on-secondary-container px-sm py-xs rounded text-[10px] font-bold">TripAdvisor</span></td>
</tr>
<tr class="hover:bg-surface-container-low transition-colors">
<td class="p-md">
<p class="text-body-sm font-medium line-clamp-2">"Mọi thứ hoàn hảo cho một kỳ nghỉ gia đình, thiết kế phòng rất tinh tế."</p>
</td>
<td class="p-md text-body-sm whitespace-nowrap">15/05/2024</td>
<td class="p-md"><span class="bg-secondary-container text-on-secondary-container px-sm py-xs rounded text-[10px] font-bold">Google</span></td>
</tr>
<tr class="hover:bg-surface-container-low transition-colors">
<td class="p-md">
<p class="text-body-sm font-medium line-clamp-2">"Giá phòng hơi cao so với tiện ích nhưng bù lại là sự sạch sẽ tuyệt đối."</p>
</td>
<td class="p-md text-body-sm whitespace-nowrap">12/05/2024</td>
<td class="p-md"><span class="bg-secondary-container text-on-secondary-container px-sm py-xs rounded text-[10px] font-bold">Agoda</span></td>
</tr>
</tbody>
</table>
</div>
</div>
</div>
<!-- Platform Section (Hidden by default) -->
<div class="hidden grid grid-cols-1 gap-lg animate-in fade-in duration-300" id="view-platform">
<div class="bg-surface-container-lowest p-lg rounded-xl shadow-sm border border-outline-variant">
<div class="mb-xl flex justify-between items-center">
<div>
<h3 class="font-headline-sm text-headline-sm">Xếp hạng trên các nền tảng</h3>
<p class="text-body-sm text-on-surface-variant">So sánh điểm đánh giá trung bình 4.5/5.0</p>
</div>
<div class="flex gap-md">
<div class="flex items-center gap-xs">
<div class="w-3 h-3 rounded-full bg-primary"></div>
<span class="text-[12px] font-medium">Hiện tại</span>
</div>
<div class="flex items-center gap-xs">
<div class="w-3 h-3 rounded-full bg-surface-container-highest"></div>
<span class="text-[12px] font-medium">Tháng trước</span>
</div>
</div>
</div>
<div class="h-80 flex items-end justify-around pb-xl">
<!-- Bar 1: TripAdvisor -->
<div class="flex flex-col items-center gap-md w-full max-w-[120px]">
<div class="flex items-end gap-xs h-48">
<div class="bg-surface-container-highest w-8 h-[80%] rounded-t"></div>
<div class="bg-primary w-8 h-[92%] rounded-t"></div>
</div>
<span class="font-label-md">TripAdvisor</span>
<span class="text-headline-sm font-bold">4.6</span>
</div>
<!-- Bar 2: Booking.com -->
<div class="flex flex-col items-center gap-md w-full max-w-[120px]">
<div class="flex items-end gap-xs h-48">
<div class="bg-surface-container-highest w-8 h-[88%] rounded-t"></div>
<div class="bg-primary w-8 h-[86%] rounded-t"></div>
</div>
<span class="font-label-md">Booking.com</span>
<span class="text-headline-sm font-bold">4.3</span>
</div>
<!-- Bar 3: Google -->
<div class="flex flex-col items-center gap-md w-full max-w-[120px]">
<div class="flex items-end gap-xs h-48">
<div class="bg-surface-container-highest w-8 h-[92%] rounded-t"></div>
<div class="bg-primary w-8 h-[96%] rounded-t"></div>
</div>
<span class="font-label-md">Google</span>
<span class="text-headline-sm font-bold">4.8</span>
</div>
<!-- Bar 4: Agoda -->
<div class="flex flex-col items-center gap-md w-full max-w-[120px]">
<div class="flex items-end gap-xs h-48">
<div class="bg-surface-container-highest w-8 h-[82%] rounded-t"></div>
<div class="bg-primary w-8 h-[84%] rounded-t"></div>
</div>
<span class="font-label-md">Agoda</span>
<span class="text-headline-sm font-bold">4.2</span>
</div>
</div>
</div>
</div>
</div>
</div>
<!-- Footer -->
<footer class="w-full py-xl bg-surface-bright border-t border-outline-variant">
<div class="flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto px-lg">
<div class="mb-lg md:mb-0">
${BRAND_FOOTER_WORDMARK_HTML}
<p class="text-on-surface-variant text-body-sm">© 2024 ReviewAI Tourism Intelligence. All rights reserved.</p>
</div>
<div class="flex gap-xl">
<a class="text-on-surface-variant text-label-md hover:text-primary transition-colors" href="#">Privacy Policy</a>
<a class="text-on-surface-variant text-label-md hover:text-primary transition-colors" href="#">Terms of Service</a>
<a class="text-on-surface-variant text-label-md hover:text-primary transition-colors" href="#">Contact Support</a>
<a class="text-on-surface-variant text-label-md hover:text-primary transition-colors" href="#">API Documentation</a>
</div>
</div>
</footer>`;
