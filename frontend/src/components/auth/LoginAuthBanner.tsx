'use client';

import { useSearchParams } from 'next/navigation';

export function LoginAuthBanner() {
  const searchParams = useSearchParams();
  const expired = searchParams.get('expired') === 'true';
  const reset = searchParams.get('reset') === 'true';

  if (!expired && !reset) return null;

  return (
    <div className="fixed left-1/2 top-4 z-[110] w-[min(92vw,28rem)] -translate-x-1/2">
      {expired && (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 shadow-lg"
        >
          Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.
        </div>
      )}
      {reset && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 shadow-lg"
        >
          Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.
        </div>
      )}
    </div>
  );
}
