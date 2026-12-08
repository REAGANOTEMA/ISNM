// Path-agnostic base URLs.
//
// Works when the app is served from:
//   - /app/            (hosting domain root)
//   - /ISNM/app/       (XAMPP subfolder)
//   - or any other parent folder, as long as the app lives in an `app/`
//     directory that is a SIBLING of the PHP site (api/, images/, uploads/, *.php).

const RAW_BASE = import.meta.env.BASE_URL || '/';

function detectAppBase(): string {
  // 1) Explicit absolute base configured at build time.
  if (RAW_BASE !== './' && RAW_BASE !== '.' && RAW_BASE !== '/') {
    return RAW_BASE.endsWith('/') ? RAW_BASE : `${RAW_BASE}/`;
  }
  // 2) Reliable: derive from this module's URL (works regardless of SPA route depth).
  try {
    const metaUrl = import.meta.url;
    if (metaUrl) {
      const p = new URL(metaUrl).pathname; // e.g. /ISNM/app/assets/index-xxx.js
      const m = p.match(/^(.*\/app)\//i);
      if (m) return `${m[1]}/`;
    }
  } catch { /* ignore */ }
  // 3) Fallback: detect from current page location.
  if (typeof window !== 'undefined') {
    const m = window.location.pathname.match(/^(.*\/app)(?:\/|$)/i);
    if (m) return `${m[1]}/`;
    // No /app/ in URL (served via root rewrite) - resolve relative to document.
    // index.html lives in app/, so './' from it points at app/.
    const resolved = new URL(RAW_BASE === './' ? './' : './', window.location.href).pathname;
    if (/\/app\/?$/i.test(resolved)) return resolved.endsWith('/') ? resolved : resolved + '/';
  }
  return '/app/';
}

export const APP_BASE = detectAppBase();

// Strip the trailing "app/" segment to find the site root hosting /api, /images...
const derivedRoot = /(?:^|\/)app\/?$/i.test(APP_BASE)
  ? APP_BASE.replace(/app\/?$/i, '')
  : APP_BASE;

function normalizeRoot(v: string): string {
  let s = (v || '/').trim();
  if (!s) s = '/';
  if (!/^https?:\/\//i.test(s) && !s.startsWith('/')) {
    s = typeof window !== 'undefined' ? new URL(s, window.location.href).pathname : '/' + s;
  }
  if (!s.endsWith('/')) s += '/';
  return s;
}

export const rootBase = typeof window !== 'undefined' ? normalizeRoot(derivedRoot) : (derivedRoot || '/');

export const stripTrailing = (value: string): string => value.replace(/\/+$/, '');

const env = (name: string): string | undefined => {
  const v = (import.meta.env as Record<string, unknown>)[name];
  return typeof v === 'string' && v.trim() !== '' ? v : undefined;
};

function absUrl(v: string): string {
  const s = v.trim();
  if (/^https?:\/\//i.test(s)) return stripTrailing(s);
  if (s.startsWith('/')) return stripTrailing(s);
  if (typeof window !== 'undefined') return stripTrailing(new URL(s, window.location.href).pathname);
  return stripTrailing('/' + s.replace(/^\/+/, ''));
}

export const API_BASE = absUrl(env('VITE_API_BASE_URL') || `${rootBase}api`);
export const PHP_BASE = absUrl(env('VITE_PHP_BASE_URL') || rootBase);
export const MEDIA_BASE = absUrl(env('VITE_MEDIA_BASE_URL') || rootBase);
