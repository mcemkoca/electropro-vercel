// ElectroPro Service Worker
const STATIC_CACHE = 'electropro-static-v1';

const STATIC_ASSETS = [
  '/electropro-vercel/',
  '/electropro-vercel/index.html',
  '/electropro-vercel/login.html',
  '/electropro-vercel/dashboard.html',
  '/electropro-vercel/customer-portal.html',
  '/electropro-vercel/404.html',
  '/electropro-vercel/electropro-jobs.html',
  '/electropro-vercel/electropro-customers.html',
  '/electropro-vercel/electropro-services.html',
  '/electropro-vercel/electropro-staff.html',
  '/electropro-vercel/electropro-inventory.html',
  '/electropro-vercel/electropro-equipment.html',
  '/electropro-vercel/electropro-quotes.html',
  '/electropro-vercel/electropro-reports.html',
  '/electropro-vercel/electropro-calendar.html',
  '/electropro-vercel/electropro-maintenance.html',
  '/electropro-vercel/css/main.css',
  '/electropro-vercel/css/components.css',
  '/electropro-vercel/js/app.js',
  '/electropro-vercel/js/export.js',
  '/electropro-vercel/js/pwa.js',
  '/electropro-vercel/manifest.json'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch(() => Promise.resolve());
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.filter((name) => name !== STATIC_CACHE).map((name) => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !url.pathname.startsWith('/electropro-vercel/')) return;

  if (request.destination === 'document' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(request).catch(() => caches.match(request).then((res) => res || caches.match('/electropro-vercel/index.html')))
    );
  } else {
    event.respondWith(
      caches.match(request).then((res) => res || fetch(request))
    );
  }
});
