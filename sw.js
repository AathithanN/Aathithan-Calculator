const CACHE_NAME = 'aathithan-calculator-v1';
const APP_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/goku-and-vegeta.jpg',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then(cachedResponse => {
      if (cachedResponse) return cachedResponse;

      return fetch(request).catch(error => {
        if (request.mode === 'navigate') {
          return caches.match('./index.html').then(page => page || Promise.reject(error));
        }
        throw error;
      });
    })
  );
});
