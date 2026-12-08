/* ISNM service worker Ãƒ¢Ã¢â€š¬Ã¢â‚¬ installability, app-shell caching and offline support. */
const VERSION = 'isnm-v4';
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
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(shellUrls))
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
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

function isBackend(pathname) {
  return (
    pathname.includes('/api/') ||
    pathname.endsWith('.php') ||
    pathname.startsWith('/ISNM/api') ||
    pathname.startsWith('/ISNM/dashboards')
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (isBackend(url.pathname)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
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
