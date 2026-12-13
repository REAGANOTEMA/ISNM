/* ISNM service worker — installability, secure caching and offline support.
 *
 * Security model:
 *  - Never cache API responses, PHP pages or staff/student/admin panels.
 *  - Authenticated and financial data always go straight to the network.
 *  - Only the public app shell, compiled assets and icons are cached.
 */
const VERSION = 'isnm-v10';
const SHELL_CACHE = `${VERSION}-shell`;
const RUNTIME_CACHE = `${VERSION}-runtime`;

const scope = self.registration.scope;
const shellUrls = [
  new URL('./', scope).toString(),
  new URL('index.html', scope).toString(),
  new URL('manifest.webmanifest', scope).toString(),
  new URL('offline.html', scope).toString(),
  new URL('icons/icon-192.png', scope).toString(),
  new URL('icons/icon-512.png', scope).toString(),
  new URL('icons/apple-touch-icon.png', scope).toString(),
  new URL('icons/splash/splash-1170x2532.png', scope).toString(),
  new URL('icons/splash/splash-750x1334.png', scope).toString(),
];

const PRIVATE_PATH = /(\/api\/|\/dashboards\/|\/admin_panel\/|\/student_panel\/|\/teacher_panel\/|\/owner_panel\/|\/cms\/|\/payment_gateway\/|\/workflow\/|\/private\/|\/logs\/|\.php($|\?))/i;

async function precache() {
  const cache = await caches.open(SHELL_CACHE);
  await cache.addAll(shellUrls).catch(() => undefined);

  // Discover the hashed Vite bundles referenced by index.html so the app shell
  // can boot offline after the first visit, not only after a runtime hit.
  try {
    const indexUrl = new URL('index.html', scope).toString();
    const response = await fetch(indexUrl, { cache: 'reload' });
    if (!response.ok) return;
    const html = await response.text();
    const urls = new Set();
    const re = /(?:src|href)="([^"]+)"/g;
    let match;
    while ((match = re.exec(html)) !== null) {
      const value = match[1];
      if (!/\/assets\//.test(value) && !/^assets\//.test(value)) continue;
      try {
        urls.add(new URL(value, indexUrl).toString());
      } catch {
        /* ignore malformed asset URLs */
      }
    }
    await Promise.allSettled([...urls].map((url) => cache.add(url).catch(() => undefined)));
  } catch {
    /* offline precache discovery is best-effort */
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== RUNTIME_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (PRIVATE_PATH.test(url.pathname)) return;

  // App navigations: network-first with an offline shell fallback.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          const shell = await caches.match(new URL('index.html', scope).toString());
          if (shell) return shell;
          return (await caches.match(new URL('offline.html', scope).toString())) || Response.error();
        }),
    );
    return;
  }

  const cacheable =
    request.destination === 'script' ||
    request.destination === 'style' ||
    request.destination === 'image' ||
    request.destination === 'font';

  if (!cacheable) return;

  // Static assets: stale-while-revalidate keeps updates flowing while offline-safe.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
