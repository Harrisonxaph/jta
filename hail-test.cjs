const {chromium}=require('playwright-core')
const {build}=require('esbuild')
const fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const {fare,ranks,close}=await import('./hail.js')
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
   window.cabTest={
    run,
    state:()=>({cash:jobs.cash,x:dog.position.x,z:dog.position.z,lift:lift.state,shade:+shade.style.opacity||0,blocking:shade.classList.contains('on'),label:shade.lastChild.textContent,
     toast:$('objective').textContent,place:placeName(dog.position.x,dog.position.z),level:patrol.level,orbit,driving:drive,wet:afloat(dog.position.x,dog.position.z),open:$('mobile').open,
     news:news.waiting,stats:Object.fromEntries(['cabRides','cabSpent'].map(k=>[k,stats.get(k)]))}),
    ranks:()=>cabRanks.map(r=>({name:r.name,x:r.x,z:r.z,stop:r.stop,gap:r.gap,dry:!afloat(r.x,r.z),free:!footBlocked(r.x,r.z,.5),road:!blocked(r.stop[0],r.stop[1],1.6)})),
    walk(x,z){drive=false;S.add(dog);dog.position.set(x,0,z);dog.rotation.y=0;cam=0;orbit=0;v=0;C.position.set(0,0,0);run(12)},
    seat(){drive=true;car.add(dog);dog.position.set(0,0,0);dog.rotation.y=0;vehicles.seat();run(4)},
    step(){drive=false;S.add(dog);dog.position.copy(car.position);dog.position.x+=3;run(4)},
    earn(n){jobs.earn(n);run(2)},
    wanted(){patrol.report();run(2)},
    calm(){patrol.stop();run(2)},
    key(code){onkeydown({code});run(4);onkeyup({code})},
    bounty(on){if(on)startBounty();else endBounty();run(2);return chase.state},
    swim(){for(let x=100;x<150;x+=1)if(afloat(x,-25)&&afloat(x+2,-25)){dog.position.set(x+1,0,-25);break};run(4)},
    collar(){surrendered=true;run(150)}
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/hail-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  const state=()=>p.evaluate(()=>cabTest.state())
  const run=n=>p.evaluate(n=>cabTest.run(n),n)
  const ready=async()=>{await p.waitForSelector('#loading',{state:'detached'});await p.evaluate(()=>document.getElementById('opening')?.remove());await run(4)}
  const taxi=async()=>{await p.tap('#phone');await app('Taxi')}
  const msg=()=>p.textContent('#phoneMsg')
  await ready()

  // Nineteen ranks, each on a real road stop, each with dry pavement to stand on beside it.
  const spots=await p.evaluate(()=>cabTest.ranks())
  assert.deepEqual(spots.map(s=>s.name),ranks.map(r=>r[0]))
  for(const s of spots){
   assert(s.gap<1,s.name+' is '+s.gap+' m from its stop');assert(s.road,s.name+' stop is on the road')
   assert(s.dry,s.name+' is dry');assert(s.free,s.name+' has room to stand')
   const side=Math.hypot(s.x-s.stop[0],s.z-s.stop[1])
   assert(side>=5.5&&side<=7.5,s.name+' is set down '+side+' m from the road centre')
  }

  // The phone lists every rank with its fare from where the dog stands.
  let s=await state()
  const price=name=>{const r=spots.find(r=>r.name===name);return fare(Math.hypot(r.x-s.x,r.z-s.z))}
  await taxi()
  assert.match(await p.textContent('#apps p'),/Bay Cabs · A driver collects you where you stand/)
  assert.equal(await p.locator('#apps button').count(),19)
  const rows=await p.locator('#apps button').allTextContents()
  assert.match(rows[0],/^⇄Ocean DriveYou are here$/)
  assert.equal(rows[7],'⇄Downtown'+Math.round(Math.hypot(spots[7].x-s.x,spots[7].z-s.z)/10)*10+' m away$'+price('Downtown'))
  await snap('list')

  // No money, no ride. Nor to the rank you are standing at.
  await app('Downtown')
  assert.equal(await msg(),'Need $'+price('Downtown')+' more')
  await app('Ocean Drive')
  assert.equal(await msg(),'You are already here')
  s=await state()
  assert.equal(s.lift,'idle');assert(s.open);assert.equal(s.cash,0)
  await p.tap('#hangup')

  // A paid ride fades out, moves the dog in the dark and takes the fare on arrival.
  await p.evaluate(()=>cabTest.earn(600))
  s=await state()
  const first=price('Downtown'),home=[s.x,s.z]
  await taxi();await app('Downtown')
  s=await state()
  assert(!s.open,'the phone closes');assert.equal(s.lift,'out');assert(s.blocking,'the shade takes the taps');assert.equal(s.label,'Downtown · $'+first)
  assert.equal(s.cash,600,'nothing is charged before the cab arrives')
  await p.evaluate(()=>cabTest.key('KeyW'))
  s=await state()
  assert.deepEqual([s.x,s.z],home,'no walking off while the cab pulls up')
  await run(14)
  s=await state()
  assert.equal(s.lift,'dark');assert.equal(s.shade,1)
  assert.deepEqual([s.x,s.z],[spots[7].x,spots[7].z]);assert.equal(s.cash,600-first)
  await snap('dark')
  await p.evaluate(()=>cabTest.key('KeyR'))
  s=await state()
  assert.deepEqual([s.x,s.z],[spots[7].x,spots[7].z],'RESET waits for the ride to end')
  await run(50)
  s=await state()
  assert.equal(s.lift,'idle');assert.equal(s.shade,0);assert(!s.blocking)
  assert.equal(s.toast,'Bay Cabs · Downtown · $'+first+' on the meter');assert.equal(s.place,'Downtown')
  assert(Math.hypot(s.x-spots[7].x,s.z-spots[7].z)<1,'still where the cab stopped')
  assert.equal(s.orbit,Math.atan2(spots[7].stop[0]-spots[7].x,spots[7].stop[1]-spots[7].z),'the camera looks in from the road')
  assert.deepEqual(s.stats,{cabRides:1,cabSpent:first});assert.equal(s.news,0,'a short hop is not news')
  await snap('arrived')

  // Drivers refuse a wanted dog, a dog in a car, a dog on a job and a dog in the sea.
  const refused=async(text)=>{
   const before=await state()
   await taxi()
   assert.equal(await p.locator('#apps p').nth(1).textContent(),text)
   await app('Motorsport Park')
   assert.equal(await msg(),text)
   const after=await state()
   assert.equal(after.lift,'idle');assert.equal(after.cash,before.cash);assert(after.open)
   await p.tap('#hangup')
  }
  await p.evaluate(()=>cabTest.wanted())
  assert((await state()).level>0)
  await refused('No driver stops for a wanted dog')
  await p.evaluate(()=>cabTest.calm())
  await p.evaluate(()=>cabTest.seat())
  assert((await state()).driving)
  await refused('Get out of your vehicle first')
  await p.evaluate(()=>cabTest.step())
  assert.equal(await p.evaluate(()=>cabTest.bounty(true)),'hunt')
  await refused('Finish your current job first')
  assert.equal(await p.evaluate(()=>cabTest.bounty(false)),'idle')
  const dry=await state()
  await p.evaluate(()=>cabTest.swim())
  assert((await state()).wet)
  await refused('Cabs do not stop in the sea')
  await p.evaluate(([x,z])=>cabTest.walk(x,z),[dry.x,dry.z])

  // A ride across the whole map stays affordable and makes the news.
  await p.evaluate(([x,z])=>cabTest.walk(x,z),[spots[0].x,spots[0].z])
  s=await state()
  const long=price('Motorsport Park')
  assert(long>first&&long<=200,'cross-map fare $'+long)
  await taxi();await app('Motorsport Park');await run(70)
  s=await state()
  assert.equal(s.lift,'idle');assert.equal(s.place,'Motorsport Park');assert.equal(s.cash,600-first-long)
  assert.deepEqual(s.stats,{cabRides:2,cabSpent:first+long});assert.equal(s.news,1)

  // A collar while the cab pulls up cancels the ride: no fare, no trip.
  await taxi();await app('Ocean Drive')
  assert.equal((await state()).lift,'out')
  await p.evaluate(()=>cabTest.collar())
  s=await state()
  assert.equal(s.lift,'idle');assert.equal(s.shade,0);assert(!s.blocking)
  assert.deepEqual(s.stats,{cabRides:2,cabSpent:first+long})
  assert(Math.hypot(s.x-spots[0].x,s.z-spots[0].z)>100,'not delivered to Ocean Drive')
  await p.tap('#release');await run(3)

  // The tallies are saved and shown on the rap sheet.
  await p.reload();await ready()
  s=await state()
  assert.deepEqual(s.stats,{cabRides:2,cabSpent:first+long})
  await p.tap('#phone');await app('Stats')
  const sheet=await p.textContent('#apps')
  assert.match(sheet,/Cab rides taken2/);assert(sheet.includes('Cab ride money$'+(first+long)))
  assert.deepEqual(errors,[])
  console.log('Cab ranks, fares, refusals, the dark ride, cancelled rides and saved tallies passed')
 }finally{await browser.close()}
})()
