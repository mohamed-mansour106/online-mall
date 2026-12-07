// Network-first with a 4 s limit: online users get fresh files, slow or offline users get the stored copy. Firebase SDK files are stored on first use.
const C = 'mallme-shell-v1';
const isFB = u => u.hostname === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/');
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (isFB(u)) {
    e.respondWith(caches.match(r).then(h => h || fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; })));
    return;
  }
  if (u.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(C);
    const net = fetch(r.url, { cache: 'no-store', credentials: 'same-origin' }).then(res => { if (res.ok) cache.put(r, res.clone()); return res; });
    net.catch(() => {});
    try { return await Promise.race([net, new Promise((_, rej) => setTimeout(rej, 4000))]); }
    catch (_) { const h = await cache.match(r, { ignoreSearch: true }); if (h) return h; return net.catch(() => Response.error()); }
  })());
});
