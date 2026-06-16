type ApiError = { error?: string };

async function postJson<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = (await response.json().catch(() => ({}))) as T & ApiError;

  if (!response.ok) {
    throw new Error(data.error ?? 'Yêu cầu thất bại.');
  }

  return data;
}

export async function requestPasswordResetOtp(email: string): Promise<void> {
  await postJson<{ message: string }>('/api/auth/forgot-password', { email });
}

export async function verifyPasswordResetOtp(
  email: string,
  otp: string,
): Promise<string> {
  const data = await postJson<{ reset_token: string }>('/api/auth/verify-otp', { email, otp });
  return data.reset_token;
}

export async function resetPasswordWithToken(
  resetToken: string,
  newPassword: string,
): Promise<void> {
  await postJson<{ message: string }>('/api/auth/reset-password', {
    reset_token: resetToken,
    new_password: newPassword,
  });
}

export function getPasswordStrength(password: string): 'weak' | 'medium' | 'strong' | 'empty' {
  if (!password) return 'empty';
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  if (score <= 2) return 'weak';
  if (score <= 4) return 'medium';
  return 'strong';
}

export const passwordStrengthLabel: Record<
  'weak' | 'medium' | 'strong' | 'empty',
  string
> = {
  empty: '',
  weak: 'Yếu',
  medium: 'Trung bình',
  strong: 'Mạnh',
};

export function validateResetPassword(password: string, confirm: string): string | null {
  if (password.length < 8) return 'Mật khẩu phải có ít nhất 8 ký tự.';
  if (!/[0-9]/.test(password)) return 'Mật khẩu phải có ít nhất 1 chữ số.';
  if (!/[A-Z]/.test(password)) return 'Mật khẩu phải có ít nhất 1 chữ hoa.';
  if (password !== confirm) return 'Mật khẩu xác nhận không khớp.';
  return null;
}
