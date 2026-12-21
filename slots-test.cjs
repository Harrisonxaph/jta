const {chromium}=require('playwright-core')
const {build}=require('esbuild')
const fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const {strip,glyphs,triple,freeStake}=await import('./slots.js')
 const stop=name=>strip.indexOf(name)
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
  p.setDefaultTimeout(65000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,400))}})
  const code=fs.readFileSync('game.js','utf8').replaceAll('requestAnimationFrame(frame)','void 0')+`
   frame(prev+32)
   const render=R.render.bind(R)
   let draw=true
   R.render=(...args)=>{if(draw)render(...args)}
   const run=n=>{draw=false;for(let i=0;i<n;i++)frame(prev+32);draw=true;frame(prev+32)}
   window.slotTest={
    run,
    state:()=>({cash:jobs.cash,room:rooms.active?rooms.active.name:null,x:dog.position.x,z:dog.position.z,prompt:$('promptBox').textContent,open:$('fruit').open,
     msg:$('slotMsg').textContent,reels:[...$('reels').children].map(e=>e.textContent),free:fruit.free,freeShown:!$('freeSpin').hidden,spin:$('spin').textContent,
     shown:$('slotCash').textContent,news:news.waiting,spinning:fruit.spinning,
     stats:Object.fromEntries(['spins','slotStaked','slotWon','slotBest'].map(k=>[k,stats.get(k)]))}),
    at(x,z){dog.position.x=x;dog.position.z=z;run(4)},
    rig(...stops){const q=[...stops];luck=()=>q.length?(q.shift()+.5)/16:Math.random()},
    settle(){fruit.settle();run(2)},
    key(code){onkeydown({code});run(3);onkeyup({code})},
    earn(n){jobs.earn(n);run(2)}
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/slots-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  const state=()=>p.evaluate(()=>slotTest.state())
  const run=n=>p.evaluate(n=>slotTest.run(n),n)
  const at=(x,z)=>p.evaluate(([x,z])=>slotTest.at(x,z),[x,z])
  const key=code=>p.evaluate(code=>slotTest.key(code),code)
  const rig=(...names)=>p.evaluate(stops=>slotTest.rig(...stops),names.map(stop))
  const settle=()=>p.evaluate(()=>slotTest.settle())
  const ready=async()=>{await p.waitForSelector('#loading',{state:'detached'});await p.evaluate(()=>document.getElementById('opening')?.remove());await run(4)}
  await ready()

  // The phone points the way and says the free spin is waiting.
  await p.tap('#phone');await app('Hustles')
  let text=await p.textContent('#apps')
  assert.match(text,/Lucky Bone slots · 0 spins · Biggest win \$0/);assert.match(text,/Lucky Star CasinoSlots along the back wall · One free spin a dayFree spin/)
  await p.tap('#hangup')

  // Inside the casino the prompt offers the slots only at the back wall.
  await at(625,-8.2)
  assert.match((await state()).prompt,/Enter Lucky Star Casino/)
  await p.tap('#promptBox');await run(4)
  let s=await state()
  assert.equal(s.room,'Lucky Star Casino');assert.equal(s.prompt,'E Leave Lucky Star Casino · Slots at the back')
  await at(0,-5.4)
  s=await state()
  assert.equal(s.prompt,'E Play Lucky Bone · Free spin');assert(!s.open)
  await snap('wall')
  await p.tap('#promptBox');await run(2)
  s=await state()
  assert(s.open,'the machine opens');assert.equal(s.room,'Lucky Star Casino','still inside');assert.equal(s.msg,'Your free spin is waiting')
  assert.equal(s.spin,'Spin · $10');assert(s.freeShown);assert.equal(s.shown,'$0')
  assert.equal(await p.textContent('#fruit small'),'Three alike · 🦴 ×100 · 7 ×40 · ★ ×20 · 🔔 ×10 · 🐾 ×6 · 🎾 ×4Any pair · 🦴 or 7 ×3 · ★ ×2 · the rest return your stake')

  // With no money a paid spin is refused; the free spin is on the house, once.
  await p.tap('#spin')
  s=await state()
  assert.equal(s.msg,'Need $10 more');assert(!s.spinning);assert.equal(s.stats.spins,0)
  await rig('ball','ball','ball')
  await p.tap('#freeSpin')
  s=await state()
  assert(s.spinning);assert.equal(s.cash,freeStake*triple.ball,'paid at the pull')
  await p.waitForFunction(()=>!slotTest.state().spinning)
  s=await state()
  assert.equal(s.msg,'Three balls · $200');assert.deepEqual(s.reels,[glyphs.ball,glyphs.ball,glyphs.ball]);assert.equal(s.shown,'$200')
  assert(!s.free);assert(!s.freeShown,'the free spin is spent')
  assert.deepEqual(s.stats,{spins:1,slotStaked:0,slotWon:200,slotBest:200})
  await snap('free')

  // Stakes, a miss, a stake too far and a jackpot that makes the news.
  await p.locator('#stakes button').nth(1).tap()
  assert.equal((await state()).spin,'Spin · $50')
  await rig('ball','paw','bell')
  await p.tap('#spin')
  assert.equal((await state()).cash,150)
  assert(await p.locator('#spin').isDisabled(),'one pull at a time');assert(await p.locator('#stakes button').nth(0).isDisabled())
  await settle()
  s=await state()
  assert.equal(s.msg,'No luck this time');assert.deepEqual(s.reels,[glyphs.ball,glyphs.paw,glyphs.bell]);assert.equal(s.shown,'$150')
  await p.locator('#stakes button').nth(2).tap();await p.tap('#spin')
  s=await state()
  assert.equal(s.msg,'Need $50 more');assert.equal(s.cash,150);assert(!s.spinning)
  await p.locator('#stakes button').nth(0).tap()
  await rig('bone','bone','bone')
  await p.tap('#spin');await settle()
  s=await state()
  assert.equal(s.msg,'Three bones · $1000');assert.equal(s.cash,150-10+1000);assert.equal(s.news,1)
  assert.deepEqual(s.stats,{spins:3,slotStaked:60,slotWon:1200,slotBest:1000})
  await snap('jackpot')

  // On a keyboard Space pulls the lever and E steps away from the machine, not out of the casino.
  await rig('paw','star','paw')
  await key('Space');await settle()
  s=await state()
  assert.equal(s.msg,'A pair of paws · Stake back');assert.equal(s.cash,1140);assert.equal(s.stats.spins,4)
  const spot=[s.x,s.z]
  await key('KeyW')
  s=await state()
  assert.deepEqual([s.x,s.z],spot,'no walking while the machine is open')
  await key('KeyE')
  s=await state()
  assert(!s.open);assert.equal(s.room,'Lucky Star Casino');assert.equal(s.prompt,'E Play Lucky Bone')
  // Leaving mid-spin keeps the result.
  await p.tap('#promptBox');await run(2)
  await rig('seven','seven','ball')
  await p.tap('#spin');await p.tap('#cashOut');await run(2)
  s=await state()
  assert(!s.open);assert(!s.spinning);assert.equal(s.cash,1140-10+30);assert.equal(s.stats.spins,5)

  // Away from the wall E leaves, and other venues have no slots.
  await at(0,2)
  assert.equal((await state()).prompt,'E Leave Lucky Star Casino · Slots at the back')
  await p.tap('#promptBox');await run(4)
  s=await state()
  assert.equal(s.room,null)
  await at(575,-8.2);await p.tap('#promptBox');await run(4)
  assert.equal((await state()).room,'Neon Club')
  await at(0,-5.4)
  s=await state()
  assert.equal(s.prompt,'E Leave Neon Club')
  await p.tap('#promptBox');await run(4)
  s=await state()
  assert.equal(s.room,null);assert(!s.open)

  // The tallies are saved, the free spin stays spent today and returns on another day.
  await p.reload();await ready()
  s=await state()
  assert.deepEqual(s.stats,{spins:5,slotStaked:80,slotWon:1240,slotBest:1000});assert.equal(s.cash,1160);assert(!s.free)
  await p.tap('#phone');await app('Hustles')
  text=await p.textContent('#apps')
  assert.match(text,/Lucky Bone slots · 5 spins · Biggest win \$1000/);assert.match(text,/One free spin a dayGPS/)
  await p.tap('#back');await app('Stats')
  text=await p.textContent('#apps')
  assert.match(text,/Slot spins5/);assert.match(text,/Staked at the slots\$80/);assert.match(text,/Won at the slots\$1,?240/);assert.match(text,/Biggest slot win\$1,?000/)
  await p.tap('#hangup')
  await p.evaluate(()=>localStorage.setItem('bay-luck','2000-01-01'))
  assert((await state()).free,'another day, another free spin')

  // The machine fits a small phone held either way.
  for(const [width,height,name] of [[568,320,'small'],[390,844,'portrait']]){
   await p.setViewportSize({width,height});await run(2)
   await at(625,-8.2);await p.tap('#promptBox');await run(4);await at(0,-5.4);await p.tap('#promptBox');await run(2)
   const box=await p.locator('#fruit').boundingBox()
   assert(box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<=height,name+' panel '+JSON.stringify(box))
   for(const id of ['spin','freeSpin','cashOut']){
    const b=await p.locator('#'+id).boundingBox()
    assert(b&&b.y+b.height<=box.y+box.height+1&&b.x+b.width<=box.x+box.width,name+' '+id+' is inside the panel')
   }
   await snap(name)
   await p.tap('#cashOut');await run(2);await at(0,2);await p.tap('#promptBox');await run(4)
   assert.equal((await state()).room,null)
  }
  assert.deepEqual(errors,[])
  console.log('Casino slots, stakes, free spin, jackpot, keys, leaving and saved tallies passed')
 }finally{await browser.close()}
})()
