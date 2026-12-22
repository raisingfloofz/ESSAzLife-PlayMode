// Network-first; only touch PlayMode-owned caches.
const CACHE = 'essazlife-playmode-v4-os';
self.addEventListener('install', e => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', e => e.waitUntil((async()=>{
  for (const k of await caches.keys()) if (k.startsWith('essazlife-playmode-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  e.respondWith((async()=>{
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(e.request, {cache:'no-cache'});
      if (response.ok) { try { await cache.put(e.request,response.clone()); } catch {} }
      return response;
    } catch (err) { return (await cache.match(e.request)) || Response.error(); }
  })());
});
