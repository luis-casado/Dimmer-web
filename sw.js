const CACHE_NAME = 'dmx512-cache-1.0';
const ASSETS = ['./', './index.html'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // version.json siempre consulta la red para comprobar si hay versión nueva
  if (url.pathname.endsWith('version.json')) {
    event.respondWith(fetch(event.request));
    return;
  }
  // Todo lo demás se sirve SIEMPRE desde caché sin descargar de la web
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
