// Caches the app shell so Curiox Ai™ opens offline (chat itself still needs the network).
const CACHE = 'curiox-shell-v11';
const SHELL = ['./', 'index.html', 'styles.css', 'builder.css', 'features.css', 'hljs-theme.css', 'marked.min.js', 'purify.min.js', 'highlight.min.js', 'hub.css', 'hub.js', 'logo.webp', 'icon-192.png', 'icon-512.png', 'builder-core.js', 'builder.js', 'builder-templates.js', 'features.js', 'app.js', 'manifest.json'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(fetch(e.request).then((r) => {
    const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});
