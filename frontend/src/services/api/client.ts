import { API_BASE as RESOLVED_API_BASE } from '@/utils/base';

const API_BASE = RESOLVED_API_BASE;

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: unknown;
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const clean = path.startsWith('/') ? path : '/' + path;
  const base = API_BASE.replace(/\/+$/, '');
  // API_BASE is normalized to absolute/absolute-path by utils/base.ts.
  const url = base.startsWith('http') || base.startsWith('/')
    ? base + clean
    : new URL(base + '/', window.location.href).origin + new URL(base + '/', window.location.href).pathname.replace(/\/+$/, '') + clean;

  const response = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: { Accept: 'application/json', ...(init.headers || {}) },
  });

  const raw = (await response.text()).replace(/^\uFEFF/, '');
  let body: ApiEnvelope<T> | null = null;
  try {
    body = raw ? (JSON.parse(raw) as ApiEnvelope<T>) : null;
  } catch {
    throw new ApiError('The server returned an unexpected response.', response.status);
  }

  if (!response.ok || !body || body.success === false) {
    throw new ApiError(body?.message || 'Request failed (' + response.status + ')', response.status);
  }

  return (body.data ?? (body as unknown)) as T;
}

export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  return request<T>(path, { method: 'GET', signal });
}

export async function apiPost<T>(path: string, payload: unknown): Promise<T> {
  return request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
