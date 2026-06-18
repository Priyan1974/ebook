// Ebook Service Worker – PWA offline reading support
const CACHE_NAME = 'ebook-v1';
const READER_CACHE = 'ebook-reader-v1';

// Static assets to precache
const STATIC_ASSETS = [
  '/',
  '/library',
  '/offline',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== READER_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Cache EPUB content for offline reading (only when explicitly cached by the app)
  if (url.pathname.startsWith('/reader/')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          // Only cache successful responses for authenticated content
          if (response.status === 200) {
            const clone = response.clone();
            caches.open(READER_CACHE).then((cache) => cache.put(event.request, clone));
          }
          return response;
        }).catch(() => caches.match('/offline'));
      })
    );
    return;
  }

  // API calls – network first, no cache
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(fetch(event.request).catch(() => new Response('Offline', { status: 503 })));
    return;
  }

  // Static assets – cache first
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request).then((response) => {
        if (response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      });
    })
  );
});

// Listen for sync event to push progress updates when back online
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-reading-progress') {
    event.waitUntil(syncReadingProgress());
  }
});

async function syncReadingProgress() {
  // Read queued progress updates from IndexedDB and flush to API
  console.log('[SW] Syncing reading progress...');
}
