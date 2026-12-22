const {chromium}=require('playwright-core')
const {build}=require('esbuild')
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict')
const iphone='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
// Screens as an iPhone reports them, with the strips kept clear of the notch, Dynamic Island and home bar: top, right, bottom, left.
const phones=[
 ['Dynamic Island, landscape',852,393,[0,59,21,59]],['Dynamic Island, portrait',393,852,[59,0,34,0]],
 ['notch, landscape',812,375,[0,50,21,50]],['notch, portrait',375,812,[50,0,34,0]],
 ['large, landscape',932,430,[0,59,21,59]],['large, portrait',430,932,[59,0,34,0]],
 ['home button, landscape',667,375,[0,0,0,0]],['home button, portrait',375,667,[20,0,0,0]],['smallest, landscape',568,320,[0,0,0,0]]
]
;(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 const errors=[]
 const listen=p=>{
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,400))}})
 }
 try{
  // Part one: Safari on an iPhone, before the game is on the Home Screen.
  const context=await browser.newContext({viewport:{width:852,height:393},isMobile:true,hasTouch:true,userAgent:iphone})
  // Safari toolbars reduce landscape height even when the device itself is taller.
  const hud=await context.newPage(),screen=await context.newCDPSession(hud)
  await hud.setContent(fs.readFileSync('index.html','utf8').split('<script>')[0])
  await hud.evaluate(async()=>{
   const vitals=document.createElement('div')
   vitals.id='vitals'
   vitals.style.cssText='position:absolute;display:flex'
   vitals.innerHTML='<span>♥ 10</span><span>◆ 0</span><span id="sniff">Faint scent</span>'
   document.getElementById('ui').append(vitals)
   await document.fonts.ready
  })
  for(const [width,height,left,bottom] of [[852,393,59,21],[812,375,50,21],[932,430,59,21],[667,375,0,0],[568,320,0,0],[844,320,47,21],[667,300,0,0]]){
   await screen.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:0,right:left,bottom,left}})
   await hud.setViewportSize({width,height})
   const overlaps=await hud.evaluate(()=>{
    const el=id=>document.getElementById(id)
    for(const id of ['ui','pad'])el(id).classList.add('driving')
    el('speed').hidden=false
    el('speed').textContent='105 KM/H'
    el('jobs').textContent='JOBS · $125000'
    el('objective').textContent='Spike strip · Tyres hit'
    el('heat').textContent='★★★★☆ SEARCH 12s'
    const items=[...document.querySelectorAll('#phone,#jobs,#speed,#pad button,#heat,#objective,#vitals')].map(e=>[e.id||e.className,e.getBoundingClientRect()]).filter(([,r])=>r.width&&r.height)
    return items.flatMap(([name,a],i)=>items.slice(i+1).filter(([,b])=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom).map(([other])=>[name,other]))
   })
   assert.deepEqual(overlaps,[],width+' driving controls')
  }
  await hud.close()
  const p=await context.newPage();p.setDefaultTimeout(65000);listen(p)
  const cdp=await context.newCDPSession(p)
  const code=fs.readFileSync('game.js','utf8').replaceAll('requestAnimationFrame(frame)','void 0')+`
   frame(prev+32)
   const render=R.render.bind(R)
   let draw=true
   R.render=(...args)=>{if(draw)render(...args)}
   const run=n=>{draw=false;for(let i=0;i<n;i++)frame(prev+32);draw=true;frame(prev+32)}
   window.fitTest={
    run,
    view:()=>({wide:innerWidth,high:innerHeight,css:[R.domElement.style.width,R.domElement.style.height],buffer:[R.domElement.width,R.domElement.height],aspect:C.aspect,
     alone:fitted.alone,tip:fitted.tip,marked:document.documentElement.classList.contains('standalone')}),
    squash(){R.domElement.style.width='10px';R.domElement.style.height='10px'},
    settle:()=>fitted.settle(),
    honk(){stats.add('honks',3)},
    saved:()=>JSON.parse(localStorage.getItem('bay-stats')||'{}').honks||0
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const run=n=>p.evaluate(n=>fitTest.run(n),n)
  const view=()=>p.evaluate(()=>fitTest.view())
  const pause=ms=>new Promise(done=>setTimeout(done,ms))
  await p.waitForSelector('#loading',{state:'detached'});await p.evaluate(()=>document.getElementById('opening')?.remove());await run(4)

  // The page asks Safari to run it as a full-screen app with its own name and icon.
  const head=await p.evaluate(()=>({
   meta:Object.fromEntries([...document.querySelectorAll('meta[name]')].map(m=>[m.name,m.content])),
   manifest:document.querySelector('link[rel=manifest]')?.getAttribute('href'),icon:document.querySelector('link[rel=apple-touch-icon]')?.getAttribute('href'),
   tap:getComputedStyle(document.documentElement).webkitTapHighlightColor,touch:getComputedStyle(document.body).touchAction
  }))
  assert.equal(head.meta['apple-mobile-web-app-capable'],'yes');assert.equal(head.meta['mobile-web-app-capable'],'yes')
  assert.equal(head.meta['apple-mobile-web-app-status-bar-style'],'black-translucent');assert.equal(head.meta['apple-mobile-web-app-title'],'Barkside Bay')
  assert(/viewport-fit=cover/.test(head.meta.viewport));assert.equal(head.manifest,'manifest.webmanifest');assert.equal(head.icon,'icon-180.png')
  assert.equal(head.tap,'rgba(0, 0, 0, 0)','no grey flash under a finger');assert.equal(head.touch,'none','the page itself never scrolls or zooms')
  let v=await view()
  assert.equal(v.alone,false);assert.equal(v.marked,false);assert(/Add to Home Screen/.test(v.tip),'Safari is told how to install')

  // Every control and every dialog keeps inside the safe area on each iPhone, both ways up.
  const survey=safe=>p.evaluate(safe=>{
   const bad=[],seen=[],dialogs={}
   const look=(e,name)=>{
    const r=e.getBoundingClientRect(),s=getComputedStyle(e)
    if(!r.width||!r.height||s.visibility==='hidden'||s.display==='none'||+s.opacity===0)return
    seen.push(name)
    if(r.left<safe[0]-1||r.top<safe[1]-1||r.right>safe[2]+1||r.bottom>safe[3]+1)bad.push(name+' '+[r.left,r.top,r.right,r.bottom].map(Math.round).join(','))
   }
   for(const e of document.querySelectorAll('#ui button,#ui canvas,#ui [id]'))look(e,'hud '+(e.id||e.className||e.textContent.slice(0,12)))
   for(const d of document.querySelectorAll('dialog')){
    if(d.id==='photoMode')continue
    const was=d.open;if(!was)d.showModal()
    look(d,'dialog '+d.id);const r=d.getBoundingClientRect();dialogs[d.id]=[r.width,r.height].map(Math.round)
    if(!was)d.close()
   }
   const probe=document.createElement('div');probe.style.cssText='position:fixed;inset:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'
   document.body.append(probe);const r=probe.getBoundingClientRect();probe.remove()
   return {bad,seen,dialogs,probe:[r.left,r.top,r.right,r.bottom].map(Math.round)}
  },safe)
  const inside=(box,safe,what)=>assert(box&&box.x>=safe[0]-1&&box.y>=safe[1]-1&&box.x+box.width<=safe[2]+1&&box.y+box.height<=safe[3]+1,what+' '+JSON.stringify(box)+' leaves '+safe)
  for(const [name,wide,high,[top,right,bottom,left]] of phones){
   await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top,right,bottom,left}})
   await p.setViewportSize({width:wide,height:high});await run(3)
   const safe=[left,top,wide-right,high-bottom]
   v=await view()
   // The picture fills the whole screen, under the status bar too, and keeps its shape.
   assert.deepEqual([v.wide,v.high],[wide,high],name);assert.deepEqual(v.css,[wide+'px',high+'px'],name+' canvas')
   assert(Math.abs(v.aspect-wide/high)<.001,name+' camera');assert(Math.abs(v.buffer[0]/v.buffer[1]-wide/high)<.02,name+' drawing')
   const found=await survey(safe)
   assert.deepEqual(found.probe,safe,name+': the safe area must be emulated for this journey to mean anything')
   assert.deepEqual(found.bad,[],name);assert(found.seen.length>=20,name+' saw '+found.seen.length)
   for(const id of ['menu','boss','armory','reel','mobile','familyFilm','fruit','custody'])assert(found.dialogs[id]?.[0]>200,name+' '+id)
   // The phone opens inside the safe area with its Close button and its last app both in reach.
   await p.tap('#phone');await run(2)
   inside(await p.locator('#mobile').boundingBox(),safe,name+' phone');inside(await p.locator('#hangup').boundingBox(),safe,name+' Close')
   const apps=await p.evaluate(()=>{const list=document.getElementById('apps');list.scrollTop=list.scrollHeight;const last=list.lastElementChild.getBoundingClientRect(),box=list.getBoundingClientRect();return {count:list.children.length,reach:last.bottom<=box.bottom+1,low:Math.round(last.bottom)}})
   assert(apps.count>=20,name);assert(apps.reach,name+': the last app can be scrolled into view');assert(apps.low<=safe[3]+1,name)
   await p.evaluate(()=>{document.getElementById('apps').scrollTop=0})
   await p.locator('#apps button').filter({hasText:'Hustles'}).first().tap();await run(2)
   inside(await p.locator('#mobile').boundingBox(),safe,name+' Hustles');inside(await p.locator('#back').boundingBox(),safe,name+' Back')
   await p.tap('#hangup');await run(2)
   assert.equal(await p.evaluate(()=>document.getElementById('mobile').open),false)
   // So does the map and jobs menu, with Resume in reach.
   await p.tap('#jobs');await run(2)
   inside(await p.locator('#menu').boundingBox(),safe,name+' menu');inside(await p.locator('#close').boundingBox(),safe,name+' Resume')
   await p.tap('#close');await run(2)
   assert.equal(await p.evaluate(()=>document.getElementById('menu').open),false)
   if(wide===852)await p.screenshot({path:'/tmp/fit-land.jpg',quality:90})
   if(wide===393)await p.screenshot({path:'/tmp/fit-port.jpg',quality:90})
  }

  // Settings tells Safari players how to put the game on the Home Screen, at the top where it is seen.
  await p.tap('#phone');await run(2)
  await p.locator('#apps button').filter({hasText:'Settings'}).first().tap();await run(2)
  const first=await p.evaluate(()=>document.getElementById('apps').firstElementChild.textContent)
  assert(/Share/.test(first)&&/Add to Home Screen/.test(first),first)
  await p.tap('#hangup');await run(2)

  // A picture left at the wrong size after a turn, a return from the background or a keyboard is put right.
  const [,wide,high]=phones.at(-1)
  for(const nudge of ['orientationchange','pageshow','viewport','visible','settle']){
   await p.evaluate(()=>fitTest.squash());assert.deepEqual((await view()).css,['10px','10px'])
   await p.evaluate(nudge=>{
    if(nudge==='settle')fitTest.settle()
    else if(nudge==='viewport')visualViewport.dispatchEvent(new Event('resize'))
    else if(nudge==='visible')document.dispatchEvent(new Event('visibilitychange'))
    else dispatchEvent(new Event(nudge))
   },nudge)
   assert.deepEqual((await view()).css,[wide+'px',high+'px'],nudge)
  }
  // iOS can report the old size for a moment after a turn: the later checks catch it.
  await p.evaluate(()=>{dispatchEvent(new Event('orientationchange'));fitTest.squash()})
  await pause(1100);assert.deepEqual((await view()).css,[wide+'px',high+'px'],'late check')

  // Leaving the game, as a swipe to the Home Screen does, saves the rap sheet at once.
  const before=await p.evaluate(()=>fitTest.saved())
  await p.evaluate(()=>{fitTest.honk();Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))})
  assert.equal(await p.evaluate(()=>fitTest.saved()),before+3,'saved on the way out')
  await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});await run(2)
  assert.deepEqual(errors,[]);await context.close()

  // Part two: the Home Screen app itself, served as the real site serves it.
  const types={html:'text/html',js:'text/javascript',webmanifest:'application/manifest+json',png:'image/png',ico:'image/x-icon'}
  const sockets=new Set
  const server=http.createServer((request,reply)=>{
   const name=request.url.split('?')[0].slice(1)||'index.html'
   if(!['index.html','sw.js','manifest.webmanifest','favicon.ico','icon-180.png','icon-192.png','icon-512.png'].includes(name)){console.log('not served: '+request.url);reply.writeHead(404);reply.end();return}
   reply.writeHead(200,{'content-type':types[name.split('.').pop()],'cache-control':'no-cache'});reply.end(fs.readFileSync(name))
  })
  server.on('connection',s=>{sockets.add(s);s.on('close',()=>sockets.delete(s))})
  await new Promise(done=>server.listen(0,'127.0.0.1',done))
  const site='http://localhost:'+server.address().port+'/'
  const home=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,userAgent:iphone})
  await home.addInitScript(()=>Object.defineProperty(Navigator.prototype,'standalone',{get:()=>true,configurable:true}))
  const app=await home.newPage();app.setDefaultTimeout(65000);listen(app)
  const island=await home.newCDPSession(app);await island.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:59,right:0,bottom:34,left:0}})
  await app.goto(site);await app.waitForSelector('#loading',{state:'detached'})
  assert.equal(await app.evaluate(()=>document.documentElement.classList.contains('standalone')),true,'the app knows it is installed')
  // The manifest and icons are really there for the phone to fetch.
  const files=await app.evaluate(async()=>{
   const manifest=await (await fetch(document.querySelector('link[rel=manifest]').href)).json()
   const icons=[document.querySelector('link[rel=apple-touch-icon]').href,...manifest.icons.map(i=>new URL(i.src,location.href).href)]
   return {name:manifest.short_name,display:manifest.display,icons:await Promise.all(icons.map(async url=>{const r=await fetch(url);return r.status+' '+r.headers.get('content-type')}))}
  })
  assert.equal(files.name,'Barkside Bay');assert.equal(files.display,'fullscreen');assert.equal(files.icons.length,4);for(const icon of files.icons)assert.equal(icon,'200 image/png')
  // It keeps its own copy of the game.
  const kept=await app.evaluate(async()=>{
   const ready=await navigator.serviceWorker.ready
   for(let i=0;i<100&&!(await caches.has('bay-v1'));i++)await new Promise(done=>setTimeout(done,100))
   const cache=await caches.open('bay-v1')
   for(let i=0;i<100&&(await cache.keys()).length<6;i++)await new Promise(done=>setTimeout(done,100))
   return {active:!!ready.active,scope:ready.scope,keys:(await cache.keys()).map(k=>new URL(k.url).pathname).sort()}
  })
  assert(kept.active);assert.equal(kept.scope,site);assert.deepEqual(kept.keys,['/','/favicon.ico','/icon-180.png','/icon-192.png','/icon-512.png','/manifest.webmanifest'])
  // Installed players are not nagged to install, and the phone still fits under the Dynamic Island.
  await app.evaluate(()=>document.getElementById('opening')?.remove())
  await app.tap('#phone')
  inside(await app.locator('#mobile').boundingBox(),[0,59,393,818],'app phone')
  await app.locator('#apps button').filter({hasText:'Settings'}).first().tap()
  await app.waitForFunction(()=>document.getElementById('screen').textContent==='Settings')
  const settings=await app.evaluate(()=>document.getElementById('apps').textContent)
  assert(/Weather/.test(settings));assert(!/Add to Home Screen/.test(settings),'no install tip inside the app')
  await app.tap('#hangup')
  // With the site gone, as on a train or a plane, the app still starts from its copy.
  for(const s of sockets)s.destroy()
  await new Promise(done=>server.close(done))
  await app.reload();await app.waitForSelector('#loading',{state:'detached'})
  const offline=await app.evaluate(()=>({title:document.title,canvas:!!document.querySelector('canvas'),phone:!!document.getElementById('phone'),alone:document.documentElement.classList.contains('standalone'),ruled:!!navigator.serviceWorker.controller}))
  assert.deepEqual(offline,{title:'Grand Theft Terrier · Barkside Bay',canvas:true,phone:true,alone:true,ruled:true})
  await app.screenshot({path:'/tmp/fit-app.jpg',quality:90})
  assert.deepEqual(errors,[])
  console.log('Home Screen tags, safe areas on nine iPhone screens, phone and menu reach, re-fit, save on exit, install tip, app copy and offline start passed')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)})
