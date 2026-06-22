import { NextResponse } from 'next/server';
import { proxyAuthRequest } from '@/lib/auth-api-proxy';

function mapPasswordError(message: string): string {
  if (message.includes('at least 8')) return 'Mật khẩu phải có ít nhất 8 ký tự.';
  if (message.includes('one number')) return 'Mật khẩu phải có ít nhất 1 chữ số.';
  if (message.includes('uppercase')) return 'Mật khẩu phải có ít nhất 1 chữ hoa.';
  if (message.toLowerCase().includes('invalid') || message.toLowerCase().includes('expired')) {
    return 'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.';
  }
  return message;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    reset_token?: unknown;
    new_password?: unknown;
  } | null;

  const reset_token = typeof body?.reset_token === 'string' ? body.reset_token : '';
  const new_password = typeof body?.new_password === 'string' ? body.new_password : '';

  if (!reset_token || !new_password) {
    return NextResponse.json({ error: 'Token và mật khẩu mới là bắt buộc.' }, { status: 400 });
  }

  try {
    const result = await proxyAuthRequest<{ message: string }>('/auth/reset-password', {
      reset_token,
      new_password,
    });
    return NextResponse.json(result);
  } catch (error) {
    const raw = error instanceof Error ? error.message : 'Không thể đặt lại mật khẩu.';
    return NextResponse.json({ error: mapPasswordError(raw) }, { status: 400 });
  }
}
