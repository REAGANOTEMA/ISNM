export const APP_BASE = detectAppBase();
export const IS_APP = APP_BASE.length > 0;

function normalizeAbsoluteBase(path: string): string {
  const p = (path || '/').startsWith('/') ? path : `/${path}`;
  return p.endsWith('/') ? p : `${p}/`;
}

const rootBase = normalizeAbsoluteBase(APP_BASE ? APP_BASE.replace(/\/app\/?$/i, '/') : '/');

// Absolute URLs so API/media resolve correctly on deep SPA routes (e.g. /ISNM/app/programs).
export const API_BASE = `${rootBase}api/`.replace(/\/+/g, '/').replace(':/', '://');
export const PHP_BASE = rootBase;
export const MEDIA_BASE = rootBase;

function detectAppBase(): string {
  // 1) Most reliable: derive from this module's URL (works on localhost /ISNM/app and root hosting).
  try {
    const u = new URL(/* @vite-ignore */ import.meta.url);
    const p = u.pathname;
    const assetIdx = p.toLowerCase().lastIndexOf('/assets/');
    if (assetIdx >= 0) return p.slice(0, assetIdx);
    const appIdx = p.toLowerCase().indexOf('/app/');
    if (appIdx >= 0) return p.slice(0, appIdx + 4);
  } catch {
    // ignore
  }

  // 2) Fallback: runtime location (handles direct loads).
  if (typeof window !== 'undefined') {
    const path = window.location.pathname || '/';
    const m = path.match(/^(.*?\/app)(?:\/|$)/i);
    if (m) return m[1];
  }

  // 3) Vite base fallback.
  const baseUrl = import.meta.env.BASE_URL || '/';
  if (baseUrl !== './' && baseUrl !== '/') return baseUrl.replace(/\/$/, '');
  return '';
}

export function apiUrl(path: string): string {
  const clean = path.replace(/^\//, '');
  return `${API_BASE}${clean}`.replace(/([^:]\/)\/+/g, '$1');
}

export function phpUrl(path: string): string {
  const clean = path.replace(/^\//, '');
  return `${PHP_BASE}${clean}`.replace(/([^:]\/)\/+/g, '$1');
}

export function mediaUrl(path: string): string {
  const clean = path.replace(/^\//, '');
  return `${MEDIA_BASE}${clean}`.replace(/([^:]\/)\/+/g, '$1');
}

export function apiCandidates(path: string): string[] {
  const clean = path.replace(/^\//, '');
  const withPhp = clean.endsWith('.php') ? clean : `${clean}.php`;
  const list = [
    apiUrl(withPhp),
    apiUrl(clean),
    `${rootBase}api/${withPhp}`.replace(/\/+/g, '/'),
    `${rootBase}api/${clean}`.replace(/\/+/g, '/'),
    `/api/${withPhp}`,
    `/api/${clean}`,
    `../api/${withPhp}`,
    `../api/${clean}`,
  ];
  if (typeof window !== 'undefined') {
    const loc = window.location;
    const m = loc.pathname.match(/^(\/[^/]+)\/app\//i);
    const base = m ? m[1] : '';
    const bases = [base, base.toLowerCase(), base.toUpperCase(), '/ISNM', '/isnm', ''];
    for (const b of bases) {
      if (b === '') { list.push(`${loc.origin}/api/${clean}`); continue; }
      list.push(`${b}/api/${clean}`);
      list.push(`${loc.origin}${b}/api/${clean}`);
    }
    list.push(`/ISNM/api/${clean}`);
    list.push(`/isnm/api/${clean}`);
  }
  return Array.from(new Set(list.map((s) => {
    if (/^https?:/i.test(s)) return s.replace(/([^:]\/)\/+/g, '$1');
    return s.replace(/\/+/g, '/');
  })));
}
