// Offline-Speicher der Testversion. Immer zuerst aus dem Netz laden (dann haben Tester sofort die
// neueste Version), ohne Internet aus dem Speicher. 0.4-20261228-235549 setzt tools/tester-build.ps1 ein:
// jede neue Version ändert diese Datei, dann tauscht der Browser den Speicher aus.
const CACHE = 'jrk-tester-0.4-20261228-235549';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r, { cache: 'no-cache' })
    .then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    })
    .catch(() => caches.match(r, { ignoreSearch: true })
      .then(m => m || (r.mode === 'navigate' ? caches.match('./index.html') : undefined))));
});
