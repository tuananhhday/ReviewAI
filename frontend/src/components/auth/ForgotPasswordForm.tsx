'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthPublicShell } from '@/components/auth/AuthPublicShell';
import {
  requestPasswordResetOtp,
  verifyPasswordResetOtp,
} from '@/services/password-reset';

const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SEC = 60;

function OtpInput({
  value,
  onChange,
  disabled,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  const focusIndex = (index: number) => {
    refs.current[index]?.focus();
  };

  const updateDigit = (index: number, digit: string) => {
    const next = [...value];
    next[index] = digit;
    onChange(next);
    if (digit && index < OTP_LENGTH - 1) focusIndex(index + 1);
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !value[index] && index > 0) {
      focusIndex(index - 1);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array.from({ length: OTP_LENGTH }, (_, i) => pasted[i] ?? '');
    onChange(next);
    focusIndex(Math.min(pasted.length, OTP_LENGTH - 1));
  };

  return (
    <div className="flex justify-center gap-2">
      {value.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          value={digit}
          disabled={disabled}
          aria-label={`Chữ số OTP ${index + 1}`}
          className="login-input h-12 w-11 rounded-lg border bg-white text-center text-lg font-bold outline-none focus:border-primary focus:ring-4 focus:ring-primary-container/10"
          onChange={(event) => {
            const char = event.target.value.replace(/\D/g, '').slice(-1);
            updateDigit(index, char);
          }}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
        />
      ))}
    </div>
  );
}

export function ForgotPasswordForm() {
  const router = useRouter();
  const [stage, setStage] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(() => Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((current) => (current > 0 ? current - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const sendOtp = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      await requestPasswordResetOtp(email.trim());
      setStage('otp');
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setCooldown(RESEND_COOLDOWN_SEC);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Không thể gửi OTP.';
      setError(message.includes('quá nhiều') ? 'Đã gửi quá nhiều lần. Vui lòng thử lại sau.' : message);
    } finally {
      setLoading(false);
    }
  }, [email]);

  const handleEmailSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validateEmail(email.trim())) {
      setError('Vui lòng nhập email hợp lệ.');
      return;
    }
    await sendOtp();
  };

  const handleOtpSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const otp = otpDigits.join('');
    if (otp.length !== OTP_LENGTH) {
      setError('Vui lòng nhập đủ 6 chữ số OTP.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const resetToken = await verifyPasswordResetOtp(email.trim(), otp);
      router.push(`/reset-password?token=${encodeURIComponent(resetToken)}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'OTP sai hoặc đã hết hạn.';
      if (message.toLowerCase().includes('otp') || message.toLowerCase().includes('hết hạn')) {
        setError('OTP sai hoặc đã hết hạn.');
      } else {
        setError('Email không tồn tại hoặc OTP không hợp lệ.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPublicShell
      title={stage === 'email' ? 'Quên mật khẩu?' : 'Nhập mã OTP'}
      subtitle={
        stage === 'email'
          ? 'Nhập email công việc của bạn. ReviewAI sẽ gửi mã OTP nếu email tồn tại trong hệ thống.'
          : `Chúng tôi đã gửi mã 6 chữ số tới ${email}. Mã có hiệu lực 15 phút.`
      }
      heroTitle={
        <>
          Khôi phục quyền truy cập <span className="text-primary-fixed-dim">an toàn.</span>
        </>
      }
      heroDescription="Xác thực bằng mã OTP gửi qua email công việc để đặt lại mật khẩu và quay lại dashboard vận hành."
      featureItems={[
        { icon: 'mail_lock', text: 'OTP hết hạn sau 15 phút' },
        { icon: 'verified_user', text: 'Xác thực theo email doanh nghiệp' },
        { icon: 'support_agent', text: 'Có hỗ trợ nếu tài khoản bị khóa' },
      ]}
    >
      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-md py-sm text-body-sm font-body-sm text-rose-800" role="alert">
          {error}
        </p>
      )}

      {stage === 'email' ? (
        <form className="space-y-lg" onSubmit={handleEmailSubmit}>
          <div className="space-y-xs">
            <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="reset-email">
              Email công việc
            </label>
            <input
              id="reset-email"
              name="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="example@tourism.com"
              className="login-input w-full px-md py-md rounded-lg border bg-white transition-all font-body-md text-body-md"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="login-primary-button w-full text-on-primary py-md px-lg rounded-lg font-headline-sm text-headline-sm active:scale-95 transition-all disabled:opacity-70"
          >
            {loading ? 'Đang gửi…' : 'Gửi mã OTP'}
          </button>
        </form>
      ) : (
        <form className="space-y-lg" onSubmit={handleOtpSubmit}>
          <OtpInput value={otpDigits} onChange={setOtpDigits} disabled={loading} />
          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="login-primary-button w-full text-on-primary py-md px-lg rounded-lg font-headline-sm text-headline-sm active:scale-95 transition-all disabled:opacity-70"
          >
            {loading ? 'Đang xác thực…' : 'Xác nhận OTP'}
          </button>
          <button
            type="button"
            disabled={loading || cooldown > 0}
            onClick={() => void sendOtp()}
            className="w-full border border-outline-variant text-on-surface py-md px-lg rounded-lg font-label-md text-label-md hover:bg-surface-container-low transition-all disabled:opacity-60"
          >
            {cooldown > 0 ? `Gửi lại OTP (${cooldown}s)` : 'Gửi lại OTP'}
          </button>
        </form>
      )}

      <div className="text-center">
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          Nhớ mật khẩu rồi?{' '}
          <Link className="text-primary font-bold hover:underline" href="/login">
            Đăng nhập
          </Link>
        </p>
      </div>
    </AuthPublicShell>
  );
}
