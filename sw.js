// MallMe cache v2: open instantly from stored copies, refresh them in the background. Updates appear on the next open.
const C = 'mallme-shell-v2';
const ok = u => u.origin === location.origin || (u.hostname === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/')) || u.hostname === 'unpkg.com' || /\.(png|jpe?g|webp|gif|svg)$/i.test(u.pathname);
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (!ok(u)) return;
  e.respondWith((async () => {
    const cache = await caches.open(C);
    const hit = await cache.match(r, { ignoreSearch: u.origin === location.origin });
    const net = fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) cache.put(r, res.clone()); return res; });
    if (hit) { net.catch(() => {}); return hit; }
    return net;
  })());
});
