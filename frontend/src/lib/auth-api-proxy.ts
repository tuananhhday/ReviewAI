import { getBackendBaseUrl } from '@/lib/backend-api';

type AuthProxyError = {
  error?: string;
  message?: string | string[];
};

function parseErrorMessage(data: AuthProxyError, status: number): string {
  if (status === 429) return 'Đã gửi quá nhiều lần. Vui lòng thử lại sau.';
  if (typeof data.error === 'string' && data.error.trim()) return data.error;
  if (Array.isArray(data.message)) return data.message.join(', ');
  if (typeof data.message === 'string' && data.message.trim()) return data.message;
  return 'Yêu cầu thất bại. Vui lòng thử lại.';
}

export async function proxyAuthRequest<T>(
  apiPath: string,
  body: Record<string, unknown>,
): Promise<T> {
  const baseUrl = getBackendBaseUrl();
  if (!baseUrl) {
    throw new Error('Backend chưa được cấu hình. Thiết lập BACKEND_API_URL trong .env.local.');
  }

  const response = await fetch(`${baseUrl}/api${apiPath}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  const data = (await response.json().catch(() => ({}))) as AuthProxyError & T;

  if (!response.ok) {
    throw new Error(parseErrorMessage(data, response.status));
  }

  return data;
}
