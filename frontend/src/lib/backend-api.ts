type BackendRequestOptions = RequestInit & {
  auth?: boolean;
  timeoutMs?: number;
};

type LoginResponse = {
  accessToken?: unknown;
};

let cachedAccessToken: string | null = process.env.BACKEND_ACCESS_TOKEN ?? null;
let loginPromise: Promise<string | null> | null = null;

export class BackendApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'BackendApiError';
  }
}

export function getBackendBaseUrl(): string | null {
  const value = process.env.BACKEND_API_URL?.trim();
  return value ? value.replace(/\/+$/, '') : null;
}

export function getBackendHotelId(): string | null {
  const fromEnv = process.env.BACKEND_DEMO_HOTEL_ID?.trim();
  return fromEnv || null;
}

export function isBackendConfigured(): boolean {
  return Boolean(getBackendBaseUrl() && getBackendHotelId());
}

export async function fetchBackend<T>(
  apiPath: string,
  options: BackendRequestOptions = {},
): Promise<T> {
  const baseUrl = getBackendBaseUrl();
  if (!baseUrl) throw new BackendApiError('BACKEND_API_URL is not configured');

  const headers = new Headers(options.headers);
  const isFormData =
    typeof FormData !== 'undefined' && options.body instanceof FormData;
  if (options.body && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (options.auth) {
    const token = await getAccessToken(baseUrl);
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  const configuredTimeoutMs = Number(process.env.BACKEND_API_TIMEOUT_MS ?? '');
  const timeoutMs =
    options.timeoutMs ??
    (Number.isFinite(configuredTimeoutMs) && configuredTimeoutMs > 0
      ? configuredTimeoutMs
      : 2500);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${baseUrl}${apiPath}`, {
      ...options,
      headers,
      signal: controller.signal,
      cache: 'no-store',
    });

    if (!response.ok) {
      if (response.status === 401) cachedAccessToken = null;
      throw new BackendApiError(
        `Backend request failed: ${apiPath} returned ${response.status}`,
        response.status,
      );
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof BackendApiError) throw error;
    if (error instanceof Error) {
      throw new BackendApiError(`Backend request failed: ${error.message}`);
    }
    throw new BackendApiError('Backend request failed');
  } finally {
    clearTimeout(timeout);
  }
}

async function getAccessToken(baseUrl: string): Promise<string | null> {
  if (cachedAccessToken) return cachedAccessToken;
  if (loginPromise) return loginPromise;

  const email = process.env.BACKEND_ADMIN_EMAIL?.trim();
  const password = process.env.BACKEND_ADMIN_PASSWORD?.trim();
  if (!email || !password) return null;

  loginPromise = login(baseUrl, email, password).finally(() => {
    loginPromise = null;
  });

  return loginPromise;
}

async function login(
  baseUrl: string,
  email: string,
  password: string,
): Promise<string | null> {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
    cache: 'no-store',
  });

  if (!response.ok) return null;

  const data = (await response.json()) as LoginResponse;
  cachedAccessToken =
    typeof data.accessToken === 'string' ? data.accessToken : null;

  return cachedAccessToken;
}
