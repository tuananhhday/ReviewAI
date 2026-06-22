'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthPublicShell } from '@/components/auth/AuthPublicShell';
import { showFlashMessage } from '@/lib/ui-feedback';
import {
  getPasswordStrength,
  passwordStrengthLabel,
  resetPasswordWithToken,
  validateResetPassword,
} from '@/services/password-reset';

function strengthBarClass(strength: ReturnType<typeof getPasswordStrength>): string {
  if (strength === 'weak') return 'bg-rose-500 w-1/3';
  if (strength === 'medium') return 'bg-amber-500 w-2/3';
  if (strength === 'strong') return 'bg-emerald-500 w-full';
  return 'bg-slate-200 w-0';
}

function strengthTextClass(strength: ReturnType<typeof getPasswordStrength>): string {
  if (strength === 'weak') return 'text-rose-700';
  if (strength === 'medium') return 'text-amber-700';
  if (strength === 'strong') return 'text-emerald-700';
  return 'text-slate-500';
}

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resetToken = searchParams.get('token') ?? '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const strength = getPasswordStrength(password);

  useEffect(() => {
    if (!resetToken) {
      router.replace('/forgot-password');
    }
  }, [resetToken, router]);

  if (!resetToken) {
    return null;
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const validationError = validateResetPassword(password, confirmPassword);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await resetPasswordWithToken(resetToken, password);
      setSuccess(true);
      showFlashMessage('Đặt lại mật khẩu thành công.');
      window.setTimeout(() => {
        router.push('/login?reset=true');
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể đặt lại mật khẩu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPublicShell
      title="Đặt lại mật khẩu"
      subtitle="Tạo mật khẩu mới đủ mạnh để bảo vệ tài khoản ReviewAI của bạn."
      heroTitle={
        <>
          Mật khẩu mới, <span className="text-primary-fixed-dim">an toàn hơn.</span>
        </>
      }
      heroDescription="Hoàn tất bước cuối để khôi phục quyền truy cập vào dashboard phân tích vận hành."
      featureItems={[
        { icon: 'lock_reset', text: 'Mã OTP đã được xác thực' },
        { icon: 'shield', text: 'Mật khẩu được mã hóa bcrypt' },
        { icon: 'login', text: 'Đăng nhập lại sau khi hoàn tất' },
      ]}
    >
      {success ? (
        <div className="login-auth-card rounded-lg border border-emerald-200 bg-emerald-50 p-md text-center">
          <p className="font-headline-sm text-headline-sm text-emerald-900">Đặt lại mật khẩu thành công!</p>
          <p className="mt-2 font-body-sm text-body-sm text-emerald-800">Đang chuyển về trang đăng nhập…</p>
        </div>
      ) : (
        <form className="space-y-lg" onSubmit={handleSubmit}>
          {error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-md py-sm text-body-sm font-body-sm text-rose-800" role="alert">
              {error}
            </p>
          )}

          <div className="space-y-xs">
            <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="new-password">
              Mật khẩu mới
            </label>
            <div className="relative">
              <input
                id="new-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Tối thiểu 8 ký tự, 1 số, 1 chữ hoa"
                required
                className="login-input w-full px-md py-md pr-12 rounded-lg border bg-white transition-all font-body-md text-body-md"
              />
              <button
                type="button"
                className="login-password-toggle absolute right-md top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                <span className="material-symbols-outlined" data-icon={showPassword ? 'visibility_off' : 'visibility'}>
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
            {password && (
              <div className="mt-2">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className={`h-full transition-all ${strengthBarClass(strength)}`} />
                </div>
                <p className={`mt-1 text-xs font-semibold ${strengthTextClass(strength)}`}>
                  Độ mạnh: {passwordStrengthLabel[strength]}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-xs">
            <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="confirm-password">
              Xác nhận mật khẩu
            </label>
            <input
              id="confirm-password"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Nhập lại mật khẩu mới"
              required
              className="login-input w-full px-md py-md rounded-lg border bg-white transition-all font-body-md text-body-md"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="login-primary-button w-full text-on-primary py-md px-lg rounded-lg font-headline-sm text-headline-sm active:scale-95 transition-all disabled:opacity-70"
          >
            {loading ? 'Đang cập nhật…' : 'Cập nhật mật khẩu'}
          </button>
        </form>
      )}

      <div className="text-center">
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          <Link className="text-primary font-bold hover:underline" href="/login">
            Quay lại đăng nhập
          </Link>
        </p>
      </div>
    </AuthPublicShell>
  );
}
