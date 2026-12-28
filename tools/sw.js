const scope=self.registration.scope
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.mode!=='navigate'||req.method!=='GET')return
 const url=new URL(req.url)
 url.search=url.hash=''
 if(url.href!==scope&&url.href!==scope+'index.html')return
 event.respondWith(fetch(req).catch(async error=>{
   const cache=await caches.open('block04:'+scope)
   const offline=await cache.match(scope+'dist/Block-04-Kompakt.html')
   if(!offline)throw error
   return offline
 }))
})
