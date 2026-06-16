import { NextResponse } from 'next/server';
import { proxyAuthRequest } from '@/lib/auth-api-proxy';

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const email = typeof body?.email === 'string' ? body.email.trim() : '';

  if (!email) {
    return NextResponse.json({ error: 'Email là bắt buộc.' }, { status: 400 });
  }

  try {
    const result = await proxyAuthRequest<{ message: string }>('/auth/forgot-password', { email });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Không thể gửi OTP.';
    const status = message.includes('quá nhiều') ? 429 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
