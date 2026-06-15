import { BRAND_FOOTER_WORDMARK_HTML } from '@/lib/brand';

export const layout = "app";
export const title = "Danh sách đánh giá";
export const html = `<!-- Content Content -->
<div class="p-lg space-y-lg flex-grow">
<!-- Page Header -->
<div class="flex flex-col md:flex-row md:items-center justify-between gap-md">
<div>
<h2 class="font-headline-lg text-headline-lg text-on-surface">Danh sách Đánh giá</h2>
<p class="text-on-surface-variant font-body-sm text-body-sm">Quản lý và phản hồi các đánh giá từ khách hàng tại Da Nang Resort.</p>
</div>
<div class="relative max-w-md w-full">
<span class="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-outline" data-icon="search">search</span>
<input class="w-full pl-xl pr-md py-sm rounded-lg border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary-container focus:border-primary outline-none transition-all font-body-sm" placeholder="Tìm kiếm trong review..." type="text"/>
</div>
</div>
<!-- Filters Bar -->
<div class="bg-surface-container-lowest p-md rounded-xl border border-outline-variant shadow-sm flex flex-wrap gap-sm items-center">
<div class="flex items-center gap-xs">
<span class="text-label-md font-label-md text-on-surface-variant">Lọc theo:</span>
</div>
<!-- Platform Dropdown -->
<select class="bg-surface-container-low border border-outline-variant rounded-lg px-sm py-xs text-label-md font-label-md text-on-surface outline-none cursor-pointer">
<option>Nền tảng: Tất cả</option>
<option>TripAdvisor</option>
<option>Booking.com</option>
<option>Google Maps</option>
<option>Agoda</option>
</select>
<!-- Aspect Dropdown -->
<select class="bg-surface-container-low border border-outline-variant rounded-lg px-sm py-xs text-label-md font-label-md text-on-surface outline-none cursor-pointer">
<option>Khía cạnh: Tất cả</option>
<option>Phòng ở</option>
<option>Dịch vụ</option>
<option>Ẩm thực</option>
<option>Vị trí</option>
</select>
<!-- Sentiment Dropdown -->
<select class="bg-surface-container-low border border-outline-variant rounded-lg px-sm py-xs text-label-md font-label-md text-on-surface outline-none cursor-pointer">
<option>Cảm xúc: Tất cả</option>
<option>Tích cực</option>
<option>Trung tính</option>
<option>Tiêu cực</option>
</select>
<!-- Language Dropdown -->
<select class="bg-surface-container-low border border-outline-variant rounded-lg px-sm py-xs text-label-md font-label-md text-on-surface outline-none cursor-pointer">
<option>Ngôn ngữ: Tất cả</option>
<option>Tiếng Việt</option>
<option>Tiếng Anh</option>
<option>Tiếng Hàn</option>
<option>Tiếng Nhật</option>
</select>
<!-- Time Dropdown -->
<select class="bg-surface-container-low border border-outline-variant rounded-lg px-sm py-xs text-label-md font-label-md text-on-surface outline-none cursor-pointer">
<option>Thời gian: 30 ngày qua</option>
<option>Hôm nay</option>
<option>7 ngày qua</option>
<option>Tháng này</option>
</select>
<!-- Status Dropdown -->
<select class="bg-surface-container-low border border-outline-variant rounded-lg px-sm py-xs text-label-md font-label-md text-on-surface outline-none cursor-pointer">
<option>Trạng thái: Tất cả</option>
<option>Chưa xử lý</option>
<option>Đã xử lý</option>
</select>
<div class="ml-auto flex items-center gap-sm">
<span class="text-label-md font-label-md text-on-surface-variant">Sắp xếp:</span>
<select class="bg-surface-container-low border border-outline-variant rounded-lg px-sm py-xs text-label-md font-label-md text-on-surface outline-none cursor-pointer">
<option>Mới nhất</option>
<option>Cũ nhất</option>
<option>Đánh giá cao nhất</option>
<option>Đánh giá thấp nhất</option>
</select>
</div>
</div>
<!-- Review Cards List -->
<div class="space-y-md">
<!-- Card 1: Positive Review -->
<div class="bg-surface-container-lowest p-lg rounded-xl border border-outline-variant shadow-sm hover:shadow-md transition-shadow group">
<div class="flex flex-col gap-md">
<!-- Top Row -->
<div class="flex justify-between items-start">
<div class="flex items-center gap-md">
<div class="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center">
<span class="material-symbols-outlined text-primary" data-icon="travel_explore">travel_explore</span>
</div>
<div>
<div class="flex items-center gap-sm">
<span class="font-bold text-on-surface">Minh Tran</span>
<span class="bg-surface-container-low px-sm py-base rounded-full text-[10px] font-bold text-on-surface-variant uppercase border border-outline-variant">TripAdvisor</span>
</div>
<div class="flex items-center gap-xs mt-xs">
<div class="flex text-yellow-500">
<span class="material-symbols-outlined text-[16px]" data-icon="star" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined text-[16px]" data-icon="star" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined text-[16px]" data-icon="star" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined text-[16px]" data-icon="star" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined text-[16px]" data-icon="star_half" style="font-variation-settings: 'FILL' 1;">star_half</span>
</div>
<span class="text-label-md font-label-md text-on-surface-variant">4.5/5</span>
<span class="text-label-md font-label-md text-outline mx-xs">•</span>
<span class="text-label-md font-label-md text-outline">2 giờ trước</span>
</div>
</div>
</div>
<div class="bg-emerald-50 text-primary-container px-sm py-xs rounded-lg text-label-md font-bold flex items-center gap-xs">
<span class="w-2 h-2 rounded-full bg-primary-container"></span>
                                Tích cực
                            </div>
</div>
<!-- Language and Content -->
<div class="space-y-sm">
<div class="flex items-center gap-sm">
<span class="material-symbols-outlined text-outline text-[18px]" data-icon="language">language</span>
<span class="text-label-md font-label-md text-on-surface-variant">Tiếng Việt</span>
</div>
<p class="text-body-md text-on-surface line-clamp-3">
                                Kỳ nghỉ tuyệt vời tại resort! View biển Đà Nẵng từ ban công phòng rất đẹp. Nhân viên phục vụ chuyên nghiệp, đặc biệt là bạn lễ tân rất nhiệt tình hỗ trợ check-in sớm. Đồ ăn sáng đa dạng và ngon miệng. Chắc chắn sẽ quay lại.
                            </p>
<button class="text-primary font-bold text-label-md hover:underline">Xem thêm</button>
</div>
<!-- AI Tags -->
<div class="flex flex-wrap gap-sm">
<span class="flex items-center gap-xs bg-surface-container-low border border-outline-variant px-sm py-xs rounded-lg text-label-md font-label-md">
<span class="material-symbols-outlined text-primary text-[14px]" data-icon="check_circle">check_circle</span>
                                [Phòng ở]
                            </span>
<span class="flex items-center gap-xs bg-surface-container-low border border-outline-variant px-sm py-xs rounded-lg text-label-md font-label-md">
<span class="material-symbols-outlined text-primary text-[14px]" data-icon="check_circle">check_circle</span>
                                [Dịch vụ]
                            </span>
<span class="flex items-center gap-xs bg-surface-container-low border border-outline-variant px-sm py-xs rounded-lg text-label-md font-label-md">
<span class="material-symbols-outlined text-primary text-[14px]" data-icon="check_circle">check_circle</span>
                                [Ẩm thực]
                            </span>
</div>
<!-- Actions Row -->
<div class="pt-md border-t border-outline-variant flex flex-wrap justify-between items-center gap-md">
<div class="flex gap-sm">
<button class="px-md py-sm border border-outline-variant rounded-lg font-label-md text-on-surface hover:bg-surface-container-low transition-colors">Xem chi tiết</button>
<button class="px-md py-sm border border-outline-variant rounded-lg font-label-md text-on-surface hover:bg-surface-container-low transition-colors">Đánh dấu đã xử lý</button>
</div>
<button class="flex items-center gap-sm px-lg py-sm bg-primary-container text-white rounded-lg font-bold hover:bg-surface-tint transition-all shadow-sm" data-route="/reviews/reply">
<span class="material-symbols-outlined text-[20px]" data-icon="auto_awesome">auto_awesome</span>
                                Gợi ý phản hồi AI
                            </button>
</div>
</div>
</div>
<!-- Card 2: Negative Review -->
<div class="bg-surface-container-lowest p-lg rounded-xl border border-outline-variant shadow-sm hover:shadow-md transition-shadow group">
<div class="flex flex-col gap-md">
<div class="flex justify-between items-start">
<div class="flex items-center gap-md">
<div class="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center">
<span class="material-symbols-outlined text-secondary" data-icon="booking_online">book_online</span>
</div>
<div>
<div class="flex items-center gap-sm">
<span class="font-bold text-on-surface">James Wilson</span>
<span class="bg-surface-container-low px-sm py-base rounded-full text-[10px] font-bold text-on-surface-variant uppercase border border-outline-variant">Booking.com</span>
</div>
<div class="flex items-center gap-xs mt-xs">
<div class="flex text-yellow-500">
<span class="material-symbols-outlined text-[16px]" data-icon="star" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined text-[16px]" data-icon="star" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined text-[16px]" data-icon="star_outline">star_outline</span>
<span class="material-symbols-outlined text-[16px]" data-icon="star_outline">star_outline</span>
<span class="material-symbols-outlined text-[16px]" data-icon="star_outline">star_outline</span>
</div>
<span class="text-label-md font-label-md text-on-surface-variant">2.0/5</span>
<span class="text-label-md font-label-md text-outline mx-xs">•</span>
<span class="text-label-md font-label-md text-outline">5 giờ trước</span>
</div>
</div>
</div>
<div class="bg-red-50 text-error px-sm py-xs rounded-lg text-label-md font-bold flex items-center gap-xs">
<span class="w-2 h-2 rounded-full bg-error"></span>
                                Tiêu cực
                            </div>
</div>
<div class="space-y-sm">
<div class="flex items-center justify-between">
<div class="flex items-center gap-sm">
<span class="material-symbols-outlined text-outline text-[18px]" data-icon="language">language</span>
<span class="text-label-md font-label-md text-on-surface-variant">Tiếng Anh (Gốc)</span>
</div>
<button class="flex items-center gap-xs text-primary font-bold text-label-md hover:underline">
<span class="material-symbols-outlined text-[16px]" data-icon="translate">translate</span>
                                    Xem bản dịch
                                </button>
</div>
<p class="text-body-md text-on-surface line-clamp-3">
                                Very disappointed with the room cleanliness. Found dust on the bedside table and the bathroom floor was slippery. The air conditioning was also making a loud noise all night. Not worth the high price.
                            </p>
<button class="text-primary font-bold text-label-md hover:underline">Xem thêm</button>
</div>
<div class="flex flex-wrap gap-sm">
<span class="flex items-center gap-xs bg-red-50 border border-error/20 px-sm py-xs rounded-lg text-label-md font-label-md text-error">
<span class="material-symbols-outlined text-error text-[14px]" data-icon="cancel">cancel</span>
                                [Phòng ở]
                            </span>
<span class="flex items-center gap-xs bg-surface-container-low border border-outline-variant px-sm py-xs rounded-lg text-label-md font-label-md">
<span class="material-symbols-outlined text-primary text-[14px]" data-icon="check_circle">check_circle</span>
                                [Vị trí]
                            </span>
</div>
<div class="pt-md border-t border-outline-variant flex flex-wrap justify-between items-center gap-md">
<div class="flex gap-sm">
<button class="px-md py-sm border border-outline-variant rounded-lg font-label-md text-on-surface hover:bg-surface-container-low transition-colors">Xem chi tiết</button>
<button class="px-md py-sm border border-outline-variant rounded-lg font-label-md text-on-surface hover:bg-surface-container-low transition-colors">Đánh dấu đã xử lý</button>
</div>
<button class="flex items-center gap-sm px-lg py-sm bg-primary-container text-white rounded-lg font-bold hover:bg-surface-tint transition-all shadow-sm" data-route="/reviews/reply">
<span class="material-symbols-outlined text-[20px]" data-icon="auto_awesome">auto_awesome</span>
                                Gợi ý phản hồi AI
                            </button>
</div>
</div>
</div>
<!-- Card 3: Neutral Review -->
<div class="bg-surface-container-lowest p-lg rounded-xl border border-outline-variant shadow-sm hover:shadow-md transition-shadow group">
<div class="flex flex-col gap-md">
<div class="flex justify-between items-start">
<div class="flex items-center gap-md">
<div class="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center">
<span class="material-symbols-outlined text-primary" data-icon="google">google</span>
</div>
<div>
<div class="flex items-center gap-sm">
<span class="font-bold text-on-surface">Kim Soo-hyun</span>
<span class="bg-surface-container-low px-sm py-base rounded-full text-[10px] font-bold text-on-surface-variant uppercase border border-outline-variant">Google Maps</span>
</div>
<div class="flex items-center gap-xs mt-xs">
<div class="flex text-yellow-500">
<span class="material-symbols-outlined text-[16px]" data-icon="star" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined text-[16px]" data-icon="star" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined text-[16px]" data-icon="star" style="font-variation-settings: 'FILL' 1;">star</span>
<span class="material-symbols-outlined text-[16px]" data-icon="star_outline">star_outline</span>
<span class="material-symbols-outlined text-[16px]" data-icon="star_outline">star_outline</span>
</div>
<span class="text-label-md font-label-md text-on-surface-variant">3.0/5</span>
<span class="text-label-md font-label-md text-outline mx-xs">•</span>
<span class="text-label-md font-label-md text-outline">Hôm qua</span>
</div>
</div>
</div>
<div class="bg-yellow-50 text-on-tertiary-container px-sm py-xs rounded-lg text-label-md font-bold flex items-center gap-xs">
<span class="w-2 h-2 rounded-full bg-yellow-500"></span>
                                Trung tính
                            </div>
</div>
<div class="space-y-sm">
<div class="flex items-center justify-between">
<div class="flex items-center gap-sm">
<span class="material-symbols-outlined text-outline text-[18px]" data-icon="language">language</span>
<span class="text-label-md font-label-md text-on-surface-variant">Tiếng Hàn (Gốc)</span>
</div>
<button class="flex items-center gap-xs text-primary font-bold text-label-md hover:underline">
<span class="material-symbols-outlined text-[16px]" data-icon="translate">translate</span>
                                    Xem bản dịch
                                </button>
</div>
<p class="text-body-md text-on-surface line-clamp-3">
                                리조트의 위치는 정말 좋습니다. 하지만 시설이 조금 오래된 느낌이 들고, 수영장에 사람이 너무 많아서 이용하기 불편했습니다. 직원들은 친절했습니다.
                            </p>
<button class="text-primary font-bold text-label-md hover:underline">Xem thêm</button>
</div>
<div class="flex flex-wrap gap-sm">
<span class="flex items-center gap-xs bg-surface-container-low border border-outline-variant px-sm py-xs rounded-lg text-label-md font-label-md">
<span class="material-symbols-outlined text-primary text-[14px]" data-icon="check_circle">check_circle</span>
                                [Vị trí]
                            </span>
<span class="flex items-center gap-xs bg-red-50 border border-error/20 px-sm py-xs rounded-lg text-label-md font-label-md text-error">
<span class="material-symbols-outlined text-error text-[14px]" data-icon="cancel">cancel</span>
                                [Cơ sở vật chất]
                            </span>
<span class="flex items-center gap-xs bg-surface-container-low border border-outline-variant px-sm py-xs rounded-lg text-label-md font-label-md">
<span class="material-symbols-outlined text-primary text-[14px]" data-icon="check_circle">check_circle</span>
                                [Nhân viên]
                            </span>
</div>
<div class="pt-md border-t border-outline-variant flex flex-wrap justify-between items-center gap-md">
<div class="flex gap-sm">
<button class="px-md py-sm border border-outline-variant rounded-lg font-label-md text-on-surface hover:bg-surface-container-low transition-colors">Xem chi tiết</button>
<button class="px-md py-sm border border-outline-variant rounded-lg font-label-md text-on-surface hover:bg-surface-container-low transition-colors">Đánh dấu đã xử lý</button>
</div>
<button class="flex items-center gap-sm px-lg py-sm bg-primary-container text-white rounded-lg font-bold hover:bg-surface-tint transition-all shadow-sm" data-route="/reviews/reply">
<span class="material-symbols-outlined text-[20px]" data-icon="auto_awesome">auto_awesome</span>
                                Gợi ý phản hồi AI
                            </button>
</div>
</div>
</div>
</div>
<!-- Pagination -->
<div class="flex flex-col md:flex-row justify-between items-center bg-surface-container-lowest p-md rounded-xl border border-outline-variant mt-xl gap-md">
<span class="text-label-md font-label-md text-on-surface-variant">1 - 20 trong 1,247 đánh giá</span>
<div class="flex items-center gap-sm">
<button class="p-sm rounded-lg border border-outline-variant hover:bg-surface-container-low:opacity-50:cursor-pointer">
<span class="material-symbols-outlined" data-icon="chevron_left">chevron_left</span>
</button>
<div class="flex gap-xs">
<button class="w-10 h-10 rounded-lg bg-primary-container text-white font-bold text-label-md">1</button>
<button class="w-10 h-10 rounded-lg border border-outline-variant hover:bg-surface-container-low font-label-md text-on-surface">2</button>
<button class="w-10 h-10 rounded-lg border border-outline-variant hover:bg-surface-container-low font-label-md text-on-surface">3</button>
<span class="w-10 h-10 flex items-center justify-center text-outline">...</span>
<button class="w-10 h-10 rounded-lg border border-outline-variant hover:bg-surface-container-low font-label-md text-on-surface">63</button>
</div>
<button class="p-sm rounded-lg border border-outline-variant hover:bg-surface-container-low">
<span class="material-symbols-outlined" data-icon="chevron_right">chevron_right</span>
</button>
</div>
</div>
</div>
<!-- Footer -->
<footer class="w-full py-xl bg-surface-bright border-t border-outline-variant">
<div class="flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto px-lg">
<div class="mb-md md:mb-0">
${BRAND_FOOTER_WORDMARK_HTML}
<p class="text-on-surface-variant font-body-sm text-body-sm mt-xs">© 2024 ReviewAI Tourism Intelligence. All rights reserved.</p>
</div>
<div class="flex flex-wrap justify-center gap-lg">
<a class="text-on-surface-variant font-label-md text-label-md hover:text-primary transition-colors" href="#">Privacy Policy</a>
<a class="text-on-surface-variant font-label-md text-label-md hover:text-primary transition-colors" href="#">Terms of Service</a>
<a class="text-on-surface-variant font-label-md text-label-md hover:text-primary transition-colors" href="#">Contact Support</a>
<a class="text-on-surface-variant font-label-md text-label-md hover:text-primary transition-colors" href="#">API Documentation</a>
</div>
</div>
</footer>`;
