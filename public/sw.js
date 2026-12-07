const CACHE_NAME = 'placurso-clean-v1';
const ASSETS = [
  '/', '/index.html', '/manifest.json', '/psico-engine.js',
  '/annan-voice.js', '/curso-icon-192.png', '/curso-icon-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/p/') || url.pathname.startsWith('/cursos/') || url.pathname === '/ceo') return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok && ASSETS.includes(url.pathname)) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  }).catch(() => caches.match(request).then(cached => cached || caches.match('/index.html'))));
});
