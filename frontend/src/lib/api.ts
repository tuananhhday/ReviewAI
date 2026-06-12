/**
 * Gọi API nội bộ (cùng domain). Dùng khi component client cần fetch.
 * Server Component nên gọi trực tiếp service thay vì fetch.
 */
export async function fetchApi<T>(path: string, init?: RequestInit): Promise<T> {
  const base =
    typeof window === 'undefined'
      ? process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
      : '';

  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  if (!res.ok) {
    throw new Error(`API ${path} failed: ${res.status}`);
  }

  return res.json() as Promise<T>;
}

/** Giả lập độ trễ mạng/DB — dùng trong service layer. */
export async function simulateLatency(ms = 50): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}
