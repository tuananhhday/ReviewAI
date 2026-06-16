import { saveAuthSession, type AuthSession } from '@/lib/auth-session';

export type AuthUser = {
  id?: string;
  email?: string;
  fullName?: string;
  role?: string;
};

type AuthResponse = {
  accessToken?: string;
  user?: AuthUser;
  error?: string;
  message?: string | string[];
};

function parseErrorMessage(data: AuthResponse, fallback: string): string {
  if (typeof data.error === 'string' && data.error.trim()) return data.error;
  if (Array.isArray(data.message)) return data.message.join(', ');
  if (typeof data.message === 'string' && data.message.trim()) return data.message;
  return fallback;
}

async function postAuth(path: string, body: Record<string, unknown>): Promise<AuthSession> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = (await response.json().catch(() => ({}))) as AuthResponse;

  if (!response.ok) {
    throw new Error(parseErrorMessage(data, 'Yêu cầu xác thực thất bại. Vui lòng thử lại.'));
  }

  const accessToken = typeof data.accessToken === 'string' ? data.accessToken : '';
  if (!accessToken) {
    throw new Error('Máy chủ không trả về token đăng nhập.');
  }

  const session: AuthSession = {
    accessToken,
    email: data.user?.email ?? String(body.email ?? ''),
    fullName: data.user?.fullName,
    role: data.user?.role,
  };

  saveAuthSession(session);
  return session;
}

export async function loginWithCredentials(email: string, password: string): Promise<AuthSession> {
  return postAuth('/api/auth/login', { email, password });
}

export async function registerAccount(input: {
  fullName: string;
  email: string;
  password: string;
}): Promise<AuthSession> {
  return postAuth('/api/auth/register', input);
}
