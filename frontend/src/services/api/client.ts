import { apiCandidates } from '@/utils/base';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type ApiEnvelope<T> = {
  success?: boolean;
  data?: T;
  message?: string;
};

async function readEnvelope<T>(response: Response): Promise<{ body: ApiEnvelope<T> | null; raw: string }> {
  const raw = (await response.text()).replace(/^\uFEFF/, '');
  let body: ApiEnvelope<T> | null = null;
  try {
    body = raw ? (JSON.parse(raw) as ApiEnvelope<T>) : null;
  } catch {
    body = null;
  }
  return { body, raw };
}

function shouldRetry(response: Response, raw: string, body: unknown): boolean {
  if (response.status === 404) return true;
  const t = raw.trim().toLowerCase();
  if (!body && (t.startsWith('<!doctype') || t.startsWith('<html') || t.includes('<body'))) return true;
  return false;
}

function toQueryRoute(url: string): string | null {
  try {
    const base = typeof window !== 'undefined' ? window.location.origin : 'http://localhost';
    const u = new URL(url, base);
    const m = u.pathname.match(/^(.*\/api)\/([^\/?#]+)\/([^\/?#]+?)(?:\.php)?\/?$/i);
    if (!m) return null;
    u.pathname = m[1] + '/index.php';
    u.searchParams.set('route', `${m[2]}/${m[3]}`);
    return u.toString();
  } catch {
    return null;
  }
}

export const AUTH_EXPIRED_EVENT = 'isnm:auth-expired';

function notifyAuthExpired(status: number) {
  if (status !== 401 || typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const clean = '/' + path.replace(/^\//, '');
  const candidates = apiCandidates(clean);
  const expanded: string[] = [];
  for (const c of candidates) {
    // Try the canonical router (/api/index.php?route=...) first so we never
    // emit a 404 for a pretty URL that is not backed by a physical file.
    const q = toQueryRoute(c);
    if (q) expanded.push(q);
    expanded.push(c);
  }
  const uniq = Array.from(new Set(expanded));
  let lastError: unknown = null;

  for (let i = 0; i < uniq.length; i++) {
    const url = uniq[i];
    try {
      const response = await fetch(url, {
        credentials: 'include',
        ...init,
        headers: {
          Accept: 'application/json',
          ...(init.headers || {}),
        },
      });
      const { body, raw } = await readEnvelope<T>(response);
      const ok = response.ok && !!body && body.success !== false;
      if (ok) return (body!.data ?? (body as unknown)) as T;
      if (i < uniq.length - 1 && shouldRetry(response, raw, body)) continue;
      notifyAuthExpired(response.status);
      if (body?.message) throw new ApiError(body.message, response.status);
      if (!response.ok) throw new ApiError('Request failed (' + response.status + ')', response.status);
      throw new ApiError('The server returned an unexpected response.', response.status);
    } catch (err) {
      lastError = err;
      if (err instanceof ApiError && err.status && err.status !== 404) throw err;
      if (i === uniq.length - 1) break;
    }
  }

  if (lastError instanceof ApiError) throw lastError;
  throw new ApiError('Unable to reach the ISNM API. Please refresh or check your connection.', 0);
}

export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  return request<T>(path, { method: 'GET', signal });
}

export async function apiPost<T>(
  path: string,
  payload: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const isForm = typeof FormData !== 'undefined' && payload instanceof FormData;
  return request<T>(path, {
    method: 'POST',
    body: isForm ? (payload as BodyInit) : JSON.stringify(payload ?? {}),
    signal,
    headers: isForm ? undefined : { 'Content-Type': 'application/json' },
  });
}

