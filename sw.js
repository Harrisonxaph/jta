// Lets the Home Screen app start without a connection.
// The network is always tried first, so a new release shows up at once; the last good copy is the fallback.
const store='bay-v1',files=['./','manifest.webmanifest','favicon.ico','icon-180.png','icon-192.png','icon-512.png'],patience=3500
self.addEventListener('install',event=>{
 self.skipWaiting()
 event.waitUntil(caches.open(store).then(cache=>Promise.all(files.map(file=>cache.addAll([file]).catch(()=>{})))).catch(()=>{}))
})
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return
 const saved=()=>caches.match(page?'./':request,{ignoreSearch:true}).catch(()=>undefined)
 const page=request.mode==='navigate'
 const network=fetch(request)
 // Keep the worker alive during the cache write without delaying the response.
 event.waitUntil(network.then(reply=>{
  if(!reply.ok||reply.redirected)return
  const copy=reply.clone()
  return caches.open(store).then(cache=>cache.put(page?'./':request,copy))
 }).catch(()=>{}))
 const fresh=network.then(async reply=>page&&reply.status>=500?(await saved())||reply:reply)
 // A connection that hangs gives way to the saved copy; one that fails outright falls back to it at once.
 const slow=new Promise(done=>setTimeout(done,patience)).then(saved).then(hit=>hit||fresh)
 event.respondWith(Promise.race([fresh,slow]).catch(()=>saved().then(hit=>hit||Response.error())))
})
