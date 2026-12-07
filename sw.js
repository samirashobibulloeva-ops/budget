// Офлайн-кэш приложения. При обновлении файлов на сайте поменяйте VERSION.
const VERSION = 'budget-v16';
const ASSETS = ['./', './index.html', './manifest.webmanifest',
  './icons/apple-touch-icon.png?v=2', './icons/icon-192.png?v=2', './icons/icon-512.png?v=2', './icons/favicon-32.png?v=2', './icons/preset-pink.png', './icons/preset-white.png'];

self.addEventListener('install', e => {
  // cache: 'reload' — берём свежие файлы с сайта, а не из кэша браузера
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // Страница: всегда свежая с сайта (мимо кэша браузера), без сети — из офлайн-кэша
    e.respondWith(fetch(req.url, { cache: 'no-store', credentials: 'same-origin' })
      .then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); return res; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // Остальное (иконки, манифест): сначала кэш
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
