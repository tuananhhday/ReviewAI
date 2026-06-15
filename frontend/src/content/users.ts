import { BRAND_FOOTER_WORDMARK_HTML } from '@/lib/brand';

export const layout = "app";
export const title = "Quản lý người dùng";
export const html = `<div class="p-lg space-y-lg">
<!-- Page Header -->
<div class="flex flex-col md:flex-row md:items-end justify-between gap-md">
<div>
<h2 class="font-headline-lg text-headline-lg text-on-surface">Quản lý người dùng</h2>
<p class="text-body-md text-on-surface-variant mt-1">Quản lý thành viên trong nhóm, phân quyền và lời mời truy cập hệ thống.</p>
</div>
<button class="flex items-center gap-2 bg-primary-container text-on-primary-container px-lg py-3 rounded-lg font-label-md hover:opacity-90 active:scale-95 transition-all shadow-md">
<span class="material-symbols-outlined">person_add</span>
<span>Thêm người dùng</span>
</button>
</div>
<!-- Metrics Summary Bar -->
<div class="grid grid-cols-1 md:grid-cols-3 gap-lg">
<div class="bg-surface-container-lowest border border-outline-variant p-lg rounded-xl flex items-center gap-lg shadow-sm">
<div class="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
<span class="material-symbols-outlined text-primary text-[32px]">group</span>
</div>
<div>
<p class="text-body-sm text-on-surface-variant">Tổng số thành viên</p>
<p class="text-headline-md font-bold">12</p>
</div>
</div>
<div class="bg-surface-container-lowest border border-outline-variant p-lg rounded-xl flex items-center gap-lg shadow-sm">
<div class="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
<span class="material-symbols-outlined text-[#10b981] text-[32px]">check_circle</span>
</div>
<div>
<p class="text-body-sm text-on-surface-variant">Đang hoạt động</p>
<p class="text-headline-md font-bold text-[#10b981]">10</p>
</div>
</div>
<div class="bg-surface-container-lowest border border-outline-variant p-lg rounded-xl flex items-center gap-lg shadow-sm">
<div class="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
<span class="material-symbols-outlined text-amber-600 text-[32px]">pending</span>
</div>
<div>
<p class="text-body-sm text-on-surface-variant">Lời mời chờ</p>
<p class="text-headline-md font-bold text-amber-600">02</p>
</div>
</div>
</div>
<!-- Filter and Table Section -->
<div class="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
<!-- Filters Header -->
<div class="p-lg border-b border-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-md">
<div class="flex flex-wrap items-center gap-sm">
<div class="relative">
<select class="appearance-none pl-4 pr-10 py-2 bg-surface-container-low border border-outline-variant rounded-lg text-body-sm focus:ring-1 focus:ring-primary focus:border-primary">
<option>Tất cả vai trò</option>
<option>Admin</option>
<option>Manager</option>
<option>Editor</option>
<option>Viewer</option>
</select>
<span class="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-on-surface-variant ">expand_more</span>
</div>
<div class="relative">
<select class="appearance-none pl-4 pr-10 py-2 bg-surface-container-low border border-outline-variant rounded-lg text-body-sm focus:ring-1 focus:ring-primary focus:border-primary">
<option>Tất cả trạng thái</option>
<option>Active</option>
<option>Pending</option>
</select>
<span class="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-on-surface-variant ">expand_more</span>
</div>
<button class="flex items-center gap-1 text-primary text-body-sm font-medium hover:underline px-2">
<span class="material-symbols-outlined text-[18px]">filter_alt_off</span>
                            Xóa lọc
                        </button>
</div>
<div class="flex items-center gap-sm">
<button class="flex items-center gap-2 px-4 py-2 text-primary border border-primary rounded-lg font-label-md hover:bg-primary/5 transition-colors" onclick="document.getElementById('permission-modal').classList.remove('hidden')">
<span class="material-symbols-outlined">security</span>
                            Phân quyền vai trò
                        </button>
<button class="p-2 text-on-surface-variant hover:bg-surface-container-low rounded-lg">
<span class="material-symbols-outlined">file_download</span>
</button>
</div>
</div>
<!-- Data Table -->
<div class="overflow-x-auto">
<table class="w-full text-left border-collapse">
<thead class="bg-surface-bright border-b border-outline-variant">
<tr>
<th class="px-lg py-md font-label-md text-on-surface-variant">Người dùng</th>
<th class="px-lg py-md font-label-md text-on-surface-variant">Vai trò</th>
<th class="px-lg py-md font-label-md text-on-surface-variant">Trạng thái</th>
<th class="px-lg py-md font-label-md text-on-surface-variant">Ngày tham gia</th>
<th class="px-lg py-md font-label-md text-on-surface-variant text-right">Hành động</th>
</tr>
</thead>
<tbody class="divide-y divide-outline-variant">
<!-- Row 1: Admin -->
<tr class="hover:bg-surface-container-low transition-colors group">
<td class="px-lg py-md">
<div class="flex items-center gap-3">
<img alt="Lê Quang Minh" class="w-10 h-10 rounded-full object-cover" data-alt="Close-up portrait of a Vietnamese male professional, early 40s, with short black hair and glasses, wearing a white button-down shirt. Soft background of a contemporary office environment with warm wood textures and natural lighting. Professional, executive aesthetic." src="https://lh3.googleusercontent.com/aida-public/AB6AXuBez2hkEG-3nOch8o1zRZ3SGQ-oTEn7BvO3vpvkbp47QA4lmgTn3Mkto3IFLrN37m2i15hGkILdF-rZg_El5iInd6YcrKHQ6lM1D2iR0geRnm4VWPabencrSXshF1PARSYbbQtd9ysZEUSziV1Z_9k-LBqpJYO350sW7XV9MBlUbB23Rl_Da-6hy724tqaDPvMU8HpS6ADMAZhAXAPC9-nZOhvhu3cdrxQuiu9SDfLrzGDAiw5zNDiUMF1JcYi230nspMabUkSTaaE"/>
<div>
<p class="font-label-md text-on-surface">Lê Quang Minh</p>
<p class="text-body-sm text-on-surface-variant">minh.le@reviewai.tourism</p>
</div>
</div>
</td>
<td class="px-lg py-md">
<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary/10 text-primary uppercase tracking-wider">Admin</span>
</td>
<td class="px-lg py-md">
<div class="flex items-center gap-2">
<span class="w-2 h-2 rounded-full bg-emerald-500"></span>
<span class="text-body-sm font-medium text-emerald-700">Active</span>
</div>
</td>
<td class="px-lg py-md">
<p class="text-body-sm text-on-surface-variant">12 Th01, 2024</p>
</td>
<td class="px-lg py-md text-right">
<div class="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
<button class="p-2 hover:bg-surface-container-high rounded-full text-on-surface-variant" title="Edit">
<span class="material-symbols-outlined">edit</span>
</button>
<button class="p-2 hover:bg-error-container hover:text-error rounded-full text-on-surface-variant" title="Delete">
<span class="material-symbols-outlined">delete</span>
</button>
</div>
</td>
</tr>
<!-- Row 2: Manager -->
<tr class="hover:bg-surface-container-low transition-colors group">
<td class="px-lg py-md">
<div class="flex items-center gap-3">
<img alt="Nguyễn Thị Hương" class="w-10 h-10 rounded-full object-cover" data-alt="Headshot of a Vietnamese female marketing professional in her 30s, smiling warmly, wearing a smart casual emerald green blouse. The setting is a bright, high-end creative workspace with blurred monitors showing data visualizations in the background. High-key lighting, clean professional aesthetic." src="https://lh3.googleusercontent.com/aida-public/AB6AXuBzBfXsOVvKqOUT1F0RUz4lI9Z20c5XtcSHqUI0dcw3hn7_KvzI0u8RNzEO5L6tPPVQFbHBJdqE1ZQLfTL6xLJQn6Mp4z1OtG3JU5jUG7Tr-tkQakaB5Qg3IX74bbHITj8Z3IhIiqCVERa0FRNJNoIANAwujNo_KsAZrzcY5GuDG4trib397ianwBg_j8meDwJ4fq4we8YfSTJe-xOc91VrW-SUPOXZVjqB-LTLKSixW6cuDAFK0U5F6fXBnp0Zr_E5NPRpVxB20eM"/>
<div>
<p class="font-label-md text-on-surface">Nguyễn Thị Hương</p>
<p class="text-body-sm text-on-surface-variant">huong.nt@reviewai.tourism</p>
</div>
</div>
</td>
<td class="px-lg py-md">
<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-secondary-container text-on-secondary-container uppercase tracking-wider">Manager</span>
</td>
<td class="px-lg py-md">
<div class="flex items-center gap-2">
<span class="w-2 h-2 rounded-full bg-emerald-500"></span>
<span class="text-body-sm font-medium text-emerald-700">Active</span>
</div>
</td>
<td class="px-lg py-md">
<p class="text-body-sm text-on-surface-variant">15 Th01, 2024</p>
</td>
<td class="px-lg py-md text-right">
<div class="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
<button class="p-2 hover:bg-surface-container-high rounded-full text-on-surface-variant" title="Edit">
<span class="material-symbols-outlined">edit</span>
</button>
<button class="p-2 hover:bg-error-container hover:text-error rounded-full text-on-surface-variant" title="Delete">
<span class="material-symbols-outlined">delete</span>
</button>
</div>
</td>
</tr>
<!-- Row 3: Editor - Pending -->
<tr class="hover:bg-surface-container-low transition-colors group">
<td class="px-lg py-md">
<div class="flex items-center gap-3">
<div class="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant border-2 border-dashed border-outline-variant">
<span class="material-symbols-outlined">person</span>
</div>
<div>
<p class="font-label-md text-on-surface">Trần Văn An</p>
<p class="text-body-sm text-on-surface-variant italic">vanan.tran@gmail.com (Đã mời)</p>
</div>
</div>
</td>
<td class="px-lg py-md">
<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-tertiary-fixed text-on-tertiary-fixed-variant uppercase tracking-wider">Editor</span>
</td>
<td class="px-lg py-md">
<div class="flex items-center gap-2">
<span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
<span class="text-body-sm font-medium text-amber-600">Pending</span>
</div>
</td>
<td class="px-lg py-md">
<p class="text-body-sm text-on-surface-variant">Hôm nay</p>
</td>
<td class="px-lg py-md text-right">
<div class="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
<button class="text-primary hover:underline text-body-sm font-medium mr-2">Gửi lại lời mời</button>
<button class="p-2 hover:bg-error-container hover:text-error rounded-full text-on-surface-variant" title="Cancel Invitation">
<span class="material-symbols-outlined">close</span>
</button>
</div>
</td>
</tr>
<!-- Add more mock rows for scrolling feel -->
<tr class="hover:bg-surface-container-low transition-colors group">
<td class="px-lg py-md">
<div class="flex items-center gap-3">
<img alt="Phạm Thành Long" class="w-10 h-10 rounded-full object-cover" data-alt="A portrait of a male data scientist, late 20s, wearing a navy blue polo shirt. He is sitting in a tech-focused workspace with minimalist digital art on the walls. The scene is lit with cool-toned studio lighting, creating a professional and focused atmosphere consistent with a tourism analytics platform." src="https://lh3.googleusercontent.com/aida-public/AB6AXuCQmz8WX2LflwzxuRyNMatFc9j10AClzFQgnAEviBWuiQMfwyQ0cDm52HgcFIuPxiKG0SqkK_7WlRrTT8Ozk7UYEdCZ6HYDKUGXF2pdb8GXgSJB2ZzKap1KKTO7QbDyosTpQ8-wKz138WSaKiyErFulGZ8fB1kFlSZln047MfeZe5_zpgmajPRuusE57aOoYNimxwDaAl7iGJm16aDY06LTmBjHQBil64J5yZnvZ19IEXNGu4nz3HI8O03ApXanf-ZOM7s1_HM9PNk"/>
<div>
<p class="font-label-md text-on-surface">Phạm Thành Long</p>
<p class="text-body-sm text-on-surface-variant">long.pham@reviewai.tourism</p>
</div>
</div>
</td>
<td class="px-lg py-md">
<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-surface-container-highest text-on-surface-variant uppercase tracking-wider">Viewer</span>
</td>
<td class="px-lg py-md">
<div class="flex items-center gap-2">
<span class="w-2 h-2 rounded-full bg-emerald-500"></span>
<span class="text-body-sm font-medium text-emerald-700">Active</span>
</div>
</td>
<td class="px-lg py-md">
<p class="text-body-sm text-on-surface-variant">02 Th02, 2024</p>
</td>
<td class="px-lg py-md text-right">
<div class="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
<button class="p-2 hover:bg-surface-container-high rounded-full text-on-surface-variant" title="Edit">
<span class="material-symbols-outlined">edit</span>
</button>
<button class="p-2 hover:bg-error-container hover:text-error rounded-full text-on-surface-variant" title="Delete">
<span class="material-symbols-outlined">delete</span>
</button>
</div>
</td>
</tr>
</tbody>
</table>
</div>
<!-- Pagination -->
<div class="p-lg bg-surface-bright border-t border-outline-variant flex items-center justify-between">
<p class="text-body-sm text-on-surface-variant">Hiển thị 1 - 4 trên tổng số 12 thành viên</p>
<div class="flex items-center gap-2">
<button class="p-2 border border-outline-variant rounded-lg hover:bg-surface-container-low:opacity-50">
<span class="material-symbols-outlined">chevron_left</span>
</button>
<button class="w-10 h-10 flex items-center justify-center bg-primary text-white rounded-lg font-label-md">1</button>
<button class="w-10 h-10 flex items-center justify-center hover:bg-surface-container-low rounded-lg font-label-md">2</button>
<button class="w-10 h-10 flex items-center justify-center hover:bg-surface-container-low rounded-lg font-label-md">3</button>
<button class="p-2 border border-outline-variant rounded-lg hover:bg-surface-container-low">
<span class="material-symbols-outlined">chevron_right</span>
</button>
</div>
</div>
</div>
<!-- Role Permissions Summary Section -->
<section class="mt-xl">
<div class="flex items-center justify-between mb-md">
<h3 class="font-headline-sm text-headline-sm text-on-surface">Cấu hình vai trò &amp; Quyền hạn</h3>
<a class="text-primary text-label-md font-bold hover:underline" href="#">Chi tiết quyền hạn →</a>
</div>
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-lg">
<!-- Admin -->
<div class="bg-surface-container-lowest p-md rounded-xl border-l-4 border-primary shadow-sm space-y-2">
<p class="font-bold text-primary">ADMIN</p>
<p class="text-body-sm text-on-surface-variant">Toàn quyền hệ thống, quản lý người dùng &amp; thanh toán.</p>
<div class="flex items-center gap-1 text-[12px] text-emerald-600 font-medium">
<span class="material-symbols-outlined text-[14px]">done_all</span> Toàn bộ 24 quyền
                        </div>
</div>
<!-- Manager -->
<div class="bg-surface-container-lowest p-md rounded-xl border-l-4 border-secondary shadow-sm space-y-2">
<p class="font-bold text-secondary">MANAGER</p>
<p class="text-body-sm text-on-surface-variant">Quản lý dự án, báo cáo và thiết lập AI phân tích.</p>
<div class="flex items-center gap-1 text-[12px] text-emerald-600 font-medium">
<span class="material-symbols-outlined text-[14px]">done_all</span> 18/24 quyền
                        </div>
</div>
<!-- Editor -->
<div class="bg-surface-container-lowest p-md rounded-xl border-l-4 border-tertiary shadow-sm space-y-2">
<p class="font-bold text-tertiary">EDITOR</p>
<p class="text-body-sm text-on-surface-variant">Phản hồi review, đánh giá tiêu chí và cập nhật dữ liệu.</p>
<div class="flex items-center gap-1 text-[12px] text-emerald-600 font-medium">
<span class="material-symbols-outlined text-[14px]">done_all</span> 12/24 quyền
                        </div>
</div>
<!-- Viewer -->
<div class="bg-surface-container-lowest p-md rounded-xl border-l-4 border-outline shadow-sm space-y-2">
<p class="font-bold text-on-surface-variant">VIEWER</p>
<p class="text-body-sm text-on-surface-variant">Chỉ xem báo cáo, dashboard và dữ liệu phân tích.</p>
<div class="flex items-center gap-1 text-[12px] text-emerald-600 font-medium">
<span class="material-symbols-outlined text-[14px]">done_all</span> 05/24 quyền
                        </div>
</div>
</div>
</section>
</div>
<!-- Footer -->
<footer class="mt-xl w-full py-md bg-surface-container border-t border-outline-variant flex flex-col md:flex-row justify-between items-center px-lg">
<div class="flex flex-col md:flex-row items-center gap-4">
${BRAND_FOOTER_WORDMARK_HTML}
<p class="text-on-surface-variant font-body-sm">© 2024 ReviewAI Tourism Intelligence. All rights reserved.</p>
</div>
<div class="flex gap-lg mt-md md:mt-0">
<a class="text-on-surface-variant font-body-sm hover:text-primary underline transition-opacity" href="#">Privacy Policy</a>
<a class="text-on-surface-variant font-body-sm hover:text-primary underline transition-opacity" href="#">Terms of Service</a>
<a class="text-on-surface-variant font-body-sm hover:text-primary underline transition-opacity" href="#">Legal Notice</a>
<a class="text-on-surface-variant font-body-sm hover:text-primary underline transition-opacity" href="#">Support</a>
</div>
</footer>`;
