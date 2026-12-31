// Hält die Dateien der aktuellen Fassung vor. Räumt den Speicher der alten Version 1 mit auf.
const V = 'b4-' + self.location.search.slice(1)
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if ((k.startsWith('b4-') || k.startsWith('block04:')) && k !== V) await caches.delete(k); await self.clients.claim() })()))
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || !r.url.startsWith(self.registration.scope)) return
  const page = r.mode === 'navigate'; if (page && u.pathname !== new URL(self.registration.scope).pathname && !u.pathname.endsWith('/index.html')) return
  e.respondWith((async () => {
    const c = await caches.open(V), key = page ? self.registration.scope : r
    if (!page && u.search.length > 3) { const h = await c.match(key); if (h) return h } // versionierte Dateien ändern sich nie
    try { const f = await fetch(r); if (f.ok && f.status === 200) e.waitUntil(c.put(key, f.clone())); return f } catch (x) { const h = await c.match(key); if (h) return h; throw x }
  })())
})
