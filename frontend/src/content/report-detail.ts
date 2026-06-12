export const layout = "app";
export const title = "Báo cáo chi tiết";
export const html = `<!-- Content Area -->
<div class="p-lg space-y-lg max-w-[1600px] mx-auto">
<!-- 1. Executive Summary Header -->
<section class="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm">
<div class="flex flex-col lg:flex-row gap-lg items-start lg:items-center">
<div class="flex items-center gap-lg border-r border-outline-variant pr-lg">
<div class="bg-primary/10 p-md rounded-2xl flex flex-col items-center justify-center min-w-[120px]">
<span class="text-primary font-headline-lg text-headline-lg">4.2</span>
<span class="text-on-surface-variant font-label-md uppercase tracking-wider">Overall Score</span>
</div>
<div class="space-y-xs">
<div class="flex items-center gap-xs text-primary font-bold">
<span class="material-symbols-outlined">trending_up</span>
<span class="font-body-md">+12.4%</span>
</div>
<p class="text-on-surface-variant text-body-sm">vs Last Period</p>
</div>
</div>
<div class="flex-1 space-y-sm">
<div class="flex items-center gap-sm">
<span class="material-symbols-outlined text-primary-container" style="font-variation-settings: 'FILL' 1;">auto_awesome</span>
<h2 class="font-headline-sm text-headline-sm">AI-Generated Executive Summary</h2>
</div>
<p class="text-on-surface-variant text-body-md leading-relaxed">
                            Positive guest sentiment has surged this quarter, primarily driven by exceptional <span class="text-primary font-semibold">Service Desk</span> interactions and improved <span class="text-primary font-semibold">Cleanliness</span> protocols. However, a persistent bottleneck in <span class="text-error font-semibold">Check-in times</span> during peak Friday arrivals is capping the overall rating. Guest feedback suggests that staff warmth is high, but technical delays in room assignment are the primary pain point.
                        </p>
</div>
</div>
</section>
<!-- Main Bento Grid -->
<div class="bento-grid">
<!-- 2. Performance Trends (Large Graph) -->
<div class="col-span-12 lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm">
<div class="flex justify-between items-center mb-xl">
<h3 class="font-headline-sm text-headline-sm">Performance Trends</h3>
<div class="flex gap-md">
<div class="flex items-center gap-xs">
<span class="w-3 h-3 rounded-full bg-primary"></span>
<span class="text-label-md text-on-surface-variant">Rating</span>
</div>
<div class="flex items-center gap-xs">
<span class="w-3 h-3 rounded-full bg-tertiary"></span>
<span class="text-label-md text-on-surface-variant">Volume</span>
</div>
</div>
</div>
<div class="h-[300px] w-full relative flex items-end justify-between gap-sm px-md pb-lg">
<!-- Simulated Chart Content -->
<div class="absolute inset-0 flex flex-col justify-between py-lg  opacity-20">
<div class="border-t border-outline w-full"></div>
<div class="border-t border-outline w-full"></div>
<div class="border-t border-outline w-full"></div>
<div class="border-t border-outline w-full"></div>
</div>
<!-- Simple visual bars to represent data -->
<div class="w-12 bg-surface-container-high rounded-t-lg h-[60%] relative group">
<div class="absolute -top-8 left-1/2 -translate-x-1/2 text-xs font-bold opacity-0 group-hover:opacity-100">4.0</div>
<div class="w-2 h-2 bg-primary absolute top-2 left-1/2 -translate-x-1/2 rounded-full"></div>
</div>
<div class="w-12 bg-surface-container-high rounded-t-lg h-[45%] relative group">
<div class="w-2 h-2 bg-primary absolute top-4 left-1/2 -translate-x-1/2 rounded-full"></div>
</div>
<div class="w-12 bg-surface-container-high rounded-t-lg h-[80%] relative group">
<div class="w-2 h-2 bg-primary absolute top-1 left-1/2 -translate-x-1/2 rounded-full"></div>
</div>
<div class="w-12 bg-surface-container-high rounded-t-lg h-[65%] relative group">
<div class="w-2 h-2 bg-primary absolute top-3 left-1/2 -translate-x-1/2 rounded-full"></div>
</div>
<div class="w-12 bg-surface-container-high rounded-t-lg h-[90%] relative group">
<div class="w-2 h-2 bg-primary absolute top-0 left-1/2 -translate-x-1/2 rounded-full"></div>
</div>
<div class="w-12 bg-surface-container-high rounded-t-lg h-[75%] relative group">
<div class="w-2 h-2 bg-primary absolute top-2 left-1/2 -translate-x-1/2 rounded-full"></div>
</div>
</div>
<div class="flex justify-between px-md mt-sm text-label-md text-on-surface-variant font-medium">
<span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span>
</div>
</div>
<!-- 5. Critical Action Areas -->
<div class="col-span-12 lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm">
<h3 class="font-headline-sm text-headline-sm mb-lg">Critical Action Areas</h3>
<div class="space-y-md">
<div class="p-md bg-error-container/20 border-l-4 border-error rounded-r-lg space-y-xs">
<div class="flex justify-between items-center">
<span class="font-label-md text-error font-bold uppercase">Critical</span>
<span class="text-xs text-on-surface-variant">-0.4 Impact</span>
</div>
<h4 class="font-headline-sm text-[16px]">Check-in Delays</h4>
<p class="text-body-sm text-on-surface-variant">Average wait time peaked at 24 minutes last weekend.</p>
</div>
<div class="p-md bg-orange-100/30 border-l-4 border-orange-500 rounded-r-lg space-y-xs">
<div class="flex justify-between items-center">
<span class="font-label-md text-orange-600 font-bold uppercase">Moderate</span>
<span class="text-xs text-on-surface-variant">-0.2 Impact</span>
</div>
<h4 class="font-headline-sm text-[16px]">AC Noise Level</h4>
<p class="text-body-sm text-on-surface-variant">Recurring complaints in East Wing rooms (301-315).</p>
</div>
<div class="p-md bg-surface-container-low border-l-4 border-outline rounded-r-lg space-y-xs">
<div class="flex justify-between items-center">
<span class="font-label-md text-on-surface font-bold uppercase">Improvement</span>
<span class="text-xs text-on-surface-variant">-0.1 Impact</span>
</div>
<h4 class="font-headline-sm text-[16px]">Breakfast Variety</h4>
<p class="text-body-sm text-on-surface-variant">Vegan options requested in 15% of recent reviews.</p>
</div>
</div>
<button class="w-full mt-lg text-primary font-label-md py-sm border border-primary/20 rounded-lg hover:bg-primary/5 transition-colors">
                        View All Opportunities
                    </button>
</div>
<!-- 3. Sentiment Deep Dive -->
<div class="col-span-12 lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm">
<h3 class="font-headline-sm text-headline-sm mb-lg">Sentiment Deep Dive</h3>
<div class="space-y-lg">
<!-- Category Row -->
<div class="space-y-xs">
<div class="flex justify-between text-label-md">
<span class="font-bold">Room Quality</span>
<span class="text-on-surface-variant">88% Positive</span>
</div>
<div class="h-2 w-full flex rounded-full overflow-hidden">
<div class="h-full bg-primary-container" style="width: 75%"></div>
<div class="h-full bg-surface-container-highest" style="width: 15%"></div>
<div class="h-full bg-error" style="width: 10%"></div>
</div>
</div>
<div class="space-y-xs">
<div class="flex justify-between text-label-md">
<span class="font-bold">Service &amp; Staff</span>
<span class="text-on-surface-variant">92% Positive</span>
</div>
<div class="h-2 w-full flex rounded-full overflow-hidden">
<div class="h-full bg-primary-container" style="width: 85%"></div>
<div class="h-full bg-surface-container-highest" style="width: 10%"></div>
<div class="h-full bg-error" style="width: 5%"></div>
</div>
</div>
<div class="space-y-xs">
<div class="flex justify-between text-label-md">
<span class="font-bold">Food &amp; Beverage</span>
<span class="text-on-surface-variant">64% Positive</span>
</div>
<div class="h-2 w-full flex rounded-full overflow-hidden">
<div class="h-full bg-primary-container" style="width: 50%"></div>
<div class="h-full bg-surface-container-highest" style="width: 25%"></div>
<div class="h-full bg-error" style="width: 25%"></div>
</div>
</div>
<div class="space-y-xs">
<div class="flex justify-between text-label-md">
<span class="font-bold">Cleanliness</span>
<span class="text-on-surface-variant">95% Positive</span>
</div>
<div class="h-2 w-full flex rounded-full overflow-hidden">
<div class="h-full bg-primary-container" style="width: 90%"></div>
<div class="h-full bg-surface-container-highest" style="width: 3%"></div>
<div class="h-full bg-error" style="width: 7%"></div>
</div>
</div>
</div>
<div class="flex justify-center gap-lg mt-xl">
<div class="flex items-center gap-xs">
<span class="w-3 h-3 rounded-full bg-primary-container"></span>
<span class="text-xs text-on-surface-variant">Positive</span>
</div>
<div class="flex items-center gap-xs">
<span class="w-3 h-3 rounded-full bg-surface-container-highest"></span>
<span class="text-xs text-on-surface-variant">Neutral</span>
</div>
<div class="flex items-center gap-xs">
<span class="w-3 h-3 rounded-full bg-error"></span>
<span class="text-xs text-on-surface-variant">Negative</span>
</div>
</div>
</div>
<!-- 4. AI Topic Cloud -->
<div class="col-span-12 lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm">
<div class="flex justify-between items-center mb-lg">
<h3 class="font-headline-sm text-headline-sm">Trending Topics</h3>
<span class="material-symbols-outlined text-primary">filter_list</span>
</div>
<div class="flex flex-wrap gap-md justify-center items-center h-full max-h-[250px] overflow-hidden content-center">
<span class="px-md py-xs bg-primary/10 text-primary rounded-full font-headline-sm text-[22px] font-bold">Hospitality</span>
<span class="px-md py-xs bg-surface-container-low text-on-surface-variant rounded-full text-body-md">Parking Fee</span>
<span class="px-md py-xs bg-error/10 text-error rounded-full font-headline-sm text-[18px]">Wait Time</span>
<span class="px-md py-xs bg-primary/10 text-primary rounded-full text-body-lg font-semibold">City View</span>
<span class="px-md py-xs bg-surface-container-low text-on-surface-variant rounded-full text-body-sm">Wi-Fi Speed</span>
<span class="px-md py-xs bg-primary/10 text-primary rounded-full font-headline-sm text-[26px] font-extrabold">Service</span>
<span class="px-md py-xs bg-error/10 text-error rounded-full text-body-lg">HVAC Noise</span>
<span class="px-md py-xs bg-primary/10 text-primary rounded-full text-body-sm">Pool Area</span>
<span class="px-md py-xs bg-surface-container-low text-on-surface-variant rounded-full text-body-md">Concierge</span>
<span class="px-md py-xs bg-primary/10 text-primary rounded-full text-body-lg font-bold">Bed Comfort</span>
</div>
</div>
<!-- 6. Detailed Data Table -->
<div class="col-span-12 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
<div class="p-lg border-b border-outline-variant flex justify-between items-center">
<h3 class="font-headline-sm text-headline-sm">Significant Review Contributions</h3>
<div class="flex gap-md">
<button class="flex items-center gap-xs text-label-md px-md py-xs border border-outline-variant rounded-lg hover:bg-surface-container transition-colors">
<span class="material-symbols-outlined text-sm">filter_alt</span>
                                All Sources
                            </button>
<button class="flex items-center gap-xs text-label-md px-md py-xs border border-outline-variant rounded-lg hover:bg-surface-container transition-colors">
<span class="material-symbols-outlined text-sm">sort</span>
                                Impact
                            </button>
</div>
</div>
<div class="overflow-x-auto">
<table class="w-full text-left">
<thead class="bg-surface-container-low">
<tr>
<th class="px-lg py-md font-label-md text-on-surface-variant">Guest &amp; Source</th>
<th class="px-lg py-md font-label-md text-on-surface-variant">Rating</th>
<th class="px-lg py-md font-label-md text-on-surface-variant">Date</th>
<th class="px-lg py-md font-label-md text-on-surface-variant">AI Sentiment Analysis</th>
<th class="px-lg py-md font-label-md text-on-surface-variant text-right">Action</th>
</tr>
</thead>
<tbody class="divide-y divide-outline-variant">
<tr class="hover:bg-surface-container-low/50 transition-colors">
<td class="px-lg py-lg">
<div class="flex items-center gap-md">
<div class="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center font-bold text-primary">MS</div>
<div>
<p class="font-label-md">Marcus Sorensen</p>
<div class="flex items-center gap-xs text-xs text-on-surface-variant">
<span class="material-symbols-outlined text-sm">star</span> Google Maps
                                                </div>
</div>
</div>
</td>
<td class="px-lg py-lg">
<div class="flex text-amber-400">
<span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">star</span>
</div>
</td>
<td class="px-lg py-lg font-body-sm">Oct 12, 2023</td>
<td class="px-lg py-lg">
<div class="flex items-start gap-md">
<span class="px-md py-xs bg-primary/10 text-primary text-xs font-bold rounded uppercase mt-1">Positive</span>
<p class="text-body-sm text-on-surface-variant line-clamp-2">"Praised the front desk efficiency and modern room decor. Mentioned the 'seamless' mobile check-in experience as a major highlight."</p>
</div>
</td>
<td class="px-lg py-lg text-right">
<button class="text-primary hover:underline font-label-md">Analyze</button>
</td>
</tr>
<tr class="hover:bg-surface-container-low/50 transition-colors">
<td class="px-lg py-lg">
<div class="flex items-center gap-md">
<div class="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center font-bold text-secondary">JL</div>
<div>
<p class="font-label-md">Jenna Lopez</p>
<div class="flex items-center gap-xs text-xs text-on-surface-variant">
<span class="material-symbols-outlined text-sm">flight</span> TripAdvisor
                                                </div>
</div>
</div>
</td>
<td class="px-lg py-lg">
<div class="flex text-amber-400">
<span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined">star</span>
<span class="material-symbols-outlined">star</span>
<span class="material-symbols-outlined">star</span>
</div>
</td>
<td class="px-lg py-lg font-body-sm">Oct 10, 2023</td>
<td class="px-lg py-lg">
<div class="flex items-start gap-md">
<span class="px-md py-xs bg-error/10 text-error text-xs font-bold rounded uppercase mt-1">Negative</span>
<p class="text-body-sm text-on-surface-variant line-clamp-2">"High frustration with wait times at the bar. AI identifies 'Staffing Levels' as the core cause of the 2-star rating."</p>
</div>
</td>
<td class="px-lg py-lg text-right">
<button class="text-primary hover:underline font-label-md">Analyze</button>
</td>
</tr>
<tr class="hover:bg-surface-container-low/50 transition-colors">
<td class="px-lg py-lg">
<div class="flex items-center gap-md">
<div class="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center font-bold text-tertiary">DK</div>
<div>
<p class="font-label-md">David Kim</p>
<div class="flex items-center gap-xs text-xs text-on-surface-variant">
<span class="material-symbols-outlined text-sm">hotel</span> Booking.com
                                                </div>
</div>
</div>
</td>
<td class="px-lg py-lg">
<div class="flex text-amber-400">
<span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined">star</span>
</div>
</td>
<td class="px-lg py-lg font-body-sm">Oct 09, 2023</td>
<td class="px-lg py-lg">
<div class="flex items-start gap-md">
<span class="px-md py-xs bg-surface-container-highest text-on-secondary-fixed-variant text-xs font-bold rounded uppercase mt-1">Neutral</span>
<p class="text-body-sm text-on-surface-variant line-clamp-2">"Mixed feedback on breakfast variety. Praised the location but felt the 'value for money' was only average compared to nearby options."</p>
</div>
</td>
<td class="px-lg py-lg text-right">
<button class="text-primary hover:underline font-label-md">Analyze</button>
</td>
</tr>
</tbody>
</table>
</div>
<div class="p-lg bg-surface-container-low flex justify-between items-center border-t border-outline-variant">
<span class="text-body-sm text-on-surface-variant">Showing 3 of 152 reviews</span>
<div class="flex gap-xs">
<button class="p-xs rounded hover:bg-surface-container transition-colors"><span class="material-symbols-outlined">chevron_left</span></button>
<button class="w-8 h-8 flex items-center justify-center bg-primary text-on-primary rounded font-label-md">1</button>
<button class="w-8 h-8 flex items-center justify-center hover:bg-surface-container rounded font-label-md">2</button>
<button class="w-8 h-8 flex items-center justify-center hover:bg-surface-container rounded font-label-md">3</button>
<button class="p-xs rounded hover:bg-surface-container transition-colors"><span class="material-symbols-outlined">chevron_right</span></button>
</div>
</div>
</div>
</div>
</div>`;
