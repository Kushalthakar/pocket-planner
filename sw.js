// Pocket Planner service worker.
// Its only job is to keep a copy of the app's own files so the app opens offline.
// It never reads, stores or sends your expenses, tasks or notes, and it fetches nothing from other websites.
const CACHE = 'pocket-planner-v3';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html').then(idx => e.request.mode === 'navigate' && idx ? idx : fetch(e.request))));
});
