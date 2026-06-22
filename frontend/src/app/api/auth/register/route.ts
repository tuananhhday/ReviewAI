import { NextResponse } from 'next/server';
import { getBackendBaseUrl } from '@/lib/backend-api';

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    fullName?: unknown;
    email?: unknown;
    password?: unknown;
  } | null;

  const fullName = typeof body?.fullName === 'string' ? body.fullName.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!fullName || !email || !password) {
    return NextResponse.json({ error: 'Họ tên, email và mật khẩu là bắt buộc.' }, { status: 400 });
  }

  if (password.length < 6) {
    return NextResponse.json({ error: 'Mật khẩu phải có ít nhất 6 ký tự.' }, { status: 400 });
  }

  const baseUrl = getBackendBaseUrl();
  if (!baseUrl) {
    return NextResponse.json(
      { error: 'Backend chưa được cấu hình. Thiết lập BACKEND_API_URL trong .env.local.' },
      { status: 503 },
    );
  }

  try {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, password }),
      cache: 'no-store',
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message =
        typeof data.message === 'string'
          ? data.message
          : Array.isArray(data.message)
            ? data.message.join(', ')
            : 'Không thể tạo tài khoản. Vui lòng thử lại.';
      return NextResponse.json({ error: message }, { status: response.status });
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: 'Không thể kết nối máy chủ xác thực. Vui lòng thử lại.' },
      { status: 502 },
    );
  }
}
