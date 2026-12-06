// Path-agnostic base URLs.
//
// Works when the app is served from:
//   - /app/            (hosting domain root)
//   - /ISNM/app/       (XAMPP subfolder)
//   - or any other parent folder, as long as the app lives in an `app/`
//     directory that is a SIBLING of the PHP site (api/, images/, uploads/, *.php).

const RAW_BASE = import.meta.env.BASE_URL || '/';

function detectAppBase(): string {
  if (RAW_BASE !== './' && RAW_BASE !== '.' && RAW_BASE !== '/') {
    return RAW_BASE.endsWith('/') ? RAW_BASE : `${RAW_BASE}/`;
  }
  if (typeof window !== 'undefined') {
    const m = window.location.pathname.match(/^(.*\/app)(?:\/|$)/i);
    if (m) return `${m[1]}/`;
  }
  return '/app/';
}

export const APP_BASE = detectAppBase();

// Strip the trailing "app/" segment to find the site root hosting /api, /images...
export const rootBase = /(?:^|\/)app\/$/i.test(APP_BASE)
  ? APP_BASE.replace(/app\/$/i, '')
  : APP_BASE;

export const stripTrailing = (value: string): string => value.replace(/\/+$/, '');

const env = (name: string): string | undefined => {
  const v = (import.meta.env as Record<string, unknown>)[name];
  return typeof v === 'string' && v.trim() !== '' ? v : undefined;
};

export const API_BASE = stripTrailing(env('VITE_API_BASE_URL') || `${rootBase}api`);
export const PHP_BASE = stripTrailing(env('VITE_PHP_BASE_URL') || rootBase);
export const MEDIA_BASE = stripTrailing(env('VITE_MEDIA_BASE_URL') || rootBase);
