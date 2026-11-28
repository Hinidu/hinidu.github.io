// Offline cache: everything the game needs is stored on install, then served from the cache.
const VERSION = '20261128-223410';
const CACHE = 'mfw-' + VERSION;
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png',
  'data/tr.bin', 'data/fear.bin', 'data/war.bin', 'data/disease.bin', 'fonts/OFL-Old-Standard-TT.txt', 'fonts/OFL-PT-Serif.txt', 'fonts/old-standard-tt-cyrillic-400-italic.woff2', 'fonts/old-standard-tt-cyrillic-400-normal.woff2', 'fonts/old-standard-tt-cyrillic-700-normal.woff2', 'fonts/old-standard-tt-latin-400-italic.woff2', 'fonts/old-standard-tt-latin-400-normal.woff2', 'fonts/old-standard-tt-latin-700-normal.woff2', 'fonts/pt-serif-cyrillic-400-italic.woff2', 'fonts/pt-serif-cyrillic-400-normal.woff2', 'fonts/pt-serif-cyrillic-700-normal.woff2', 'fonts/pt-serif-latin-400-italic.woff2', 'fonts/pt-serif-latin-400-normal.woff2', 'fonts/pt-serif-latin-700-normal.woff2'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
    for (const c of await self.clients.matchAll()) c.postMessage({ cached: VERSION });
  })());
});
self.addEventListener('message', async (e) => {
  const c = await caches.open(CACHE);
  const have = await Promise.all(FILES.map((f) => c.match(f)));
  if (have.every(Boolean) && e.source) e.source.postMessage({ cached: VERSION });
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(e.request); }
    catch (err) { return (await c.match('index.html')) || Response.error(); }
  })());
});
