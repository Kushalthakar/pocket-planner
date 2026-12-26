// Pocket Planner service worker.
// Its only job is to keep a copy of the app's own files so the app opens offline.
// It never reads, stores or sends your expenses, tasks, notes or chat, and it fetches nothing from other websites.
// Updates are manual: a new version installs only after you tap "Check for updates" in Settings.
const VERSION = '16.0.0';   // major.minor.patch
const CACHE = 'pocket-planner-v' + VERSION;
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './ocr/eng.traineddata', './ocr/tesseract-core-lstm.js', './ocr/tesseract-core-lstm.wasm', './ocr/tesseract.min.js', './ocr/worker.min.js'];
async function allowedToInstall() {
  const keys = await caches.keys();
  const installed = keys.map(k => (k.match(/^pocket-planner-v(\d+)(?:\.\d+\.\d+)?$/) || [])[1]).filter(Boolean).map(Number);   // major numbers
  if (!installed.length) return true;                       // first install
  if (installed.every(v => v < 6)) return true;             // one-time move from the old auto-updating versions
  return !!(await caches.match('./__allow_update', { cacheName: 'pp-flags' }));   // you tapped "Check for updates"
}
self.addEventListener('install', e => {
  e.waitUntil(allowedToInstall().then(ok => {
    if (!ok) throw new Error('Update not requested');
    return caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))));
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('pocket-planner-v') && k !== CACHE) || k === 'pp-flags').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html').then(idx => e.request.mode === 'navigate' && idx ? idx : fetch(e.request))));
});
