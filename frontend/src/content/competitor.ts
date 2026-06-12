export const layout = "app";
export const title = "So sánh đối thủ";
export const html = `<div class="flex flex-col md:flex-row md:items-end justify-between mb-xl">
<div>
<h2 class="font-headline-lg text-headline-lg text-on-surface mb-xs">So sánh đối thủ</h2>
<p class="font-body-md text-on-surface-variant">Phân tích hiệu suất của bạn so với các khách sạn hàng đầu trong khu vực.</p>
</div>
<div class="flex gap-md mt-md md:mt-0">
<div class="flex bg-white rounded-lg border border-outline-variant p-1">
<button class="px-md py-sm bg-primary-container text-on-primary-container rounded-md font-label-md">30 ngày qua</button>
<button class="px-md py-sm text-on-surface-variant font-label-md hover:bg-surface-container transition-colors">90 ngày</button>
<button class="px-md py-sm text-on-surface-variant font-label-md hover:bg-surface-container transition-colors">1 năm</button>
</div>
<button class="flex items-center gap-sm px-md py-sm bg-white border border-outline-variant rounded-lg font-label-md text-on-surface hover:bg-surface-container transition-colors">
<span class="material-symbols-outlined text-md">filter_list</span>
                    Nền tảng
                </button>
</div>
</div>
<!-- Competitor Management -->
<section class="grid grid-cols-1 md:grid-cols-4 gap-lg mb-xl">
<div class="bg-white p-lg rounded-xl border border-outline-variant shadow-sm flex flex-col justify-between group hover:border-primary-container transition-colors">
<div class="flex justify-between items-start mb-md">
<div class="w-12 h-12 rounded-lg bg-primary-container/10 flex items-center justify-center">
<span class="material-symbols-outlined text-primary">hotel</span>
</div>
<span class="px-sm py-xs bg-primary-container text-on-primary-container rounded font-mono-sm text-[10px]">CỦA BẠN</span>
</div>
<div>
<h3 class="font-headline-sm text-on-surface truncate">Resort Da Nang</h3>
<p class="font-body-sm text-on-surface-variant">4.8 ★ (1,240 reviews)</p>
</div>
</div>
<div class="bg-white p-lg rounded-xl border border-outline-variant shadow-sm flex flex-col justify-between group hover:shadow-md transition-all">
<div class="flex justify-between items-start mb-md">
<div class="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center">
<span class="material-symbols-outlined text-secondary">corporate_fare</span>
</div>
<button class="text-on-surface-variant hover:text-error transition-colors">
<span class="material-symbols-outlined">close</span>
</button>
</div>
<div>
<h3 class="font-headline-sm text-on-surface truncate">Grand Mercure</h3>
<p class="font-body-sm text-on-surface-variant">4.6 ★ (980 reviews)</p>
</div>
</div>
<div class="bg-white p-lg rounded-xl border border-outline-variant shadow-sm flex flex-col justify-between group hover:shadow-md transition-all">
<div class="flex justify-between items-start mb-md">
<div class="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center">
<span class="material-symbols-outlined text-secondary">corporate_fare</span>
</div>
<button class="text-on-surface-variant hover:text-error transition-colors">
<span class="material-symbols-outlined">close</span>
</button>
</div>
<div>
<h3 class="font-headline-sm text-on-surface truncate">Novotel Han River</h3>
<p class="font-body-sm text-on-surface-variant">4.5 ★ (1,500 reviews)</p>
</div>
</div>
<button class="border-2 border-dashed border-outline-variant rounded-xl flex flex-col items-center justify-center gap-sm p-lg hover:border-primary hover:bg-primary-container/5 transition-all text-on-surface-variant hover:text-primary">
<span class="material-symbols-outlined text-3xl">add_circle</span>
<span class="font-label-md font-bold">Thêm đối thủ</span>
</button>
</section>
<!-- Bento Grid Main Content -->
<div class="grid grid-cols-12 gap-lg mb-xl">
<!-- Comparison Table -->
<div class="col-span-12 lg:col-span-8 bg-white rounded-xl border border-outline-variant shadow-sm overflow-hidden">
<div class="p-lg border-b border-outline-variant flex justify-between items-center">
<h3 class="font-headline-md text-on-surface">Bảng so sánh chi tiết</h3>
<button class="text-primary font-label-md hover:underline flex items-center gap-xs">
<span class="material-symbols-outlined text-sm">download</span>
                        Xuất báo cáo
                    </button>
</div>
<div class="overflow-x-auto">
<table class="w-full text-left border-collapse">
<thead class="bg-surface-container-low">
<tr>
<th class="p-md font-label-md text-on-surface-variant border-b border-outline-variant">Chỉ số</th>
<th class="p-md font-label-md text-primary border-b border-outline-variant">Resort Da Nang</th>
<th class="p-md font-label-md text-on-surface-variant border-b border-outline-variant">Grand Mercure</th>
<th class="p-md font-label-md text-on-surface-variant border-b border-outline-variant">Novotel</th>
<th class="p-md font-label-md text-on-surface-variant border-b border-outline-variant">Pullman</th>
</tr>
</thead>
<tbody class="font-body-md">
<tr class="hover:bg-surface-container transition-colors">
<td class="p-md border-b border-outline-variant font-medium">Rating TB</td>
<td class="p-md border-b border-outline-variant text-primary font-bold">4.8 <span class="text-[10px] ml-1 px-1 bg-primary-container/20 text-on-primary-container rounded">▲</span></td>
<td class="p-md border-b border-outline-variant">4.6</td>
<td class="p-md border-b border-outline-variant">4.5</td>
<td class="p-md border-b border-outline-variant">4.7</td>
</tr>
<tr class="hover:bg-surface-container transition-colors">
<td class="p-md border-b border-outline-variant font-medium">Phòng ở</td>
<td class="p-md border-b border-outline-variant text-primary font-bold">4.9 <span class="text-[10px] ml-1 px-1 bg-primary-container/20 text-on-primary-container rounded">▲</span></td>
<td class="p-md border-b border-outline-variant">4.5</td>
<td class="p-md border-b border-outline-variant">4.4</td>
<td class="p-md border-b border-outline-variant">4.8</td>
</tr>
<tr class="hover:bg-surface-container transition-colors">
<td class="p-md border-b border-outline-variant font-medium">Ẩm thực</td>
<td class="p-md border-b border-outline-variant text-error font-bold">4.2 <span class="text-[10px] ml-1 px-1 bg-error-container text-on-error-container rounded">▼</span></td>
<td class="p-md border-b border-outline-variant">4.6</td>
<td class="p-md border-b border-outline-variant">4.5</td>
<td class="p-md border-b border-outline-variant">4.4</td>
</tr>
<tr class="hover:bg-surface-container transition-colors">
<td class="p-md border-b border-outline-variant font-medium">Dịch vụ</td>
<td class="p-md border-b border-outline-variant text-primary font-bold">4.7 <span class="text-[10px] ml-1 px-1 bg-primary-container/20 text-on-primary-container rounded">▲</span></td>
<td class="p-md border-b border-outline-variant">4.4</td>
<td class="p-md border-b border-outline-variant">4.3</td>
<td class="p-md border-b border-outline-variant">4.6</td>
</tr>
<tr class="hover:bg-surface-container transition-colors">
<td class="p-md border-b border-outline-variant font-medium">Tiện ích</td>
<td class="p-md border-b border-outline-variant font-bold">4.5</td>
<td class="p-md border-b border-outline-variant">4.3</td>
<td class="p-md border-b border-outline-variant">4.7</td>
<td class="p-md border-b border-outline-variant">4.5</td>
</tr>
<tr class="hover:bg-surface-container transition-colors">
<td class="p-md border-b border-outline-variant font-medium">Giá trị</td>
<td class="p-md border-b border-outline-variant text-primary font-bold">4.6 <span class="text-[10px] ml-1 px-1 bg-primary-container/20 text-on-primary-container rounded">▲</span></td>
<td class="p-md border-b border-outline-variant">4.1</td>
<td class="p-md border-b border-outline-variant">4.2</td>
<td class="p-md border-b border-outline-variant">4.4</td>
</tr>
<tr class="hover:bg-surface-container transition-colors">
<td class="p-md border-b border-outline-variant font-medium">Tổng review</td>
<td class="p-md border-b border-outline-variant font-bold">1,240</td>
<td class="p-md border-b border-outline-variant">980</td>
<td class="p-md border-b border-outline-variant">1,500</td>
<td class="p-md border-b border-outline-variant">1,120</td>
</tr>
</tbody>
</table>
</div>
</div>
<!-- Radar Chart Section -->
<div class="col-span-12 lg:col-span-4 bg-white rounded-xl border border-outline-variant shadow-sm p-lg flex flex-col items-center">
<h3 class="font-headline-md text-on-surface self-start mb-xl">Phân tích đa chiều</h3>
<div class="relative w-full aspect-square max-w-[320px]">
<svg class="w-full h-full transform -rotate-18 pt-4" viewbox="0 0 100 100">
<!-- Background Pentagons -->
<polygon class="radar-grid" points="50,10 90,40 75,90 25,90 10,40"></polygon>
<polygon class="radar-grid" points="50,25 80,48 68,82 32,82 20,48"></polygon>
<polygon class="radar-grid" points="50,40 70,55 62,75 38,75 30,55"></polygon>
<!-- Axis Lines -->
<line class="radar-axis" x1="50" x2="50" y1="50" y2="10"></line>
<line class="radar-axis" x1="50" x2="90" y1="50" y2="40"></line>
<line class="radar-axis" x1="50" x2="75" y1="50" y2="90"></line>
<line class="radar-axis" x1="50" x2="25" y1="50" y2="90"></line>
<line class="radar-axis" x1="50" x2="10" y1="50" y2="40"></line>
<!-- Data Area: Competitor Average -->
<polygon class="radar-area-comp" points="50,20 85,45 70,85 30,85 15,45"></polygon>
<!-- Data Area: Resort Da Nang -->
<polygon class="radar-area-me" points="50,12 90,42 72,88 28,88 12,42"></polygon>
</svg>
<!-- Axis Labels -->
<div class="absolute top-0 left-1/2 -translate-x-1/2 font-label-md text-on-surface">Phòng</div>
<div class="absolute top-1/3 -right-6 font-label-md text-on-surface">Ẩm thực</div>
<div class="absolute -bottom-2 right-12 font-label-md text-on-surface">Dịch vụ</div>
<div class="absolute -bottom-2 left-12 font-label-md text-on-surface">Tiện ích</div>
<div class="absolute top-1/3 -left-4 font-label-md text-on-surface">Giá trị</div>
</div>
<div class="mt-xl flex gap-lg">
<div class="flex items-center gap-sm">
<div class="w-3 h-3 bg-primary rounded-full"></div>
<span class="font-body-sm text-on-surface-variant">Resort Da Nang</span>
</div>
<div class="flex items-center gap-sm">
<div class="w-3 h-3 border-2 border-dashed border-secondary rounded-full"></div>
<span class="font-body-sm text-on-surface-variant">TB Đối thủ</span>
</div>
</div>
</div>
</div>
<!-- AI Insights -->
<section class="grid grid-cols-1 md:grid-cols-2 gap-lg">
<div class="bg-white p-lg rounded-xl border-l-4 border-l-primary-container shadow-sm border border-outline-variant">
<div class="flex items-center gap-md mb-md">
<div class="w-10 h-10 rounded-full bg-primary-container/20 flex items-center justify-center">
<span class="material-symbols-outlined text-primary">trending_up</span>
</div>
<h3 class="font-headline-sm text-on-surface">Điểm mạnh so với đối thủ</h3>
</div>
<ul class="space-y-sm">
<li class="flex items-start gap-sm group">
<span class="material-symbols-outlined text-primary mt-1 text-lg">check_circle</span>
<p class="font-body-md text-on-surface-variant group-hover:text-on-surface transition-colors">Tỉ lệ hài lòng về **chất lượng phòng** cao hơn 15% so với mặt bằng chung các resort 5 sao tại Đà Nẵng.</p>
</li>
<li class="flex items-start gap-sm group">
<span class="material-symbols-outlined text-primary mt-1 text-lg">check_circle</span>
<p class="font-body-md text-on-surface-variant group-hover:text-on-surface transition-colors">**Dịch vụ đưa đón** được nhắc đến trong 40% review tích cực, vượt xa đối thủ Novotel (12%).</p>
</li>
<li class="flex items-start gap-sm group">
<span class="material-symbols-outlined text-primary mt-1 text-lg">check_circle</span>
<p class="font-body-md text-on-surface-variant group-hover:text-on-surface transition-colors">**Giá trị tương xứng** nhận được phản hồi tốt nhất trong nhóm so sánh nhờ các gói combo ưu đãi.</p>
</li>
</ul>
</div>
<div class="bg-white p-lg rounded-xl border-l-4 border-l-error shadow-sm border border-outline-variant">
<div class="flex items-center gap-md mb-md">
<div class="w-10 h-10 rounded-full bg-error-container/20 flex items-center justify-center">
<span class="material-symbols-outlined text-error">warning</span>
</div>
<h3 class="font-headline-sm text-on-surface">Điểm cần cải thiện</h3>
</div>
<ul class="space-y-sm">
<li class="flex items-start gap-sm group">
<span class="material-symbols-outlined text-error mt-1 text-lg">error</span>
<p class="font-body-md text-on-surface-variant group-hover:text-on-surface transition-colors">**Mảng ẩm thực (F&amp;B)** đang kém hơn Grand Mercure 0.4 điểm do tốc độ phục vụ bữa sáng chậm.</p>
</li>
<li class="flex items-start gap-sm group">
<span class="material-symbols-outlined text-error mt-1 text-lg">error</span>
<p class="font-body-md text-on-surface-variant group-hover:text-on-surface transition-colors">Khách hàng phàn nàn về **tiếng ồn tại khu vực hồ bơi** nhiều hơn so với Pullman Resort.</p>
</li>
<li class="flex items-start gap-sm group">
<span class="material-symbols-outlined text-error mt-1 text-lg">error</span>
<p class="font-body-md text-on-surface-variant group-hover:text-on-surface transition-colors">**Quy trình check-in** bị đánh giá là phức tạp hơn 25% so với quy trình của đối thủ cạnh tranh.</p>
</li>
</ul>
</div>
</section>`;
