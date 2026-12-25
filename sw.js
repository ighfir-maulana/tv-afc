// Service worker: aplikasi & font tetap terbuka tanpa internet.
const APP = 'app-v7';
const FILES = ['./', 'index.html', 'display.css', 'display.js', 'config.js', 'shared/prayer.js', 'shared/defaults.js', 'shared/templates.js', 'manifest.webmanifest', 'assets/logo.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(APP).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== APP && k !== 'media' && k !== 'fonts').map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.pathname.includes('/rest/v1/') || u.pathname.includes('/admin')) return;
  if (u.host.includes('fonts.g')) { // font: cache dulu
    e.respondWith(caches.open('fonts').then(c => c.match(e.request).then(m => m || fetch(e.request).then(r => { c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (u.pathname.includes('/storage/v1/')) { // media: cache dulu
    e.respondWith(caches.open('media').then(c => c.match(e.request).then(m => m || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (u.origin === location.origin) { // aplikasi: jaringan dulu, cadangan cache (agar update langsung masuk)
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(APP).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
  }
});
