import { clearSession, readSession, updateTokens } from './session';

declare global {
  interface Window {
    __CMUL_CONFIG__?: { apiUrl?: string; contactEmail?: string };
  }
}

// Runtime config is written by the container entrypoint or injected by the host.
// This lets one built image point at different Railway API domains without a rebuild.
const runtimeRoot = (typeof window !== 'undefined' ? window.__CMUL_CONFIG__?.apiUrl || '' : '')
  .trim()
  .replace(/\/$/, '');
const configuredRoot = (runtimeRoot || (import.meta.env.VITE_API_URL as string | undefined) || '')
  .trim()
  .replace(/\/$/, '');
// Default to same-origin. Vite proxies /api and /socket.io in dev; nginx proxies them in Docker.
const ROOT = configuredRoot || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:4310');
export const API_BASE = ROOT.endsWith('/api') ? ROOT : `${ROOT}/api`;
export const SOCKET_URL = ROOT.replace(/\/api$/, '');

export class ApiError extends Error {
  status: number;
  details?: unknown;
  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

let refreshPromise: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;
  const session = readSession();
  if (!session?.refreshToken) return false;
  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: session.refreshToken }),
      });
      if (!response.ok) {
        clearSession();
        return false;
      }
      const data = (await response.json()) as { accessToken: string; refreshToken: string };
      updateTokens(data.accessToken, data.refreshToken);
      return true;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  auth?: boolean;
  retry?: boolean;
  rawBody?: BodyInit;
}

export async function request<T = any>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, auth = true, retry = true, rawBody, headers, ...rest } = options;
  const session = readSession();
  const finalHeaders = new Headers(headers);
  if (body !== undefined && !(body instanceof FormData)) finalHeaders.set('Content-Type', 'application/json');
  if (auth && session?.accessToken) finalHeaders.set('Authorization', `Bearer ${session.accessToken}`);
  const response = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: finalHeaders,
    body: rawBody ?? (body !== undefined ? JSON.stringify(body) : undefined),
  });
  if (response.status === 401 && auth && retry) {
    const refreshed = await refreshSession();
    if (refreshed) return request<T>(path, { ...options, retry: false });
    clearSession();
  }
  if (!response.ok) {
    let payload: any = null;
    try {
      payload = await response.json();
    } catch {
      /* non-JSON */
    }
    const message =
      (Array.isArray(payload?.message) ? payload.message.join(' ') : payload?.message) ||
      (response.status === 429 ? 'Too many requests. Take a breath and try again.' : 'Request failed. Please try again.');
    throw new ApiError(response.status, message, payload);
  }
  if (response.status === 204) return undefined as T;
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const api = {
  get: <T = any>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: 'GET' }),
  post: <T = any>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'POST', body }),
  put: <T = any>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'PUT', body }),
  patch: <T = any>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T = any>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: 'DELETE' }),
};

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return 'Something went wrong. Please try again.';
}
