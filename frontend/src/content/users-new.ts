export const layout = "app";
export const title = "Thêm người dùng mới";
export const html = `<!-- Modal Overlay -->
<div class="flex justify-center p-lg">
<!-- Backdrop -->
<div class="hidden"></div>
<!-- Modal Content -->
<div class="relative bg-surface-container-lowest w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
<!-- Modal Header -->
<div class="px-xl py-lg border-b border-outline-variant bg-surface-container-low flex justify-between items-start">
<div>
<h3 class="font-headline-md text-headline-md font-sora font-bold text-on-surface">Thêm người dùng mới</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-xs">Mời thành viên mới vào hệ thống và phân quyền truy cập.</p>
</div>
<button class="p-sm rounded-full hover:bg-outline-variant/20 transition-colors">
<span class="material-symbols-outlined text-secondary">close</span>
</button>
</div>
<!-- Modal Body -->
<div class="p-xl space-y-lg custom-scrollbar max-h-[716px] overflow-y-auto">
<div class="grid grid-cols-2 gap-md">
<div class="space-y-sm">
<label class="font-label-md text-label-md text-secondary">Họ và tên</label>
<input class="w-full bg-white border border-outline-variant rounded-lg px-md py-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" placeholder="Nhập tên đầy đủ" type="text"/>
</div>
<div class="space-y-sm">
<label class="font-label-md text-label-md text-secondary">Địa chỉ Email</label>
<input class="w-full bg-white border border-outline-variant rounded-lg px-md py-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" placeholder="email@example.com" type="email"/>
</div>
</div>
<div class="space-y-md">
<label class="font-label-md text-label-md text-secondary">Vai trò</label>
<div class="grid grid-cols-1 gap-sm">
<!-- Role Card: Admin -->
<label class="relative flex items-start gap-md p-md border border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container-low transition-all group has-[:checked]:border-primary has-[:checked]:bg-surface-container-low">
<input checked="" class="mt-1 text-primary focus:ring-primary border-outline-variant" name="role" type="radio" value="admin"/>
<div>
<p class="font-label-md text-on-surface font-bold">Admin</p>
<p class="text-[13px] text-on-surface-variant">Toàn quyền quản trị hệ thống, người dùng và thiết lập bảo mật.</p>
</div>
</label>
<!-- Role Card: Manager -->
<label class="relative flex items-start gap-md p-md border border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container-low transition-all group has-[:checked]:border-primary has-[:checked]:bg-surface-container-low">
<input class="mt-1 text-primary focus:ring-primary border-outline-variant" name="role" type="radio" value="manager"/>
<div>
<p class="font-label-md text-on-surface font-bold">Manager</p>
<p class="text-[13px] text-on-surface-variant">Quản lý báo cáo, dữ liệu phân tích và phê duyệt các chiến dịch marketing.</p>
</div>
</label>
<!-- Role Card: Editor -->
<label class="relative flex items-start gap-md p-md border border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container-low transition-all group has-[:checked]:border-primary has-[:checked]:bg-surface-container-low">
<input class="mt-1 text-primary focus:ring-primary border-outline-variant" name="role" type="radio" value="editor"/>
<div>
<p class="font-label-md text-on-surface font-bold">Editor</p>
<p class="text-[13px] text-on-surface-variant">Chỉnh sửa nội dung, quản lý phản hồi của khách hàng nhưng không thể thay đổi cài đặt.</p>
</div>
</label>
<!-- Role Card: Viewer -->
<label class="relative flex items-start gap-md p-md border border-outline-variant rounded-lg cursor-pointer hover:bg-surface-container-low transition-all group has-[:checked]:border-primary has-[:checked]:bg-surface-container-low">
<input class="mt-1 text-primary focus:ring-primary border-outline-variant" name="role" type="radio" value="viewer"/>
<div>
<p class="font-label-md text-on-surface font-bold">Viewer</p>
<p class="text-[13px] text-on-surface-variant">Chỉ xem báo cáo và dữ liệu. Không có quyền thay đổi bất kỳ nội dung nào.</p>
</div>
</label>
</div>
</div>
</div>
<!-- Modal Footer -->
<div class="px-xl py-lg bg-surface-container-low border-t border-outline-variant flex justify-end gap-md">
<button class="px-xl py-md text-secondary font-bold hover:bg-outline-variant/10 rounded-lg transition-all">
                    Hủy
                </button>
<button class="px-xl py-md bg-primary text-on-primary font-bold rounded-lg shadow-lg hover:opacity-90 active:scale-95 transition-all flex items-center gap-sm">
<span class="material-symbols-outlined text-[18px]">send</span>
                    Gửi lời mời
                </button>
</div>
</div>
</div>
<!-- Footer -->
<footer class="ml-sidebar-width mt-auto py-md border-t border-outline-variant bg-surface-container-low z-30 opacity-40 grayscale-[0.2]">
<div class="flex justify-between items-center px-xl max-w-7xl mx-auto">
<p class="font-body-sm text-body-sm text-secondary">© 2024 ReviewAI Tourism Intelligence. All rights reserved.</p>
<div class="flex gap-lg">
<a class="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-opacity" href="#">Privacy Policy</a>
<a class="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-opacity" href="#">Terms of Service</a>
<a class="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-opacity" href="#">Support</a>
</div>
</div>
</footer>`;
