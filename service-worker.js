const CACHE_NAME = 'blommy-v1.0';
const urlsToCache = [
  '/',
  '/index.html',
  '/auth.html',
  '/style.css',
  '/auth.css',
  '/script.js',
  '/auth.js',
  '/firebase/config.js',
  '/firebase/auth.js',
  '/firebase/database.js',
  '/firebase/storage.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});