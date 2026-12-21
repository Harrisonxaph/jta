// Lets the Home Screen app start without a connection.
// The network is always tried first, so a new release shows up at once; the last good copy is the fallback.
const store='bay-v1',files=['./','manifest.webmanifest','favicon.ico','icon-180.png','icon-192.png','icon-512.png'],patience=3500
self.addEventListener('install',event=>{
 self.skipWaiting()
 event.waitUntil(caches.open(store).then(cache=>cache.addAll(files)).catch(()=>{}))
})
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return
 const saved=()=>caches.match(request,{ignoreSearch:true}).then(hit=>hit||(request.mode==='navigate'?caches.match('./'):undefined))
 const fresh=fetch(request).then(reply=>{
  if(reply.ok){const copy=reply.clone();caches.open(store).then(cache=>cache.put(request,copy)).catch(()=>{})}
  return reply
 })
 // A connection that hangs gives way to the saved copy; one that fails outright falls back to it at once.
 const slow=new Promise(done=>setTimeout(done,patience)).then(saved).then(hit=>hit||fresh)
 event.respondWith(Promise.race([fresh,slow]).catch(()=>saved().then(hit=>hit||Response.error())))
})
