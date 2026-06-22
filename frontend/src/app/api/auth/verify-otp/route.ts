import { NextResponse } from 'next/server';
import { proxyAuthRequest } from '@/lib/auth-api-proxy';

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    email?: unknown;
    otp?: unknown;
  } | null;

  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const otp = typeof body?.otp === 'string' ? body.otp.trim() : '';

  if (!email || !otp) {
    return NextResponse.json({ error: 'Email và OTP là bắt buộc.' }, { status: 400 });
  }

  try {
    const result = await proxyAuthRequest<{ reset_token: string }>('/auth/verify-otp', {
      email,
      otp,
    });
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'OTP sai hoặc đã hết hạn.';
    const normalized =
      message.toLowerCase().includes('invalid') || message.toLowerCase().includes('expired')
        ? 'OTP sai hoặc đã hết hạn.'
        : message;
    return NextResponse.json({ error: normalized }, { status: 401 });
  }
}
