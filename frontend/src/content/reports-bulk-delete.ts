export const layout = "app";
export const title = "Xóa hàng loạt";
export const html = `<!-- Page Content -->
<div class="p-gutter max-w-[1400px] mx-auto">
<!-- Page Title & Header Actions -->
<div class="flex flex-col md:flex-row md:items-end justify-between gap-lg mb-xl">
<div>
<nav class="flex items-center gap-xs text-on-surface-variant mb-xs">
<span class="text-body-sm">Phân tích thị trường</span>
<span class="material-symbols-outlined text-[16px]" data-icon="chevron_right">chevron_right</span>
<span class="text-body-sm text-primary font-medium">Lịch sử báo cáo</span>
</nav>
<h2 class="font-headline-lg text-headline-lg text-on-surface">Lịch sử báo cáo</h2>
<p class="text-on-surface-variant mt-xs">Quản lý và theo dõi các báo cáo du lịch đã được tạo bởi AI.</p>
</div>
<button class="flex items-center gap-sm border border-primary text-primary px-lg py-md rounded-lg font-semibold hover:bg-primary/5 active:scale-[0.98] transition-all"><span class="material-symbols-outlined" data-icon="ios_share">ios_share</span>Xuất hàng loạt</button><button class="flex items-center gap-sm bg-primary-container text-on-primary-container px-lg py-md rounded-lg font-semibold shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all">
<span class="material-symbols-outlined" data-icon="add" style="font-variation-settings: 'FILL' 1;">add</span>
                    Tạo báo cáo mới
                </button>
</div>
<!-- Bento Filter Bar -->
<div class="grid grid-cols-12 gap-lg mb-xl">
<!-- Search Box -->
<div class="col-span-12 lg:col-span-4 bg-surface-container-lowest border border-outline-variant p-md rounded-xl shadow-sm">
<label class="block font-label-md text-label-md text-on-secondary-fixed-variant mb-sm">Tìm kiếm báo cáo</label>
<div class="relative">
<span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline" data-icon="search">search</span>
<input class="w-full pl-10 pr-md py-sm bg-surface-bright border border-outline-variant rounded-lg text-body-md focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" placeholder="Nhập tên báo cáo..." type="text"/>
</div>
</div>
<!-- Report Type Filter -->
<div class="col-span-12 md:col-span-6 lg:col-span-4 bg-surface-container-lowest border border-outline-variant p-md rounded-xl shadow-sm">
<label class="block font-label-md text-label-md text-on-secondary-fixed-variant mb-sm">Loại báo cáo</label>
<select class="w-full py-sm px-md bg-surface-bright border border-outline-variant rounded-lg text-body-md focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none appearance-none cursor-pointer">
<option>Tất cả</option>
<option>Báo cáo tổng quan</option>
<option>Báo cáo đối thủ</option>
<option>Phân tích AI</option>
</select>
</div>
<!-- Time Range Filter -->
<div class="col-span-12 md:col-span-6 lg:col-span-4 bg-surface-container-lowest border border-outline-variant p-md rounded-xl shadow-sm">
<label class="block font-label-md text-label-md text-on-secondary-fixed-variant mb-sm">Khoảng thời gian</label>
<div class="flex gap-sm">
<select class="flex-1 py-sm px-md bg-surface-bright border border-outline-variant rounded-lg text-body-md focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none appearance-none cursor-pointer">
<option>7 ngày qua</option>
<option selected="">30 ngày qua</option>
<option>Tùy chỉnh</option>
</select>
<button class="px-md py-sm bg-surface-container-low text-on-surface rounded-lg border border-outline-variant hover:bg-surface-container-high transition-colors">
<span class="material-symbols-outlined align-middle" data-icon="calendar_month">calendar_month</span>
</button>
</div>
</div>
</div>
<!-- Reports Table Container -->
<div class="mb-md p-md bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-between animate-pulse"><div class="flex items-center gap-md"><span class="material-symbols-outlined text-primary" data-icon="check_circle">check_circle</span><span class="font-medium text-on-surface">Đã chọn <span class="text-primary font-bold">2</span> báo cáo</span></div><button class="text-primary font-bold hover:underline flex items-center gap-xs"><span class="material-symbols-outlined text-[18px]" data-icon="download">download</span>Tải xuống ngay</button><button class="text-error font-bold hover:underline flex items-center gap-xs ml-lg"><span class="material-symbols-outlined text-[18px]" data-icon="delete_outline">delete_outline</span>Xóa mục đã chọn</button></div><div class="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden mb-lg">
<div class="overflow-x-auto">
<table class="w-full text-left border-collapse">
<thead>
<tr class="bg-surface-container-low border-b border-outline-variant">
<th class="py-lg px-lg font-label-md text-label-md text-on-surface-variant"><div class="inline-flex items-center mr-md"><input class="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/20 cursor-pointer" type="checkbox"/></div>TÊN BÁO CÁO</th>
<th class="py-lg px-md font-label-md text-label-md text-on-surface-variant">LOẠI BÁO CÁO</th>
<th class="py-lg px-md font-label-md text-label-md text-on-surface-variant">NGÀY TẠO</th>
<th class="py-lg px-md font-label-md text-label-md text-on-surface-variant">NGƯỜI TẠO</th>
<th class="py-lg px-md font-label-md text-label-md text-on-surface-variant">TRẠNG THÁI</th>
<th class="py-lg px-lg font-label-md text-label-md text-on-surface-variant text-right">HÀNH ĐỘNG</th>
</tr>
</thead>
<tbody class="divide-y divide-outline-variant/30">
<!-- Row 1 -->
<tr class="hover:bg-surface-container-low/50 transition-colors group">
<td class="py-lg px-lg">
<div class="flex items-center gap-md"><div class="flex items-center"><input class="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/20 cursor-pointer mr-md" type="checkbox"/></div>
<div class="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
<span class="material-symbols-outlined" data-icon="description">description</span>
</div>
<div>
<div class="font-semibold text-on-surface">Báo cáo tháng 10 - Resort Da Nang</div>
<div class="text-body-sm text-on-surface-variant">ID: REP-2023-0102</div>
</div>
</div>
</td>
<td class="py-lg px-md">
<span class="px-sm py-1 bg-tertiary-fixed text-on-tertiary-fixed-variant rounded-full text-[12px] font-bold uppercase tracking-wider">Phân tích AI</span>
</td>
<td class="py-lg px-md text-body-md text-on-surface-variant">24/10/2023</td>
<td class="py-lg px-md">
<div class="flex items-center gap-sm">
<img alt="Creator" class="w-6 h-6 rounded-full object-cover" data-alt="Close-up portrait of a young professional woman with a confident look, dressed in modern business casual attire. High-end soft lighting illuminates her face against a minimalist gray background, emphasizing a clean and high-tech feel." src="https://lh3.googleusercontent.com/aida-public/AB6AXuDxjg2YFVqgUazlk04VPsFOlPZqwzaAHh9p6harEB3wBzl_3UxXxoDqOPabjjm9BQnBOOuYAqaujBkAXZegfyYljgdh7iMXfgHtloyi1DkquCt3pvBXcu375cczobX4kpSoL21ODy5u5rpdEwbp5r-iM9Fj4mLYpPZLDgPbDWZv_BqQTsHqxJEQuUVCYg5AufsKJskP6PeE45BXKVn6Str2Nc0tE1JEmgdkucp0knHYf9eu3-_crZcDng5Opeor1hfdkc6PQaD_x_M"/>
<span class="text-body-md">Trần An</span>
</div>
</td>
<td class="py-lg px-md">
<span class="inline-flex items-center gap-1 text-primary font-semibold">
<span class="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                                        Hoàn thành
                                    </span>
</td>
<td class="py-lg px-lg text-right">
<div class="flex items-center justify-end gap-sm opacity-0 group-hover:opacity-100 transition-opacity">
<button class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors" title="Xem chi tiết">
<span class="material-symbols-outlined" data-icon="visibility">visibility</span>
</button>
<button class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors" title="Tải về">
<span class="material-symbols-outlined" data-icon="download">download</span>
</button>
<button class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors" title="Chia sẻ">
<span class="material-symbols-outlined" data-icon="share">share</span>
</button>
</div>
</td>
</tr>
<!-- Row 2 -->
<tr class="hover:bg-surface-container-low/50 transition-colors group">
<td class="py-lg px-lg">
<div class="flex items-center gap-md"><div class="flex items-center"><input class="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/20 cursor-pointer mr-md" type="checkbox"/></div>
<div class="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center text-secondary">
<span class="material-symbols-outlined" data-icon="compare">compare</span>
</div>
<div>
<div class="font-semibold text-on-surface">Đối thủ cạnh tranh - Sapa Hills</div>
<div class="text-body-sm text-on-surface-variant">ID: REP-2023-0098</div>
</div>
</div>
</td>
<td class="py-lg px-md">
<span class="px-sm py-1 bg-secondary-fixed text-on-secondary-fixed-variant rounded-full text-[12px] font-bold uppercase tracking-wider">Đối thủ</span>
</td>
<td class="py-lg px-md text-body-md text-on-surface-variant">22/10/2023</td>
<td class="py-lg px-md">
<div class="flex items-center gap-sm">
<div class="w-6 h-6 rounded-full bg-surface-container-high flex items-center justify-center text-[10px] font-bold">NV</div>
<span class="text-body-md">Nam Việt</span>
</div>
</td>
<td class="py-lg px-md">
<span class="inline-flex items-center gap-1 text-on-surface-variant font-semibold">
<span class="w-2 h-2 rounded-full bg-outline-variant"></span>
                                        Đang xử lý
                                    </span>
</td>
<td class="py-lg px-lg text-right">
<div class="flex items-center justify-end gap-sm opacity-0 group-hover:opacity-100 transition-opacity">
<button class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors:opacity-50" title="Xem chi tiết">
<span class="material-symbols-outlined" data-icon="visibility">visibility</span>
</button>
<button class="p-2 hover:bg-error-container/20 rounded-lg text-error transition-colors" title="Hủy">
<span class="material-symbols-outlined" data-icon="close">close</span>
</button>
</div>
</td>
</tr>
<!-- Row 3 -->
<tr class="hover:bg-surface-container-low/50 transition-colors group">
<td class="py-lg px-lg">
<div class="flex items-center gap-md"><div class="flex items-center"><input class="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/20 cursor-pointer mr-md" type="checkbox"/></div>
<div class="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
<span class="material-symbols-outlined" data-icon="analytics">analytics</span>
</div>
<div>
<div class="font-semibold text-on-surface">Báo cáo cảm xúc - Phú Quốc 2023</div>
<div class="text-body-sm text-on-surface-variant">ID: REP-2023-0095</div>
</div>
</div>
</td>
<td class="py-lg px-md">
<span class="px-sm py-1 bg-surface-container-highest text-on-tertiary-container rounded-full text-[12px] font-bold uppercase tracking-wider">Tổng quan</span>
</td>
<td class="py-lg px-md text-body-md text-on-surface-variant">18/10/2023</td>
<td class="py-lg px-md">
<div class="flex items-center gap-sm">
<img alt="Creator" class="w-6 h-6 rounded-full object-cover" data-alt="A portrait of a male data scientist working in a modern, brightly lit office environment. He is looking at the camera with a confident and professional demeanor. The background features blurred glass walls and green indoor plants, signaling a fresh, corporate-modern aesthetic." src="https://lh3.googleusercontent.com/aida-public/AB6AXuB7IXBtHbDYF6GMq5VJ-l0u94Pl60IzRn47vzSGwgzMODveKtNb2oV76pxizF0RUc1D1QsdAbcKUjzjY9R7EJdpSgEE0N69C2rTcJVMFWGxW3vX1Y4MfmITWxhAPFu-YdcugFALYafG307jxojk_O8dWTZp_FWopa5lC6-5RcGFvCJT48CQk4fDzGF9VHOtZbcxzUPbxdQ6_2edePhHZkoq8BeK2OT3AqVYP8ey5v5JE4TGBOtDqZGdhnIb7W-mswSr-1Cx6kM6wAc"/>
<span class="text-body-md">Quản trị viên</span>
</div>
</td>
<td class="py-lg px-md">
<span class="inline-flex items-center gap-1 text-primary font-semibold">
<span class="w-2 h-2 rounded-full bg-primary"></span>
                                        Hoàn thành
                                    </span>
</td>
<td class="py-lg px-lg text-right">
<div class="flex items-center justify-end gap-sm opacity-0 group-hover:opacity-100 transition-opacity">
<button class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors" title="Xem chi tiết">
<span class="material-symbols-outlined" data-icon="visibility">visibility</span>
</button>
<button class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors" title="Tải về">
<span class="material-symbols-outlined" data-icon="download">download</span>
</button>
<button class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors" title="Chia sẻ">
<span class="material-symbols-outlined" data-icon="share">share</span>
</button>
</div>
</td>
</tr>
<!-- Row 4 -->
<tr class="hover:bg-surface-container-low/50 transition-colors group">
<td class="py-lg px-lg">
<div class="flex items-center gap-md"><div class="flex items-center"><input class="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/20 cursor-pointer mr-md" type="checkbox"/></div>
<div class="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
<span class="material-symbols-outlined" data-icon="description">description</span>
</div>
<div>
<div class="font-semibold text-on-surface">Phân tích phản hồi khách hàng - Da Lat</div>
<div class="text-body-sm text-on-surface-variant">ID: REP-2023-0092</div>
</div>
</div>
</td>
<td class="py-lg px-md">
<span class="px-sm py-1 bg-tertiary-fixed text-on-tertiary-fixed-variant rounded-full text-[12px] font-bold uppercase tracking-wider">Phân tích AI</span>
</td>
<td class="py-lg px-md text-body-md text-on-surface-variant">15/10/2023</td>
<td class="py-lg px-md">
<div class="flex items-center gap-sm">
<img alt="Creator" class="w-6 h-6 rounded-full object-cover" data-alt="Professional female corporate identity portrait, wearing a light-toned blazer in a bright, modern studio. The lighting is diffused and professional, creating an approachable and expert appearance in line with high-tier SaaS platform aesthetics." src="https://lh3.googleusercontent.com/aida-public/AB6AXuDDFv9IC9yMariJ9-yetoyW5eSL2T5lJ-rGobgG7k35Vq9t9nt08u6kH6PPMN8SSLktiL4wTW_7ZCvQCYLfrFUZ-97JHq4iJ8lodJ8NWIPMh46z7LqQl5g2srVKTJnzOQp7xQR16rgcCFlugN4QUbeYBkDZdO_MpIGtCugorKcCvcR0hwA77Ln7rVDL5plp8LI36qPZQeHKjHAeJ6y_nDconXV2qbORN8P8Owo6pIxHHD_cGRQr8V_IoBEycleYs5stu_3Qd7RyHNg"/>
<span class="text-body-md">Trần An</span>
</div>
</td>
<td class="py-lg px-md">
<span class="inline-flex items-center gap-1 text-primary font-semibold">
<span class="w-2 h-2 rounded-full bg-primary"></span>
                                        Hoàn thành
                                    </span>
</td>
<td class="py-lg px-lg text-right">
<div class="flex items-center justify-end gap-sm opacity-0 group-hover:opacity-100 transition-opacity">
<button class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors" title="Xem chi tiết">
<span class="material-symbols-outlined" data-icon="visibility">visibility</span>
</button>
<button class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors" title="Tải về">
<span class="material-symbols-outlined" data-icon="download">download</span>
</button>
<button class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors" title="Chia sẻ">
<span class="material-symbols-outlined" data-icon="share">share</span>
</button>
</div>
</td>
</tr>
<!-- Row 5 -->
<tr class="hover:bg-surface-container-low/50 transition-colors group">
<td class="py-lg px-lg">
<div class="flex items-center gap-md"><div class="flex items-center"><input class="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/20 cursor-pointer mr-md" type="checkbox"/></div>
<div class="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center text-secondary">
<span class="material-symbols-outlined" data-icon="compare">compare</span>
</div>
<div>
<div class="font-semibold text-on-surface">Benchmark Group - Central Coast</div>
<div class="text-body-sm text-on-surface-variant">ID: REP-2023-0089</div>
</div>
</div>
</td>
<td class="py-lg px-md">
<span class="px-sm py-1 bg-secondary-fixed text-on-secondary-fixed-variant rounded-full text-[12px] font-bold uppercase tracking-wider">Đối thủ</span>
</td>
<td class="py-lg px-md text-body-md text-on-surface-variant">10/10/2023</td>
<td class="py-lg px-md">
<div class="flex items-center gap-sm">
<div class="w-6 h-6 rounded-full bg-surface-container-high flex items-center justify-center text-[10px] font-bold">NV</div>
<span class="text-body-md">Nam Việt</span>
</div>
</td>
<td class="py-lg px-md">
<span class="inline-flex items-center gap-1 text-primary font-semibold">
<span class="w-2 h-2 rounded-full bg-primary"></span>
                                        Hoàn thành
                                    </span>
</td>
<td class="py-lg px-lg text-right">
<div class="flex items-center justify-end gap-sm opacity-0 group-hover:opacity-100 transition-opacity">
<button class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors" title="Xem chi tiết">
<span class="material-symbols-outlined" data-icon="visibility">visibility</span>
</button>
<button class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors" title="Tải về">
<span class="material-symbols-outlined" data-icon="download">download</span>
</button>
<button class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors" title="Chia sẻ">
<span class="material-symbols-outlined" data-icon="share">share</span>
</button>
</div>
</td>
</tr>
</tbody>
</table>
</div>
<!-- Pagination -->
<div class="px-lg py-md bg-surface-container-low flex flex-col md:flex-row items-center justify-between gap-md border-t border-outline-variant">
<div class="text-body-sm text-on-surface-variant">
                        Hiển thị <span class="font-bold text-on-surface">1 - 5</span> trong số <span class="font-bold text-on-surface">42</span> báo cáo
                    </div>
<div class="flex items-center gap-sm">
<button class="w-8 h-8 flex items-center justify-center rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-high transition-colors:opacity-50">
<span class="material-symbols-outlined text-[18px]" data-icon="chevron_left">chevron_left</span>
</button>
<button class="w-8 h-8 flex items-center justify-center rounded-lg bg-primary text-on-primary font-bold text-body-sm">1</button>
<button class="w-8 h-8 flex items-center justify-center rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-high transition-colors text-body-sm">2</button>
<button class="w-8 h-8 flex items-center justify-center rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-high transition-colors text-body-sm">3</button>
<span class="text-on-surface-variant px-1">...</span>
<button class="w-8 h-8 flex items-center justify-center rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-high transition-colors text-body-sm">9</button>
<button class="w-8 h-8 flex items-center justify-center rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-high transition-colors">
<span class="material-symbols-outlined text-[18px]" data-icon="chevron_right">chevron_right</span>
</button>
</div>
</div>
</div>
<!-- Dashboard Summary Widgets (Optional but enhances high-end feel) -->
<div class="grid grid-cols-1 md:grid-cols-3 gap-lg mt-xl">
<div class="bg-white p-lg rounded-xl border border-outline-variant shadow-sm flex items-center gap-lg">
<div class="w-12 h-12 rounded-full bg-emerald-50 text-primary flex items-center justify-center">
<span class="material-symbols-outlined text-[28px]" data-icon="task_alt">task_alt</span>
</div>
<div>
<div class="text-display-lg text-primary font-bold leading-none">38</div>
<div class="text-body-sm text-on-surface-variant font-medium">Báo cáo hoàn tất</div>
</div>
</div>
<div class="bg-white p-lg rounded-xl border border-outline-variant shadow-sm flex items-center gap-lg">
<div class="w-12 h-12 rounded-full bg-blue-50 text-tertiary flex items-center justify-center">
<span class="material-symbols-outlined text-[28px]" data-icon="sync">sync</span>
</div>
<div>
<div class="text-display-lg text-tertiary font-bold leading-none">04</div>
<div class="text-body-sm text-on-surface-variant font-medium">Đang xử lý</div>
</div>
</div>
<div class="bg-white p-lg rounded-xl border border-outline-variant shadow-sm flex items-center gap-lg">
<div class="w-12 h-12 rounded-full bg-purple-50 text-secondary flex items-center justify-center">
<span class="material-symbols-outlined text-[28px]" data-icon="auto_awesome">auto_awesome</span>
</div>
<div>
<div class="text-display-lg text-secondary font-bold leading-none">AI</div>
<div class="text-body-sm text-on-surface-variant font-medium">Nhận định đã tạo</div>
</div>
</div>
</div>
</div>`;
