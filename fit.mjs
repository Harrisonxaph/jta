import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {ios,standalone,tip,settles,fit} from './fit.js'
const iphone='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
const ipad='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15'
const android='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36'
{
 // iPhones and iPads are told apart from everything else; an iPad calls itself a Mac but has a touch screen.
 assert(ios(iphone));assert(ios('iPad; CPU OS 17'));assert(ios('iPod touch'))
 assert(ios(ipad,5),'iPad');assert(!ios(ipad,0),'a real Mac');assert(!ios(ipad,1));assert(!ios(android,5));assert(!ios());assert(!ios(undefined,9))
 // The Home Screen app is spotted by Safari's own flag or by the display mode.
 assert(standalone({navigator:{standalone:true}}))
 assert(standalone({navigator:{},matchMedia:()=>({matches:true})}))
 assert(!standalone({navigator:{standalone:false},matchMedia:()=>({matches:false})}))
 assert(!standalone({navigator:{}}));assert(!standalone({}))
 assert(!standalone({navigator:{},matchMedia(){throw new Error('no media')}}),'a browser that refuses is not an app')
 // Only Safari on an iPhone or iPad that is not yet installed is told how to install.
 const words=tip({agent:iphone,touches:5,alone:false})
 assert(/Share/.test(words)&&/Add to Home Screen/.test(words),words);assert(words.length<=64,'fits one phone line')
 assert.equal(tip({agent:iphone,touches:5,alone:true}),'');assert.equal(tip({agent:android,touches:5,alone:false}),'')
 assert.equal(tip({agent:ipad,touches:0,alone:false}),'');assert(tip({agent:ipad,touches:5,alone:false}))
 assert.deepEqual(settles,[...settles].sort((a,b)=>a-b));assert(settles.length>=2&&settles[0]>=50&&settles.at(-1)<=1500)
}
// A stand-in for the browser, enough to drive every listener that fit() adds.
function world({agent=iphone,touches=5,alone=false,media=false,lock='grant',worker='ok',hidden=false,view=true}={}){
 const on={},docOn={},viewOn={},timers=[],log={resize:0,scroll:[],asked:[],registered:[],released:0}
 const classes=new Set
 const doc={hidden,documentElement:{classList:{toggle(name,yes){yes?classes.add(name):classes.delete(name)}}},addEventListener(type,fn){(docOn[type]||=[]).push(fn)}}
 const held=()=>{const lock={listeners:[],addEventListener(type,fn){this.listeners.push(fn)},release(){for(const fn of this.listeners)fn();log.released++}};log.lock=lock;return lock}
 const navigator={userAgent:agent,maxTouchPoints:touches,standalone:alone}
 if(lock!=='none')navigator.wakeLock={request(kind){
  log.asked.push(kind)
  if(lock==='throw')throw new Error('not allowed')
  return lock==='refuse'?Promise.reject(new Error('refused')):Promise.resolve(held())
 }}
 if(worker!=='none')navigator.serviceWorker={register(path){log.registered.push(path);return worker==='fail'?Promise.reject(new Error('offline')):Promise.resolve({})}}
 const win={navigator,matchMedia:()=>({matches:media}),addEventListener(type,fn){(on[type]||=[]).push(fn)},
  setTimeout(fn,ms){timers.push({fn,ms,live:true});return timers.length},clearTimeout(id){if(timers[id-1])timers[id-1].live=false},scrollTo(x,y){log.scroll.push([x,y])}}
 if(view)win.visualViewport={addEventListener(type,fn){(viewOn[type]||=[]).push(fn)}}
 const fire=(set,type)=>{for(const fn of set[type]||[])fn({})}
 return {win,doc,log,classes,timers,fire:type=>fire(on,type),docFire:type=>fire(docOn,type),viewFire:type=>fire(viewOn,type),
  // Runs every timer that is still wanted, in order of its delay.
  flush(){const due=timers.filter(t=>t.live).sort((a,b)=>a.ms-b.ms);for(const t of due){t.live=false;t.fn()}return due.map(t=>t.ms)}}
}
const tick=()=>new Promise(done=>setImmediate(done))
{
 // A turn of the phone re-fits the picture at once and again as the browser settles.
 const w=world();let stale=true
 const api=fit({win:w.win,doc:w.doc,resize:()=>{w.log.resize++},stale:()=>stale})
 assert.equal(w.log.resize,0,'nothing is resized until something changes')
 w.fire('orientationchange');assert.equal(w.log.resize,1)
 assert.deepEqual(w.flush(),settles);assert.equal(w.log.resize,1+settles.length)
 // Two turns in a row leave only one set of checks waiting.
 w.fire('orientationchange');w.fire('orientationchange')
 assert.equal(w.timers.filter(t=>t.live).length,settles.length);w.flush()
 // A picture that already fits is left alone.
 stale=false;const before=w.log.resize
 w.fire('orientationchange');w.fire('pageshow');w.viewFire('resize');w.flush();api.settle();w.flush()
 assert.equal(w.log.resize,before,'no needless resizes')
 stale=true;w.fire('pageshow');assert.equal(w.log.resize,before+1);w.flush()
 const mark=w.log.resize;w.viewFire('resize');assert.equal(w.log.resize,mark+1);w.flush()
 // Coming back to the game checks the size too.
 const back=w.log.resize;w.docFire('visibilitychange');assert.equal(w.log.resize,back+1);w.flush()
 // The keyboard going away puts the page back at the top.
 w.docFire('focusout');assert.deepEqual(w.log.scroll,[]);w.flush();assert.deepEqual(w.log.scroll,[[0,0]])
 // In Safari the game says how to install, and nothing is saved for offline play.
 assert.equal(api.alone,false);assert(!w.classes.has('standalone'));assert(/Add to Home Screen/.test(api.tip));assert.deepEqual(w.log.registered,[])
}
{
 // The Home Screen app is marked, drops the install tip and keeps a copy for offline play.
 const w=world({alone:true}),api=fit({win:w.win,doc:w.doc,resize(){}})
 assert.equal(api.alone,true);assert(w.classes.has('standalone'));assert.equal(api.tip,'');assert.deepEqual(w.log.registered,['sw.js'])
 const media=world({media:true,agent:android}),other=fit({win:media.win,doc:media.doc,resize(){}})
 assert.equal(other.alone,true);assert.equal(other.tip,'');assert.deepEqual(media.log.registered,['sw.js'])
 // A copy that cannot be saved, or a browser with no workers, changes nothing else.
 const fail=world({alone:true,worker:'fail'});fit({win:fail.win,doc:fail.doc,resize(){}});await tick();assert.deepEqual(fail.log.registered,['sw.js'])
 const none=world({alone:true,worker:'none'});assert.equal(fit({win:none.win,doc:none.doc,resize(){}}).alone,true)
 const off=world({alone:true});fit({win:off.win,doc:off.doc,resize(){},worker:''});assert.deepEqual(off.log.registered,[])
 // A browser with no visual viewport is fine.
 const old=world({view:false});fit({win:old.win,doc:old.doc,resize(){}});old.fire('orientationchange');old.flush()
}
{
 // The screen is kept awake from the first touch and again after the game comes back to the front.
 const w=world(),api=fit({win:w.win,doc:w.doc,resize(){}})
 assert.equal(api.awake,false);assert.deepEqual(w.log.asked,[],'no request before a touch')
 w.fire('pointerdown');w.fire('pointerdown');assert.deepEqual(w.log.asked,['screen'],'one request at a time')
 await tick();assert.equal(api.awake,true)
 w.fire('pointerdown');assert.equal(w.log.asked.length,1,'a held lock is not asked for again')
 // The phone drops the lock when the game goes to the background.
 w.doc.hidden=true;w.log.lock.release();assert.equal(api.awake,false)
 w.fire('pointerdown');w.docFire('visibilitychange');assert.equal(w.log.asked.length,1,'never asked for while hidden')
 w.doc.hidden=false;w.docFire('visibilitychange');assert.equal(w.log.asked.length,2);await tick();assert.equal(api.awake,true)
 // Phones that refuse, throw or have no such feature carry on playing.
 for(const lock of ['refuse','throw','none']){
  const shy=world({lock}),quiet=fit({win:shy.win,doc:shy.doc,resize(){}})
  shy.fire('pointerdown');await tick();assert.equal(quiet.awake,false,lock)
  shy.fire('pointerdown');await tick();assert.equal(shy.log.asked.length,lock==='none'?0:2,lock+' may be asked again later')
 }
}
// PNG width, height and colour type straight from the file header.
const png=file=>{const b=readFileSync(file);assert.equal(b.toString('latin1',1,4),'PNG',file);return {width:b.readUInt32BE(16),height:b.readUInt32BE(20),kind:b[25],bytes:b.length}}
{
 // The page carries what Safari needs to run the game as a full-screen app.
 const page=readFileSync('page','utf8'),head=page.slice(0,page.indexOf('<style>'))
 assert(/viewport-fit=cover/.test(head),'the picture runs edge to edge')
 assert(/user-scalable=no/.test(head));assert(/name="apple-mobile-web-app-capable" content="yes"/.test(head));assert(/name="mobile-web-app-capable" content="yes"/.test(head))
 assert(/name="apple-mobile-web-app-status-bar-style" content="black-translucent"/.test(head))
 const title=head.match(/name="apple-mobile-web-app-title" content="([^"]+)"/)?.[1];assert(title&&title.length<=12,'the name fits under the icon')
 assert(/rel="manifest" href="manifest.webmanifest"/.test(head))
 const touch=head.match(/rel="apple-touch-icon" href="([^"]+)"/)?.[1];assert(touch&&existsSync(touch),'touch icon')
 const icon=png(touch);assert.deepEqual([icon.width,icon.height],[180,180]);assert.equal(icon.kind,2,'no transparency: iOS would paint it black')
 // The controls and every dialog keep clear of the notch, the Dynamic Island and the home bar.
 assert(/#ui\{[^}]*env\(safe-area-inset-top\)[^}]*env\(safe-area-inset-left\)/.test(page),'HUD')
 const css=readFileSync('menu.css','utf8'),rule=css.match(/dialog:not\(#photoMode\)\{([^}]*)\}/)?.[1]||''
 for(const side of ['top','right','bottom','left'])assert(rule.includes(`env(safe-area-inset-${side},0px)`),side)
 assert(/max-height:calc\(100dvh/.test(rule)&&/max-width:calc\(100vw/.test(rule))
 assert(/-webkit-tap-highlight-color:transparent/.test(page));assert(/touch-action:none/.test(page));assert(/overscroll-behavior:none/.test(page))
 // The manifest names the app and icons that are really there, at the sizes it claims.
 const manifest=JSON.parse(readFileSync('manifest.webmanifest','utf8'))
 assert.equal(manifest.short_name,title);assert(manifest.name.includes('Barkside Bay'));assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./')
 assert(['fullscreen','standalone'].includes(manifest.display));assert.equal(manifest.orientation,'any','the game plays both ways up')
 assert(/^#[0-9a-f]{6}$/.test(manifest.background_color)&&/^#[0-9a-f]{6}$/.test(manifest.theme_color))
 assert(head.includes(`name="theme-color" content="${manifest.theme_color}"`))
 const sizes=new Set
 for(const entry of manifest.icons){
  assert(existsSync(entry.src),entry.src);const file=png(entry.src)
  assert.equal(entry.sizes,file.width+'x'+file.height,entry.src);assert.equal(file.width,file.height);assert.equal(entry.type,'image/png');assert.equal(file.kind,2,entry.src+' is opaque')
  assert(file.bytes<400000,entry.src+' stays small');sizes.add(file.width)
 }
 assert(sizes.has(192)&&sizes.has(512),'both sizes a phone asks for');assert(manifest.icons.some(i=>i.purpose==='maskable'))
 // The site build ships every file the app needs beside the game.
 const ship=JSON.parse(readFileSync('vercel.json','utf8')).buildCommand
 for(const file of ['index.html','manifest.webmanifest','sw.js','favicon.ico',touch,...manifest.icons.map(i=>i.src)])assert(ship.includes(file),file+' is deployed')
 // The tab icon is a real icon file, so browsers that ask for one are not told it is missing.
 const ico=readFileSync('favicon.ico');assert.deepEqual([ico.readUInt16LE(0),ico.readUInt16LE(2),ico.readUInt16LE(4)],[0,1,1]);assert.equal(ico.toString('latin1',23,26),'PNG');assert.equal(ico.readUInt32LE(14),ico.length-22)
 assert(!/rel="icon"/.test(head),'a linked tab icon would be fetched by every journey')
}
{
 // The offline copy: a stand-in for the worker's world, then the real sw.js runs in it.
 const origin='https://bay.example',handlers={},shelf=new Map,opened=[],timers=[]
 let skipped=false,claimed=false
 const key=(request,loose)=>{const url=new URL(typeof request==='string'?request:request.url,origin+'/').href;return loose?url.split('?')[0]:url}
 const cache={async addAll(list){for(const file of list)shelf.set(key(file),'seed '+file)},async put(request,reply){shelf.set(key(request),await reply.text())}}
 const realTimer=globalThis.setTimeout,realFetch=globalThis.fetch
 globalThis.self={addEventListener(type,fn){handlers[type]=fn},skipWaiting(){skipped=true},clients:{claim(){claimed=true;return Promise.resolve()}},location:{origin}}
 globalThis.caches={async open(name){opened.push(name);return cache},async match(request,options){const hit=shelf.get(key(request,options?.ignoreSearch));return hit===undefined?undefined:new Response(hit)}}
 globalThis.setTimeout=(fn,ms)=>{timers.push({fn,ms});return timers.length}
 try{
  await import('./sw.js')
  assert.deepEqual(Object.keys(handlers).sort(),['activate','fetch','install'])
  // Installing saves the game page, the manifest and the icons, and takes over at once.
  let waited;handlers.install({waitUntil(p){waited=p}});await waited
  assert(skipped);assert.equal(opened[0],'bay-v1')
  for(const file of ['./','manifest.webmanifest','favicon.ico','icon-180.png','icon-192.png','icon-512.png'])assert(shelf.has(key(file)),file)
  handlers.activate({waitUntil(p){waited=p}});await waited;assert(claimed)
  const ask=(url,{method='GET',mode='navigate'}={})=>{let answer;handlers.fetch({request:{method,url,mode},waitUntil(p){waited=p},respondWith(p){answer=p}});return answer}
  // Online, the network's answer is used and kept for later.
  globalThis.fetch=async()=>new Response('fresh game')
  assert.equal(await (await ask(origin+'/')).text(),'fresh game');await tick();assert.equal(shelf.get(origin+'/'),'fresh game','the newest copy is kept')
  // Server errors fall back only for navigation.
  globalThis.fetch=async()=>new Response('server trouble',{status:503})
  assert.equal(await (await ask(origin+'/')).text(),'fresh game');assert.equal((await ask(origin+'/icon-192.png',{mode:'no-cors'})).status,503);await tick();assert.equal(shelf.get(origin+'/'),'fresh game')
  // Offline, the saved copy starts the game, whatever was added to the address.
  globalThis.fetch=async()=>{throw new TypeError('offline')}
  assert.equal(await (await ask(origin+'/')).text(),'fresh game')
  assert.equal(await (await ask(origin+'/?source=homescreen')).text(),'fresh game')
  assert.equal(await (await ask(origin+'/index.html')).text(),'fresh game','any page of the app falls back to the game')
  assert.equal(await (await ask(origin+'/icon-192.png',{mode:'no-cors'})).text(),'seed icon-192.png')
  assert.equal((await ask(origin+'/missing.png',{mode:'no-cors'})).type,'error','nothing saved, nothing invented')
  // A connection that hangs gives way to the saved copy after a few seconds.
  timers.length=0;globalThis.fetch=()=>new Promise(()=>{})
  const hung=ask(origin+'/');let done=false;hung.then(()=>{done=true});await tick();assert.equal(done,false,'still waiting on the network')
  assert.equal(timers.length,1);assert(timers[0].ms>=2000&&timers[0].ms<=6000);timers[0].fn()
  assert.equal(await (await hung).text(),'fresh game')
  // Requests that are not the app's own are left to the browser.
  assert.equal(ask('https://elsewhere.example/thing.js'),undefined);assert.equal(ask(origin+'/',{method:'POST'}),undefined)
 }finally{globalThis.setTimeout=realTimer;globalThis.fetch=realFetch;delete globalThis.self;delete globalThis.caches}
}
console.log('fit: devices, Home Screen app, re-fit, wake lock, page tags, manifest, icons, deploy and offline copy pass')

import {resilientStore} from './persistence.js'
{
 const writes=new Map(),warnings=[]
 let full=true
 const store=resilientStore(()=>({
  setItem(k,v){if(full)throw new Error('quota');writes.set(k,v)},
  getItem:k=>writes.get(k)
 }),failed=>warnings.push(failed))
 store.setItem('cash','30')
 store.setItem('stats','1')
 store.retry()
 store.setItem('cash','42')
 assert.equal(store.getItem('cash'),'42')
 full=false
 store.setItem('stats','2')
 store.retry()
 assert.deepEqual([...writes],[['stats','2'],['cash','42']])
 assert.deepEqual(warnings,[true,false])
}
