// Path-agnostic base URLs.
//
// The React app is built to live in an `app/` directory that is a SIBLING of
// the PHP site (images/, uploads/, api/, *.php). This lets the exact same build
// work both:
//   - on the live host at the domain root:   /app/  -> /api, /images
//   - locally under XAMPP:                   /ISNM/app/ -> /ISNM/api, /ISNM/images
//
// We derive everything from Vite's BASE_URL so nothing is hard-coded to a
// particular subfolder, while still allowing explicit VITE_* overrides.

const RAW_BASE = import.meta.env.BASE_URL || '/';
const APP_BASE = RAW_BASE.endsWith('/') ? RAW_BASE : `${RAW_BASE}/`;

// Strip the trailing "app/" segment to find the site root hosting /api, /images...
export const rootBase = /(?:^|\/)app\/$/.test(APP_BASE)
  ? APP_BASE.replace(/app\/$/, '')
  : APP_BASE;

export const stripTrailing = (value: string): string => value.replace(/\/+$/, '');

export const API_BASE = stripTrailing(
  (import.meta.env.VITE_API_BASE_URL as string | undefined) || `${rootBase}api`,
);

export const PHP_BASE = stripTrailing(
  (import.meta.env.VITE_PHP_BASE_URL as string | undefined) || rootBase,
);

export const MEDIA_BASE = stripTrailing(
  (import.meta.env.VITE_MEDIA_BASE_URL as string | undefined) || rootBase,
);
