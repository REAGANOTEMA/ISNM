/**
 * Central runtime URL resolution for the ISNM SPA.
 *
 * The same production build is deployed in several shapes:
 *   - https://host/app/          (built app lives in /app, API in /api)
 *   - https://host/ISNM/app/     (local XAMPP sub-folder)
 *   - https://host/              (served from domain root)
 *
 * Everything is derived from the actual module URL at runtime so no build
 * needs to be regenerated per host. All helpers return root-absolute paths
 * (single leading slash) which avoids protocol-relative URLs such as
 * "//images/foo.jpg" being interpreted by browsers as "https://images/foo.jpg".
 */

function cleanBase(value: string): string {
  let base = (value || '').trim();
  if (base === '' || base === '.' || base === './' || base === '/') return '';
  if (!base.startsWith('/')) base = `/${base}`;
  // Remove a trailing "/app" (the app folder) to get the project root.
  base = base.replace(/\/+$/, '');
  if (/\/app$/i.test(base)) base = base.slice(0, -4);
  base = base.replace(/\/+$/, '');
  return base;
}

export const APP_BASE = detectAppBase();
export const IS_APP = APP_BASE.length > 0;

/** Project root without a trailing slash: "" for domain root, "/ISNM" for a sub-folder. */
export const ROOT_BASE = APP_BASE.replace(/\/app$/i, '').replace(/\/+$/, '');
export const API_BASE = `${ROOT_BASE}/api`;
export const PHP_BASE = ROOT_BASE;
export const MEDIA_BASE = ROOT_BASE;

/** Join a base and a path into a root-absolute URL with exactly one slash. */
export function joinUrl(base: string, path: string): string {
  const cleanPath = String(path || '').replace(/^\/+/, '');
  const rawBase = String(base || '').trim();
  if (/^https?:\/\//i.test(rawBase)) {
    return `${rawBase.replace(/\/+$/, '')}/${cleanPath}`;
  }
  const clean = `${rawBase}/${cleanPath}`.replace(/\/{2,}/g, '/');
  if (/^https?:\//i.test(clean)) return clean.replace(/^(https?:\/)(\/?)/i, '$1/');
  return clean.startsWith('/') ? clean : `/${clean}`;
}

function detectAppBase(): string {
  // 1) Most reliable: derive from this module's URL (works on localhost /ISNM/app and root hosting).
  try {
    const u = new URL(/* @vite-ignore */ import.meta.url);
    const p = u.pathname;
    const assetIdx = p.toLowerCase().lastIndexOf('/assets/');
    if (assetIdx >= 0) return cleanBase(p.slice(0, assetIdx));
    const appIdx = p.toLowerCase().indexOf('/app/');
    if (appIdx >= 0) return cleanBase(p.slice(0, appIdx + 4));
  } catch {
    // ignore
  }

  // 2) Fallback: runtime location (handles direct loads).
  if (typeof window !== 'undefined') {
    const path = window.location.pathname || '/';
    const m = path.match(/^(.*?\/app)(?:\/|$)/i);
    if (m) return cleanBase(m[1]);
  }

  // 3) Vite base fallback.
  const baseUrl = import.meta.env.BASE_URL || '/';
  if (baseUrl !== './' && baseUrl !== '/' && baseUrl !== '.') return cleanBase(baseUrl);
  return '';
}

export function apiUrl(path: string): string {
  return joinUrl(API_BASE, path);
}

export function phpUrl(path: string): string {
  return joinUrl(PHP_BASE, path);
}

export function mediaUrl(path: string): string {
  return joinUrl(MEDIA_BASE, path);
}

export function apiCandidates(path: string): string[] {
  const clean = path.replace(/^\/+/, '');

  // Split the path from its query string / fragment BEFORE appending ".php".
  // Appending ".php" to a value like "dashboard/module?key=analytics" used to
  // produce "dashboard/module?key=analytics.php", which made the PHP router
  // receive a bogus module key and return 400/404 for every dashboard module.
  const hashIndex = clean.indexOf('#');
  const hash = hashIndex >= 0 ? clean.slice(hashIndex) : '';
  const withoutHash = hashIndex >= 0 ? clean.slice(0, hashIndex) : clean;
  const queryIndex = withoutHash.indexOf('?');
  const pathname = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
  const query = queryIndex >= 0 ? withoutHash.slice(queryIndex) : '';

  const withPhpPath = /\.php$/i.test(pathname) ? pathname : `${pathname}.php`;
  const canonical = `${pathname}${query}${hash}`;
  const phpVariant = `${withPhpPath}${query}${hash}`;

  // Order matters: the canonical router (/api/index.php?route=...) is tried
  // first by the client, then the per-action .php shims, then the pretty URL.
  // This keeps the browser console free of avoidable 404s.
  const list = [
    joinUrl(API_BASE, phpVariant),
    joinUrl(API_BASE, canonical),
    `/api/${phpVariant}`,
    `/api/${canonical}`,
  ];
  return Array.from(new Set(list.map((s) => s.replace(/\/{2,}/g, '/'))));
}
