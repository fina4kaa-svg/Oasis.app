// ÓASIS service worker: lets the app open from the home screen, even offline.
// Pages, CSS and JS: network first (so a new deploy shows up), cache as fallback.
// Images and fonts: cache first. The chat API is never cached.
const CACHE = 'oasis-v1';
const CORE = ['./', 'index.html', 'style.css', 'script.js', 'manifest.webmanifest', 'assets/pwa/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.pathname.includes('/api/')) return;

  const put = res => {
    if (res.ok && (res.type === 'basic' || res.type === 'cors')) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
    }
    return res;
  };
  const isAsset = /\.(png|jpe?g|webp|svg|woff2?)$/i.test(url.pathname) || url.hostname.includes('fonts.g');

  e.respondWith(isAsset
    ? caches.match(req).then(hit => hit || fetch(req).then(put))
    : fetch(req).then(put).catch(() => caches.match(req, { ignoreSearch: true })));
});
