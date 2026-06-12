export const layout = "app";
export const title = "Cài đặt hệ thống";
export const html = `<div class="max-w-6xl mx-auto">

<div class="grid grid-cols-12 gap-lg">
<!-- Section: Account Profile -->
<section class="col-span-12 md:col-span-8 settings-card p-lg">
<div class="flex items-start justify-between mb-lg">
<h3 class="font-headline-sm text-headline-sm flex items-center">
<span class="material-symbols-outlined mr-sm text-primary" data-icon="person">person</span>
                                Hồ sơ tài khoản
                            </h3>
<button class="text-primary font-label-md text-label-md hover:underline">Chỉnh sửa</button>
</div>
<div class="flex flex-col md:flex-row items-center gap-xl">
<div class="relative group">
<img class="w-32 h-32 rounded-full object-cover border-4 border-surface-container shadow-md" data-alt="A professional headshot of a middle-aged male executive with a warm, confident smile. He is wearing a tailored charcoal grey suit and a crisp white shirt. The background is a softly blurred modern office environment with hints of emerald green plants and cool blue glass partitions, perfectly matching the professional corporate modernism aesthetic." src="https://lh3.googleusercontent.com/aida-public/AB6AXuBF3ANzSi_pS9joaHzgsTul47nVyIjF7uMCPgw39M8RjUTWWi_RX_yfvG1g9neo1RlQkXa-fXpUmidfbVhY5Iu2GwlzW15o6HnMU9LO9rg95p--dTIx__ksrpEKFdm70Hd-m5PQXRJ-Ukfgjz7RrJCd4XiNMBMfSxSakoPZqCA9e4Ly7BOdwVoiqErzhJzaqG5i0Hvo7TZ48EpRwWjtZGCpUs1XKgcErX0ugA-5L18QJPqfowu4s_T8N6Nxo-6n7z7KHNUEPzHLnh4"/>
<div class="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
<span class="material-symbols-outlined text-white" data-icon="photo_camera">photo_camera</span>
</div>
</div>
<div class="flex-1 space-y-md">
<div class="grid grid-cols-2 gap-lg">
<div>
<p class="text-secondary font-label-md text-label-md mb-xs">Họ và tên</p>
<p class="font-body-md text-body-md font-bold">Lê Quang Minh</p>
</div>
<div>
<p class="text-secondary font-label-md text-label-md mb-xs">Vai trò</p>
<span class="px-sm py-[2px] bg-primary-fixed/20 text-primary font-label-md text-label-md rounded">Administrator</span>
</div>
<div class="col-span-2">
<p class="text-secondary font-label-md text-label-md mb-xs">Email</p>
<p class="font-body-md text-body-md">minh.le@luxurydalat.resort</p>
</div>
</div>
<button class="flex items-center text-primary-container border border-primary-container px-md py-sm rounded-lg font-label-md text-label-md hover:bg-primary-container/5 transition-colors">
<span class="material-symbols-outlined mr-sm text-[18px]" data-icon="lock_reset">lock_reset</span>
                                    Thay đổi mật khẩu
                                </button>
</div>
</div>
</section>
<!-- Section: Plan & Billing -->
<section class="col-span-12 md:col-span-4 settings-card p-lg bg-on-secondary-fixed text-white border-none">
<div class="flex items-center justify-between mb-lg">
<h3 class="font-headline-sm text-headline-sm flex items-center">
<span class="material-symbols-outlined mr-sm text-primary-fixed" data-icon="payments">payments</span>
                                Gói dịch vụ
                            </h3>
<span class="px-sm py-[2px] bg-primary-container text-white font-label-md text-label-md rounded-full">Pro Plan</span>
</div>
<div class="mb-xl">
<p class="text-secondary-fixed-dim font-label-md text-label-md mb-xs">Kỳ thanh toán tiếp theo</p>
<p class="font-headline-sm text-headline-sm text-primary-fixed">15 Tháng 10, 2024</p>
<p class="text-secondary-fixed-dim text-[12px] mt-xs">Gói tự động gia hạn hàng tháng: $199.00</p>
</div>
<div class="space-y-md">
<button class="w-full bg-primary-container text-white py-sm rounded-lg font-label-md text-label-md hover:brightness-110 transition-all">Nâng cấp gói Enterprise</button>
<button class="w-full bg-white/10 text-white py-sm rounded-lg font-label-md text-label-md hover:bg-white/20 transition-all">Quản lý thanh toán</button>
</div>
</section>
<!-- Section: Workspace Settings -->
<section class="col-span-12 md:col-span-12 settings-card overflow-hidden">
<div class="border-b border-outline-variant p-lg">
<h3 class="font-headline-sm text-headline-sm flex items-center">
<span class="material-symbols-outlined mr-sm text-primary" data-icon="domain">domain</span>
                                Không gian làm việc
                            </h3>
</div>
<div class="p-lg grid grid-cols-1 md:grid-cols-3 gap-xl">
<div class="md:col-span-1">
<p class="text-secondary font-label-md text-label-md mb-md">Logo doanh nghiệp</p>
<div class="h-40 bg-surface-container-low border-2 border-dashed border-outline-variant rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-primary-container hover:bg-surface-container transition-all group">
<span class="material-symbols-outlined text-outline group-hover:text-primary-container mb-sm" data-icon="upload">upload</span>
<span class="font-label-md text-label-md text-on-surface-variant group-hover:text-primary">Tải ảnh lên</span>
<span class="text-[11px] text-outline mt-xs">SVG, PNG (Max. 2MB)</span>
</div>
</div>
<div class="md:col-span-2 space-y-lg">
<div class="grid grid-cols-1 md:grid-cols-2 gap-lg">
<div>
<label class="block font-label-md text-label-md text-secondary mb-xs">Tên khách sạn/Resort</label>
<input class="w-full p-sm bg-white border border-outline-variant rounded-lg font-body-md text-body-md focus:ring-2 focus:ring-primary-container outline-none" type="text" value="Dalat Palace Heritage Hotel"/>
</div>
<div>
<label class="block font-label-md text-label-md text-secondary mb-xs">Múi giờ</label>
<select class="w-full p-sm bg-white border border-outline-variant rounded-lg font-body-md text-body-md focus:ring-2 focus:ring-primary-container outline-none">
<option selected="">(GMT+07:00) Bangkok, Hanoi, Jakarta</option>
<option>(GMT+08:00) Singapore, Kuala Lumpur</option>
</select>
</div>
<div>
<label class="block font-label-md text-label-md text-secondary mb-xs">Loại tiền tệ hiển thị</label>
<select class="w-full p-sm bg-white border border-outline-variant rounded-lg font-body-md text-body-md focus:ring-2 focus:ring-primary-container outline-none">
<option selected="">VND (₫)</option>
<option>USD ($)</option>
<option>EUR (€)</option>
</select>
</div>
<div>
<label class="block font-label-md text-label-md text-secondary mb-xs">Ngôn ngữ phân tích chính</label>
<select class="w-full p-sm bg-white border border-outline-variant rounded-lg font-body-md text-body-md focus:ring-2 focus:ring-primary-container outline-none">
<option selected="">Tiếng Việt</option>
<option>English</option>
</select>
</div>
</div>
<div class="flex justify-end pt-md">
<button class="bg-primary-container text-white px-xl py-sm rounded-lg font-label-md text-label-md shadow-md hover:brightness-105 transition-all">Lưu thay đổi</button>
</div>
</div>
</div>
</section>
<!-- Section: Language & Localization (US-015) -->
<section class="col-span-12 settings-card">
<div class="border-b border-outline-variant p-lg flex justify-between items-center">
<h3 class="font-headline-sm text-headline-sm flex items-center">
<span class="material-symbols-outlined mr-sm text-primary" data-icon="translate">translate</span>
                                Ngôn ngữ &amp; Bản địa hóa
                            </h3>
<span class="px-sm py-[2px] bg-primary-container/10 text-primary-container text-[11px] font-bold rounded uppercase">US-015</span>
</div>
<div class="p-lg grid grid-cols-1 md:grid-cols-2 gap-xl">
<div class="space-y-lg">
<div>
<label class="block font-label-md text-label-md text-secondary mb-xs">Ngôn ngữ giao diện</label>
<select class="w-full p-sm bg-white border border-outline-variant rounded-lg font-body-md focus:ring-2 focus:ring-primary-container outline-none">
<option selected="">Tiếng Việt</option>
<option>English</option>
<option>한국어</option>
<option>日本語</option>
<option>中文</option>
</select>
<p class="text-[12px] text-on-surface-variant mt-xs">Áp dụng cho menu, nút bấm và nhãn hệ thống.</p>
</div>
<div>
<label class="block font-label-md text-label-md text-secondary mb-xs">Ngôn ngữ phân tích review (đa chọn)</label>
<div class="grid grid-cols-2 gap-sm p-md bg-surface-container-low rounded-lg border border-outline-variant">
<label class="flex items-center gap-sm cursor-pointer"><input type="checkbox" checked class="rounded"/> Tiếng Việt</label>
<label class="flex items-center gap-sm cursor-pointer"><input type="checkbox" checked class="rounded"/> English</label>
<label class="flex items-center gap-sm cursor-pointer"><input type="checkbox" checked class="rounded"/> 한국어</label>
<label class="flex items-center gap-sm cursor-pointer"><input type="checkbox" class="rounded"/> 日本語</label>
<label class="flex items-center gap-sm cursor-pointer"><input type="checkbox" class="rounded"/> 中文</label>
<label class="flex items-center gap-sm cursor-pointer"><input type="checkbox" class="rounded"/> Français</label>
</div>
</div>
</div>
<div class="space-y-lg">
<div>
<label class="block font-label-md text-label-md text-secondary mb-xs">Hiển thị review gốc</label>
<select class="w-full p-sm bg-white border border-outline-variant rounded-lg font-body-md focus:ring-2 focus:ring-primary-container outline-none">
<option selected="">Giữ ngôn ngữ gốc + bản dịch</option>
<option>Chỉ ngôn ngữ gốc</option>
<option>Chỉ bản dịch</option>
</select>
</div>
<div class="flex items-center justify-between p-md bg-surface-container-low rounded-lg">
<div>
<p class="font-label-md text-label-md text-on-surface">Tự động dịch review</p>
<p class="text-body-sm text-on-surface-variant">Dịch sang ngôn ngữ giao diện khi xem danh sách.</p>
</div>
<input checked class="toggle-switch" type="checkbox"/>
</div>
<div class="flex items-center justify-between p-md bg-surface-container-low rounded-lg">
<div>
<p class="font-label-md text-label-md text-on-surface">Phản hồi AI theo ngôn ngữ review</p>
<p class="text-body-sm text-on-surface-variant">Gợi ý phản hồi cùng ngôn ngữ với review gốc.</p>
</div>
<input checked class="toggle-switch" type="checkbox"/>
</div>
<div class="flex justify-end">
<button class="bg-primary-container text-white px-xl py-sm rounded-lg font-label-md shadow-md hover:brightness-105 transition-all">Lưu cài đặt ngôn ngữ</button>
</div>
</div>
</div>
</section>
<!-- Section: Notifications -->
<section class="col-span-12 md:col-span-6 settings-card">
<div class="border-b border-outline-variant p-lg">
<h3 class="font-headline-sm text-headline-sm flex items-center">
<span class="material-symbols-outlined mr-sm text-primary" data-icon="notifications_active">notifications_active</span>
                                Cài đặt thông báo
                            </h3>
</div>
<div class="p-lg space-y-lg">
<div class="flex items-center justify-between">
<div>
<p class="font-label-md text-label-md text-on-surface">Báo cáo tóm tắt hàng ngày</p>
<p class="text-body-sm text-on-surface-variant">Nhận email tổng quan hiệu suất vào mỗi sáng.</p>
</div>
<input checked="" class="toggle-switch" type="checkbox"/>
</div>
<div class="flex items-center justify-between">
<div>
<p class="font-label-md text-label-md text-on-surface">Cảnh báo đánh giá tiêu cực</p>
<p class="text-body-sm text-on-surface-variant">Thông báo đẩy ngay lập tức cho đánh giá dưới 3 sao. <a href="/alerts" class="text-primary hover:underline">Xem trung tâm cảnh báo</a></p>
</div>
<input checked="" class="toggle-switch" type="checkbox"/>
</div>
<div class="flex items-center justify-between">
<div>
<p class="font-label-md text-label-md text-on-surface">Hoạt động của đối thủ</p>
<p class="text-body-sm text-on-surface-variant">Nhận thông báo khi đối thủ có thay đổi lớn về giá/review.</p>
</div>
<input class="toggle-switch" type="checkbox"/>
</div>
<div class="flex items-center justify-between">
<div>
<p class="font-label-md text-label-md text-on-surface">AI Insights hàng tuần</p>
<p class="text-body-sm text-on-surface-variant">Phân tích chuyên sâu về xu hướng khách du lịch.</p>
</div>
<input checked="" class="toggle-switch" type="checkbox"/>
</div>
</div>
</section>
<!-- Section: Security -->
<section class="col-span-12 md:col-span-6 settings-card">
<div class="border-b border-outline-variant p-lg">
<h3 class="font-headline-sm text-headline-sm flex items-center">
<span class="material-symbols-outlined mr-sm text-primary" data-icon="security">security</span>
                                Bảo mật &amp; Phiên làm việc
                            </h3>
</div>
<div class="p-lg space-y-lg">
<div class="flex items-center justify-between p-md bg-surface-container-low rounded-lg">
<div class="flex items-center">
<span class="material-symbols-outlined mr-md text-tertiary" data-icon="shield">shield</span>
<div>
<p class="font-label-md text-label-md text-on-surface">Xác thực hai yếu tố (2FA)</p>
<p class="text-body-sm text-on-surface-variant">Bảo vệ tài khoản của bạn thêm một lớp bảo mật.</p>
</div>
</div>
<input class="toggle-switch" type="checkbox"/>
</div>
<div>
<p class="font-label-md text-label-md text-secondary mb-md">Các phiên đang hoạt động</p>
<div class="space-y-sm">
<div class="flex items-center justify-between text-body-sm border-b border-outline-variant pb-sm">
<div class="flex items-center">
<span class="material-symbols-outlined mr-sm text-on-surface-variant" data-icon="laptop">laptop</span>
<span>Chrome trên Windows (Hiện tại)</span>
</div>
<span class="text-primary font-bold">Đang online</span>
</div>
<div class="flex items-center justify-between text-body-sm">
<div class="flex items-center">
<span class="material-symbols-outlined mr-sm text-on-surface-variant" data-icon="smartphone">smartphone</span>
<span>ReviewAI App trên iPhone 13</span>
</div>
<button class="text-error hover:underline">Đăng xuất</button>
</div>
</div>
</div>
</div>
</section>
<!-- Section: Integrations -->
<section class="col-span-12 settings-card">
<div class="border-b border-outline-variant p-lg flex justify-between items-center">
<h3 class="font-headline-sm text-headline-sm flex items-center">
<span class="material-symbols-outlined mr-sm text-primary" data-icon="hub">hub</span>
                                Trạng thái kết nối nguồn dữ liệu
                            </h3>
<button class="text-primary-container font-label-md text-label-md border border-primary-container px-md py-sm rounded-lg hover:bg-primary-container/5">
                                Thêm nguồn mới
                            </button>
</div>
<div class="p-lg grid grid-cols-1 md:grid-cols-3 gap-lg">
<div class="flex items-center p-md border border-outline-variant rounded-xl hover:shadow-md transition-shadow">
<div class="w-12 h-12 bg-surface-container flex items-center justify-center rounded-lg mr-md">
<span class="material-symbols-outlined text-on-surface" data-icon="travel_explore">travel_explore</span>
</div>
<div class="flex-1">
<p class="font-label-md text-label-md font-bold">TripAdvisor</p>
<p class="text-[12px] text-primary flex items-center">
<span class="w-2 h-2 bg-primary rounded-full mr-xs"></span> Đã kết nối
                                    </p>
</div>
<button class="p-sm text-on-surface-variant hover:text-primary"><span class="material-symbols-outlined" data-icon="more_vert">more_vert</span></button>
</div>
<div class="flex items-center p-md border border-outline-variant rounded-xl hover:shadow-md transition-shadow">
<div class="w-12 h-12 bg-surface-container flex items-center justify-center rounded-lg mr-md">
<span class="material-symbols-outlined text-on-surface" data-icon="calendar_month">calendar_month</span>
</div>
<div class="flex-1">
<p class="font-label-md text-label-md font-bold">Booking.com</p>
<p class="text-[12px] text-primary flex items-center">
<span class="w-2 h-2 bg-primary rounded-full mr-xs"></span> Đã kết nối
                                    </p>
</div>
<button class="p-sm text-on-surface-variant hover:text-primary"><span class="material-symbols-outlined" data-icon="more_vert">more_vert</span></button>
</div>
<div class="flex items-center p-md border border-outline-variant rounded-xl hover:shadow-md transition-shadow border-error/50 bg-error-container/10">
<div class="w-12 h-12 bg-error-container/20 flex items-center justify-center rounded-lg mr-md">
<span class="material-symbols-outlined text-error" data-icon="map">map</span>
</div>
<div class="flex-1">
<p class="font-label-md text-label-md font-bold">Google Maps</p>
<p class="text-[12px] text-error flex items-center">
<span class="w-2 h-2 bg-error rounded-full mr-xs"></span> Lỗi xác thực
                                    </p>
</div>
<button class="bg-error text-white text-[11px] px-sm py-[2px] rounded">Sửa lỗi</button>
</div>
</div>
</section>
</div>
<!-- Danger Zone -->
<div class="mt-2xl mb-3xl p-lg bg-error-container/10 border border-error/20 rounded-xl">
<h4 class="font-label-md text-label-md text-error font-bold mb-xs">Khu vực nguy hiểm</h4>
<p class="text-body-sm text-on-surface-variant mb-md">Vô hiệu hóa tài khoản sẽ xóa tất cả dữ liệu lịch sử và phân tích của bạn. Hành động này không thể hoàn tác.</p>
<button class="bg-error text-white px-lg py-sm rounded-lg font-label-md text-label-md hover:bg-error/90 transition-colors">Vô hiệu hóa tài khoản</button>
</div>
</div>`;
