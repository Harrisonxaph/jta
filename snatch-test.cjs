const {chromium}=require('playwright-core')
const {build}=require('esbuild')
const fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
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
   const seat=(x,z,yaw=0)=>{
    drive=true;car.add(dog);dog.position.set(0,0,0);dog.rotation.y=0;vehicles.seat()
    car.position.set(x,0,z);car.rotation.y=yaw;cam=0;orbit=0;v=turn=slide=0
    tricks.clear();C.position.set(0,0,0)
   }
   const far={x:1e6,z:1e6}
   window.meatTest={
    run,
    state:()=>({cash:jobs.cash,level:patrol.level,pill:$('hustle').textContent,busy:$('ui').classList.contains('hustling'),toast:$('objective').textContent,banner:stage.text,
     run:meat.state,goal:meat.goal,pay:meat.pay,left:meat.left,carried:carried.visible,ring:packRing.visible&&[packRing.position.x,packRing.position.z],
     hung:butchers.map(s=>s.links.visible),waits:butchers.map((s,i)=>Math.ceil(meat.wait(i))),
     stats:Object.fromEntries(['sausageRuns','sausageCash','snatched'].map(k=>[k,stats.get(k)]))}),
    site:()=>butchers.map(s=>({x:s.x,z:s.z,door:s.door,built:s.g.parent===S&&!!s.links,solid:footBlocked(s.x,s.z,.37)&&driveHit(s.x,s.z,1),
     doorFree:!footBlocked(s.door[0],s.door[1],.37),land:blocked(s.x,s.z,.5)&&!afloat(s.x,s.z),place:placeName(s.x,s.z)})),
    walk(x,z){drive=false;S.add(dog);dog.position.set(x,0,z);dog.rotation.y=0;cam=0;orbit=0;v=0;C.position.set(0,0,0);run(20)},
    ride(x,z){seat(x,z);run(6)},
    key(code){onkeydown({code});onkeyup({code});run(3)},
    calm(){patrol.stop();run(2)},
    // Runs the clock down to its last moment; the game itself calls time.
    late(){meat.step(meat.left-.04,far);run(4)},
    restock(){meat.step(999,far);run(3)},
    collar(){surrendered=true;run(150)},
    bounty:()=>startBounty()
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/snatch-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  const state=()=>p.evaluate(()=>meatTest.state())
  const run=n=>p.evaluate(n=>meatTest.run(n),n)
  const ready=async()=>{await p.waitForSelector('#loading',{state:'detached'});await p.evaluate(()=>document.getElementById('opening')?.remove());await run(4)}
  const punch=async()=>{await p.tap('#pad .punch');await run(3)}
  const at=door=>p.evaluate(([x,z])=>meatTest.walk(x,z),door)
  await ready()

  // Six stalls stand on dry land, solid to dogs and cars, with room to walk up to the counter.
  const stalls=await p.evaluate(()=>meatTest.site())
  assert.equal(stalls.length,6)
  for(const s of stalls){assert(s.built,s.place);assert(s.solid,s.place+' is solid');assert(s.doorFree,s.place+' counter is reachable');assert(s.land,s.place)}
  assert.equal(new Set(stalls.map(s=>s.place)).size,6)

  // A punch anywhere else is only a punch, and nobody serves a car.
  await p.evaluate(([x,z])=>meatTest.ride(x,z),stalls[0].door)
  await p.evaluate(()=>meatTest.key('KeyF'))
  let s=await state()
  assert.equal(s.run,'idle');assert.equal(s.level,0);assert.equal(s.stats.snatched,0)
  await at([stalls[0].door[0],stalls[0].door[1]-30])
  await punch()
  s=await state()
  assert.equal(s.run,'idle');assert.equal(s.stats.snatched,0)
  await p.evaluate(()=>meatTest.calm())

  // At the counter the phone-sized hint explains the snatch.
  await p.evaluate(([x,z])=>meatTest.ride(x,z-40),stalls[0].door)
  await at(stalls[0].door)
  s=await state()
  assert.equal(s.toast,'Butcher’s stall · PUNCH to snatch the sausages');assert.deepEqual(s.hung,[true,true,true,true,true,true]);assert(!s.carried)
  await snap('stall')
  // PUNCH takes the string: the police are called, the clock starts and a drop is marked a fair run away.
  await punch()
  s=await state()
  assert.equal(s.run,'run');assert.equal(s.banner,'SAUSAGE RUN');assert(s.level>=2,'wanted: '+s.level);assert(s.carried);assert(s.busy)
  assert.match(s.pill,/^Sausage run · \$\d+ · (89|90) s$/);assert.equal(s.stats.snatched,1);assert.equal(s.cash,0)
  assert.deepEqual(s.hung,[false,true,true,true,true,true]);assert.equal(s.waits[0],240)
  const metres=Math.hypot(s.goal[0]-stalls[0].door[0],s.goal[1]-stalls[0].door[1])
  assert(metres>=165&&metres<=405,'drop is '+metres+' m away');assert.equal(s.pay,200+Math.round(metres/10)*10);assert.deepEqual(s.ring,s.goal)
  await snap('snatched')
  await p.evaluate(()=>meatTest.calm())
  // One string at a time, and other hustles wait.
  await punch()
  s=await state()
  assert.equal(s.toast,'One string at a time');assert.equal(s.stats.snatched,1)
  assert.equal(await p.evaluate(()=>meatTest.bounty()),'Finish your current job first')
  await p.evaluate(()=>meatTest.calm())

  // Reaching the pack pays, by car or on foot.
  const pay=s.pay
  await p.evaluate(([x,z])=>meatTest.ride(x,z),s.goal)
  s=await state()
  assert.equal(s.run,'idle');assert.equal(s.cash,pay);assert.deepEqual(s.stats,{sausageRuns:1,sausageCash:pay,snatched:1})
  assert(!s.carried);assert(!s.ring);assert.equal(s.pill,'')
  await run(80)
  assert.equal((await state()).banner,'DELIVERED')
  await snap('delivered')
  await p.evaluate(()=>meatTest.calm())

  // The robbed stall is sold out for a while, and asking again harms nobody.
  await run(70)
  await at(stalls[0].door)
  await punch()
  s=await state()
  assert.match(s.toast,/^Butcher · Sold out · Back in \d+ s$/);assert.equal(s.run,'idle');assert.equal(s.level,0);assert.equal(s.stats.snatched,1)

  // Too slow and the sausages go cold.
  await at(stalls[1].door)
  await punch()
  s=await state()
  assert.equal(s.run,'run');assert.equal(s.stats.snatched,2);assert.deepEqual(s.hung.slice(0,2),[false,false])
  await p.evaluate(()=>{meatTest.calm();meatTest.late()})
  s=await state()
  assert.equal(s.run,'idle');assert.equal(s.cash,pay);assert.equal(s.stats.sausageRuns,1);assert(!s.carried);assert(!s.ring)
  await run(90)
  assert.equal((await state()).banner,'GONE COLD')

  // The phone can drop a string, and points at the nearest stall.
  await run(60)
  await at(stalls[2].door)
  await punch()
  assert.equal((await state()).run,'run')
  await p.evaluate(()=>meatTest.calm())
  await p.tap('#phone');await app('Hustles')
  let menu=await p.textContent('#apps')
  assert.match(menu,/Sausage runs · 1 delivered · PUNCH a butcher’s stall, then run/);assert.match(menu,/Drop the sausages\$\d+ · \d+ s left/)
  await snap('phone')
  await app('Drop the sausages');await run(3)
  s=await state()
  assert.equal(s.run,'idle');assert.equal(s.toast,'Sausages dropped');assert(!s.carried);assert.equal(s.cash,pay)
  await p.tap('#phone');await app('Hustles')
  assert.match(await p.textContent('#apps'),/Nearest butcherRed dots on the radar · The police are called at once/)
  await p.tap('#hangup')

  // A collar on the way costs the string.
  await at(stalls[3].door)
  await punch()
  s=await state()
  assert.equal(s.run,'run');assert(s.carried)
  await p.evaluate(()=>meatTest.collar())
  s=await state()
  assert.equal(s.run,'idle');assert(!s.carried);assert(!s.ring);assert.equal(s.stats.sausageRuns,1);assert.equal(s.stats.snatched,4)

  // Stalls restock on their own, and the tallies survive a reload.
  await p.tap('#release');await run(3)
  await p.evaluate(()=>meatTest.restock())
  s=await state()
  assert.deepEqual(s.hung,[true,true,true,true,true,true]);assert.deepEqual(s.waits,[0,0,0,0,0,0])
  await p.reload();await ready()
  s=await state()
  assert.deepEqual(s.stats,{sausageRuns:1,sausageCash:pay,snatched:4});assert.equal(s.run,'idle');assert(!s.carried)
  await p.tap('#phone');await app('Stats')
  const sheet=await p.textContent('#apps')
  assert.match(sheet,/Sausage runs delivered1/);assert.match(sheet,/Sausage money\$\d+/);assert.match(sheet,/Strings snatched4/)
  assert.deepEqual(errors,[])
  console.log('Butcher stalls, snatch, wanted stars, delivery, cold and confiscated strings, restock and saved tallies passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
