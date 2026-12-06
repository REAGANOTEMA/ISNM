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

/** Typed JSON GET against the existing PHP API router (same-origin, session cookies). */
export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  const url = `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;

  const response = await fetch(url, {
    method: 'GET',
    credentials: 'include',
    headers: { Accept: 'application/json' },
    signal,
  });

  const raw = (await response.text()).replace(/^\uFEFF/, '');
  let body: ApiEnvelope<T> | null = null;

  try {
    body = raw ? (JSON.parse(raw) as ApiEnvelope<T>) : null;
  } catch {
    throw new ApiError('The server returned an unexpected response.', response.status);
  }

  if (!response.ok || !body || body.success === false) {
    throw new ApiError(body?.message || `Request failed (${response.status})`, response.status);
  }

  return (body.data ?? (body as unknown)) as T;
}

/** Typed JSON POST against the PHP API router (same-origin, session cookies). */
export async function apiPost<T>(path: string, payload: unknown): Promise<T> {
  const url = `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;

  const response = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });

  const raw = (await response.text()).replace(/^\uFEFF/, '');
  let body: ApiEnvelope<T> | null = null;

  try {
    body = raw ? (JSON.parse(raw) as ApiEnvelope<T>) : null;
  } catch {
    throw new ApiError('The server returned an unexpected response.', response.status);
  }

  if (!response.ok || !body || body.success === false) {
    throw new ApiError(body?.message || `Request failed (${response.status})`, response.status);
  }

  return (body.data ?? (body as unknown)) as T;
}
