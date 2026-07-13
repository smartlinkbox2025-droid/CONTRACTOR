const CACHE_NAME = 'aqar-moqawel-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  'data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 512 512\' width=\'192\' height=\'192\'><rect width=\'512\' height=\'512\' fill=\'%230f172a\'/><rect x=\'48\' y=\'48\' width=\'416\' height=\'416\' rx=\'24\' fill=\'none\' stroke=\'%23cca43b\' stroke-width=\'24\'/><text x=\'256\' y=\'220\' font-family=\'sans-serif\' font-weight=\'bold\' font-size=\'140\' fill=\'%23cca43b\' text-anchor=\'middle\'>EA</text><text x=\'256\' y=\'360\' font-family=\'sans-serif\' font-weight=\'bold\' font-size=\'140\' fill=\'%23cca43b\' text-anchor=\'middle\'>JS</text><text x=\'256\' y=\'430\' font-family=\'sans-serif\' font-size=\'32\' fill=\'%23cca43b\' text-anchor=\'middle\' letter-spacing=\'6\'>CONTRACTORS</text></svg>'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Only cache GET requests
  if (event.request.method !== 'GET') return;
  
  // Skip caching external browser extensions or websockets
  const url = new URL(event.request.url);
  if (url.protocol === 'ws:' || url.protocol === 'wss:') return;
  if (!url.protocol.startsWith('http')) return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Fetch in background to update cache (stale-while-revalidate)
        fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, networkResponse);
            });
          }
        }).catch(() => {
          // Ignore network errors during background update
        });
        return cachedResponse;
      }

      return fetch(event.request).then((response) => {
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const responseToCache = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });
        return response;
      }).catch(() => {
        // Fallback for offline if not cached
        if (event.request.mode === 'navigate') {
          return caches.match('/');
        }
      });
    })
  );
});
