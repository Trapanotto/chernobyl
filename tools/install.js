// The stand-alone compact edition contains every module and texture.
const install=document.getElementById('installApp'),cacheButton=document.getElementById('cacheApp')
const info=document.getElementById('cacheInfo')
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault()
 install.hidden=false
 install.onclick=async()=>{
   install.hidden=true
   await event.prompt()
 }
})
if('serviceWorker' in navigator&&window.isSecureContext&&'caches' in window){
 const scope=new URL('./',location.href).href,file=scope+'dist/Block-04-Kompakt.html'
 const cacheName='block04:'+scope
 const ready=()=>{cacheButton.textContent='Offline aktualisieren';info.textContent='Kompaktversion offline verfügbar.'}
 cacheButton.hidden=false
 caches.open(cacheName).then(cache=>cache.match(file)).then(hit=>{if(hit)ready()}).catch(()=>{})
 cacheButton.onclick=async()=>{
   cacheButton.disabled=true
   info.textContent='Kompaktversion wird geladen …'
   try{
     await navigator.serviceWorker.register('./sw.js')
     await navigator.serviceWorker.ready
     const cache=await caches.open(cacheName)
     await cache.add(new Request(file,{cache:'reload'}))
     ready()
   }catch{info.textContent='Speichern fehlgeschlagen. Verbindung und Speicherplatz prüfen.'}
   finally{cacheButton.disabled=false}
 }
}
