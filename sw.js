const PREFIX = 'grid-fishing-';
const CACHE = PREFIX + 'v4';
const ASSETS = [
  '/',
  '/index.html',
  '/icons/fish-16x16.png',
  '/icons/fish-32x32.png',
  '/icons/fish-72x72.png',
  '/icons/fish-96x96.png',
  '/icons/fish-120x120.png',
  '/icons/fish-128x128.png',
  '/icons/fish-144x144.png',
  '/icons/fish-152x152.png',
  '/icons/fish-167x167.png',
  '/icons/fish-180x180.png',
  '/icons/fish-192x192.png',
  '/icons/fish-384x384.png',
  '/icons/fish-512x512.png',
  '/fonts/shantell-sans.woff2',
  '/manifest.webmanifest'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((cache) => {
    cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' })))
  }));

  if ('addRoutes' in e) {
    e.addRoutes({
      condition: { urlPattern: '/icons/*', requestMethod: 'get' },
      source: { cacheName: CACHE }
    });
    e.addRoutes({
      condition: { urlPattern: '/fonts/*', requestMethod: 'get' },
      source: { cacheName: CACHE }
    });
  }
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;

  if (ASSETS.includes(new URL(request.url).pathname)) {
    e.respondWith(
      caches.match(request, { cacheName: CACHE }).then(match => match || fetch(request))
    );
  }
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.registration.navigationPreload?.enable();
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();

  e.waitUntil((async () => {
    const allClients = await clients.matchAll({
      includeUncontrolled: true,
      type: 'all'
    });

    let len = allClients.length;
    if (len) {
      while (len--) {
        const client = allClients[len];
        if (e.action === 'cast') {
          client.postMessage('cast');
        } else {
          client.focus();
        }
      }
    } else {
      return clients.openWindow('/');
    }
  })());
});
