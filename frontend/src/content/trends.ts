export const layout = "app";
export const title = "Xu hướng";
export const html = `<!-- Page Header -->
<div class="p-lg md:p-xl flex flex-col md:flex-row md:items-end justify-between gap-md">
<div>
<h2 class="font-headline-lg text-headline-lg text-on-surface">Xu hướng</h2>
<p class="font-body-md text-body-md text-on-surface-variant">Phân tích biến động dữ liệu theo thời gian</p>
</div>
<div class="flex gap-sm">
<div class="flex items-center gap-sm bg-surface-container-lowest border border-outline-variant px-md py-sm rounded-lg shadow-sm cursor-pointer hover:bg-surface-container-low transition-colors">
<span class="material-symbols-outlined text-on-surface-variant">calendar_today</span>
<span class="font-label-md text-label-md">Last 6 Months</span>
<span class="material-symbols-outlined text-on-surface-variant">expand_more</span>
</div>
<button class="flex items-center gap-sm bg-on-background text-white px-md py-sm rounded-lg shadow-sm hover:opacity-90 active:scale-95 transition-all">
<span class="material-symbols-outlined">download</span>
<span class="font-label-md text-label-md">Export Data</span>
</button>
</div>
</div>
<!-- Dashboard Grid -->
<div class="px-lg pb-xl grid grid-cols-12 gap-lg">
<!-- Metric Cards -->
<div class="col-span-12 md:col-span-4 flex flex-col gap-lg">
<div class="bg-surface-container-lowest border border-outline-variant p-lg rounded-xl shadow-sm hover:shadow-md transition-shadow">
<div class="flex justify-between items-start mb-md">
<p class="font-label-md text-label-md text-on-surface-variant">Tăng trưởng Rating</p>
<span class="bg-primary-container/20 text-primary-container px-sm py-xs rounded text-xs font-bold">+12%</span>
</div>
<div class="flex items-baseline gap-xs">
<h3 class="font-headline-md text-headline-md text-on-surface">4.5</h3>
<span class="text-body-sm text-on-surface-variant">/ 5.0</span>
</div>
<div class="mt-md w-full bg-surface-container-low h-1.5 rounded-full overflow-hidden">
<div class="bg-primary-container h-full w-[85%] rounded-full"></div>
</div>
</div>
<div class="bg-surface-container-lowest border border-outline-variant p-lg rounded-xl shadow-sm hover:shadow-md transition-shadow">
<div class="flex justify-between items-start mb-md">
<p class="font-label-md text-label-md text-on-surface-variant">Độ ổn định cảm xúc</p>
<span class="material-symbols-outlined text-primary-container" style="font-variation-settings: 'FILL' 1;">verified</span>
</div>
<div class="flex items-baseline gap-xs">
<h3 class="font-headline-md text-headline-md text-on-surface">85%</h3>
<span class="text-body-sm text-on-surface-variant">Chỉ số tin cậy</span>
</div>
<p class="mt-md text-body-sm text-on-surface-variant">Duy trì mức ổn định trong 3 tháng.</p>
</div>
<div class="bg-surface-container-lowest border border-outline-variant p-lg rounded-xl shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-primary-container">
<div class="flex justify-between items-start mb-md">
<p class="font-label-md text-label-md text-on-surface-variant">Dự báo tháng tới</p>
<span class="material-symbols-outlined text-tertiary">auto_awesome</span>
</div>
<div class="flex items-baseline gap-xs text-primary">
<h3 class="font-headline-md text-headline-md">4.3</h3>
<span class="text-body-sm">stars</span>
</div>
<p class="mt-md text-body-sm text-on-surface-variant">Dựa trên mô hình AI Seasonal.</p>
</div>
</div>
<!-- Primary Trend Chart -->
<div class="col-span-12 md:col-span-8 bg-surface-container-lowest border border-outline-variant p-lg rounded-xl shadow-sm">
<div class="flex flex-col md:flex-row md:items-center justify-between gap-md mb-xl">
<h3 class="font-headline-sm text-headline-sm text-on-surface">Biểu đồ xu hướng tổng quát</h3>
<div class="flex bg-surface-container-low p-1 rounded-lg">
<button class="px-md py-sm bg-surface-container-lowest shadow-sm rounded-md font-label-md text-label-md text-primary">Rating</button>
<button class="px-md py-sm hover:bg-surface-container-high transition-colors rounded-md font-label-md text-label-md text-on-surface-variant">Sentiment</button>
<button class="px-md py-sm hover:bg-surface-container-high transition-colors rounded-md font-label-md text-label-md text-on-surface-variant">Volume</button>
</div>
</div>
<div class="relative h-64 w-full flex items-end justify-between px-md">
<!-- Fake Chart Grid Lines -->
<div class="absolute inset-0 flex flex-col justify-between  py-2">
<div class="border-t border-dashed border-outline-variant w-full"></div>
<div class="border-t border-dashed border-outline-variant w-full"></div>
<div class="border-t border-dashed border-outline-variant w-full"></div>
<div class="border-t border-dashed border-outline-variant w-full"></div>
</div>
<!-- Area Chart Visual -->
<div class="absolute inset-0 flex items-end">
<svg class="w-full h-full" preserveaspectratio="none" viewbox="0 0 800 200">
<defs>
<lineargradient id="grad1" x1="0%" x2="0%" y1="0%" y2="100%">
<stop offset="0%" style="stop-color:rgba(16, 185, 129, 0.4);stop-opacity:1"></stop>
<stop offset="100%" style="stop-color:rgba(16, 185, 129, 0);stop-opacity:1"></stop>
</lineargradient>
</defs>
<path d="M0,150 Q100,140 200,160 T400,120 T600,140 T800,90 V200 H0 Z" fill="url(#grad1)"></path>
<path d="M0,150 Q100,140 200,160 T400,120 T600,140 T800,90" fill="none" stroke="#10b981" stroke-width="4"></path>
<circle cx="800" cy="90" fill="#10b981" r="6"></circle>
</svg>
</div>
<!-- Legend Overlay -->
<div class="absolute top-0 right-0 flex gap-md">
<div class="flex items-center gap-xs">
<span class="w-3 h-3 rounded-full bg-primary-container"></span>
<span class="text-xs text-on-surface-variant font-medium">Rating TB</span>
</div>
<div class="flex items-center gap-xs">
<span class="w-3 h-3 rounded-full bg-tertiary-container"></span>
<span class="text-xs text-on-surface-variant font-medium">Chỉ số cảm xúc</span>
</div>
</div>
<!-- Labels -->
<div class="w-full flex justify-between mt-md pt-md border-t border-outline-variant text-xs text-on-surface-variant font-medium">
<span>Tháng 1</span>
<span>Tháng 2</span>
<span>Tháng 3</span>
<span>Tháng 4</span>
<span>Tháng 5</span>
<span>Tháng 6</span>
</div>
</div>
</div>
<!-- AI Predictions -->
<div class="col-span-12">
<div class="emerald-glow bg-primary-container/10 border border-primary-container/30 p-lg rounded-2xl flex items-center gap-lg">
<div class="w-16 h-16 bg-primary-container rounded-full flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-white text-3xl" style="font-variation-settings: 'FILL' 1;">psychology</span>
</div>
<div>
<h4 class="font-headline-sm text-headline-sm text-on-primary-container flex items-center gap-sm">
                            Dự báo AI
                            <span class="bg-primary-container text-white text-[10px] px-sm py-0.5 rounded-full uppercase tracking-widest font-bold">Premium Insight</span>
</h4>
<p class="font-body-md text-body-md text-on-surface mt-xs">
                            "Dựa trên dữ liệu lịch sử và các sự kiện du lịch sắp tới, dự báo <span class="font-bold">Rating sẽ tăng 0.2 điểm</span> trong quý tới nhờ sự cải thiện đáng kể trong dịch vụ lưu trú và phản hồi tích cực từ thị trường nội địa."
                        </p>
</div>
</div>
</div>
<!-- Cyclicality Analysis -->
<div class="col-span-12 bg-surface-container-lowest border border-outline-variant p-lg rounded-xl shadow-sm">
<div class="flex items-center justify-between mb-xl">
<div>
<h3 class="font-headline-sm text-headline-sm text-on-surface">Phân tích chu kỳ (Cyclicality Analysis)</h3>
<p class="text-body-sm text-on-surface-variant">Lượng review biến động theo mùa vụ</p>
</div>
<div class="flex gap-lg">
<div class="text-right">
<p class="text-xs text-on-surface-variant uppercase font-bold tracking-tighter">Tháng cao điểm</p>
<p class="font-sora font-bold text-primary">Tháng 7 &amp; 8</p>
</div>
<div class="text-right border-l border-outline-variant pl-lg">
<p class="text-xs text-on-surface-variant uppercase font-bold tracking-tighter">Thấp điểm</p>
<p class="font-sora font-bold text-error">Tháng 11</p>
</div>
</div>
</div>
<div class="grid grid-cols-12 gap-md h-48 items-end">
<!-- Bar Chart Simulation -->
<div class="col-span-1 bg-surface-container-high rounded-t-lg h-[40%] group relative cursor-help">
<div class="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-on-background text-white text-[10px] px-sm py-1 rounded transition-opacity">120</div>
</div>
<div class="col-span-1 bg-surface-container-high rounded-t-lg h-[35%]"></div>
<div class="col-span-1 bg-surface-container-high rounded-t-lg h-[45%]"></div>
<div class="col-span-1 bg-surface-container-high rounded-t-lg h-[55%]"></div>
<div class="col-span-1 bg-surface-container-high rounded-t-lg h-[65%]"></div>
<div class="col-span-1 bg-surface-container-high rounded-t-lg h-[80%]"></div>
<div class="col-span-1 bg-primary-container rounded-t-lg h-[100%]"></div> <!-- Peak -->
<div class="col-span-1 bg-primary-container rounded-t-lg h-[95%]"></div>
<div class="col-span-1 bg-surface-container-high rounded-t-lg h-[60%]"></div>
<div class="col-span-1 bg-surface-container-high rounded-t-lg h-[40%]"></div>
<div class="col-span-1 bg-error/20 border-t-2 border-error h-[20%]"></div> <!-- Low -->
<div class="col-span-1 bg-surface-container-high rounded-t-lg h-[30%]"></div>
</div>
<div class="grid grid-cols-12 gap-md mt-sm text-center text-[10px] font-bold text-on-surface-variant uppercase">
<span>T1</span><span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span class="text-primary">T7</span><span>T8</span><span>T9</span><span>T10</span><span class="text-error">T11</span><span>T12</span>
</div>
</div>
<!-- Image Section for Context -->
<div class="col-span-12 mt-lg overflow-hidden rounded-2xl h-64 relative">
<img class="w-full h-full object-cover" data-alt="A cinematic, wide-angle shot of a serene Vietnamese mountain landscape at dawn with rice terraces glowing in soft, golden light. The atmosphere is peaceful, professional, and captures the high-end essence of tourism intelligence. The colors are dominated by lush emerald greens and soft atmospheric blues, perfectly matching the UI palette. The composition is clean, modern, and high-fidelity." src="https://lh3.googleusercontent.com/aida-public/AB6AXuBLsozCOdbVh5_wygmu861_0Rb9FlTyayuH56SRY_SgfwoDPbsrW9K0m0-3X8UMRIGxFxnbZmChdoQdFof6J8upiluIT0aSZyvNxe3xtdaG0sdkXcGsqP43tH6MBsRqW3eBJIXMv1mKwWd27R7-CEfRIsfbIKj0vo6IVpUNU_5ZlU4ZNIGxAIMf60heAppcOYFfbhzCtEV2ghBfdXE-mDBLRNycle5FlKytA9xptNurL2oAkaDpJcrnjJGmNtZ2p5G70qgMj8lZtho"/>
<div class="absolute inset-0 bg-gradient-to-r from-on-background/80 to-transparent flex flex-col justify-center px-2xl text-white">
<h3 class="font-headline-md text-headline-md mb-sm">Tầm nhìn chiến lược</h3>
<p class="max-w-md font-body-md text-body-md opacity-90">Hiểu rõ biến động để kiến tạo những trải nghiệm du lịch đẳng cấp và bền vững hơn.</p>
</div>
</div>
</div>`;
