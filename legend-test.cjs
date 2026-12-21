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
  // Frames are stepped by hand so every wait below is exact.
  const code=fs.readFileSync('game.js','utf8').replaceAll('requestAnimationFrame(frame)','void 0')+`
   frame(prev+32)
   const render=R.render.bind(R)
   let draw=true
   R.render=(...args)=>{if(draw)render(...args)}
   const run=n=>{draw=false;for(let i=0;i<n;i++)frame(prev+32);draw=true;frame(prev+32)}
   const hideCruisers=()=>S.children.forEach(o=>{if(o.name==='cruiser')o.visible=false})
   window.legend={
    run,
    state:()=>({cash:jobs.cash,level:patrol.level,color:vehicles.color,drive,x:dog.position.x,z:dog.position.z,
     heat:$('heat').textContent,banner:stage.text,fallen:$('ui').classList.contains('fallen'),filter:R.domElement.style.filter,
     stats:Object.fromEntries(['resprays','spent','earned','fines','knockouts','busts','escapes','stars','cheats','jumps'].map(k=>[k,stats.get(k)])),
     places:stats.count('places'),ramps:stats.count('ramps'),percent:completion().percent}),
    park(x,z){
     drive=true;car.add(dog);dog.rotation.y=0;vehicles.seat()
     car.position.set(x,0,z);car.rotation.y=0;cam=0;orbit=0;v=turn=slide=0
     tricks.clear();C.position.set(0,0,0)
    },
    // Sit in a booth with the given stars while every cruiser stays out of sight.
    spray(stars,frames){
     for(let i=0;i<stars;i++)patrol.report()
     draw=false
     for(let i=0;i<frames;i++){hideCruisers();frame(prev+32)}
     draw=true;frame(prev+32)
    },
    watched(x,z){
     patrol.report();patrol.report()
     for(let i=0;i<400&&!patrol.seen;i++)run(1)
     car.position.set(x,0,z);v=0;run(40)
     const hint=$('objective').textContent,level=patrol.level
     patrol.stop();run(2);return [hint,level]
    },
    timeout(){jobs.accept(jobs.last||null)},
    knock(){rescue.hurt(500);run(8)},
    ramp(i){tricks.onJump(31,i);run(2)},
    result(kind){jobs.onResult(kind,'Pier to pier',kind==='passed'?'+$450':'Out of time');run(2)}
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/legend-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  const state=()=>p.evaluate(()=>legend.state())
  const run=n=>p.evaluate(n=>legend.run(n),n)
  await p.waitForSelector('#loading',{state:'detached'})
  await p.evaluate(()=>document.getElementById('opening').remove())
  await run(4)
  // The first street is announced once and counted towards completion.
  assert.match(await p.textContent('#card'),/Discovered · 1 of \d+/)
  let s=await state()
  assert.equal(s.places,1);assert.equal(s.percent,0)

  // Secret words are typed on the phone and remembered for one-tap reuse.
  await p.tap('#phone');await app('Cheats')
  const word=async text=>{await p.fill('#cheatWord',text);await p.locator('#apps form button').tap();return p.textContent('#phoneMsg')}
  assert.equal(await word('sausages'),'No such word')
  assert.match(await word('treats'),/Treat jar/)
  assert.match(await word('Big Head'),/On/)
  assert.match(await word('walkies'),/Spectre delivered/)
  assert.match(await p.textContent('#apps'),/3 of 12 words found/)
  await p.locator('#apps button').filter({hasText:'TREATS'}).first().tap()
  await snap('cheats')
  await p.tap('#back');await app('Stats')
  const sheet=await p.textContent('#apps')
  assert.match(sheet,/Barkside Bay · \d+% complete/);assert.match(sheet,/Cheats used4/);assert.match(sheet,/Total earned\$10,000/)
  await snap('stats')
  await p.tap('#hangup')
  s=await state()
  assert.equal(s.cash,10000);assert.equal(s.stats.cheats,4)

  // A clean car pays the small fee and leaves in a new colour.
  await p.evaluate(()=>legend.park(0,-25))
  const before=(await state()).color
  await run(60)
  s=await state()
  assert.equal(s.cash,9960);assert.notEqual(s.color,before);assert.equal(s.banner,'FRESH COAT');assert.equal(s.stats.resprays,1)
  await snap('fresh-coat')
  // Police in view stop the booth from starting.
  await run(380)
  await p.evaluate(()=>legend.park(450,8))
  const [hint,level]=await p.evaluate(()=>legend.watched(450,25))
  assert.equal(hint,'Police are watching');assert.equal(level,2)
  // Out of sight, two stars cost $450 and are cleared outright.
  await p.evaluate(()=>legend.park(250,25))
  await p.evaluate(()=>legend.spray(2,62))
  s=await state()
  assert.equal(s.level,0);assert.equal(s.heat,'RESPRAYED');assert.equal(s.cash,9510);assert.equal(s.stats.resprays,2);assert.equal(s.stats.stars,2)
  await run(110)

  // Job results, first-time ramp bonuses and the retry line.
  await p.evaluate(()=>legend.result('failed'));await snap('job-failed')
  assert.equal((await state()).banner,'JOB FAILED')
  assert.match(await p.textContent('#banner'),/Retry on the phone/)
  await run(100)
  await p.evaluate(()=>legend.ramp(3))
  s=await state()
  assert.equal(s.banner,'STUNT JUMP');assert.equal(s.ramps,1);assert.equal(s.cash,9760)
  await run(100)
  await p.evaluate(()=>legend.ramp(3))
  assert.equal((await state()).cash,9760)

  // A knockout plays out in slow motion before the hospital bills 10%, capped at $250.
  await p.evaluate(()=>legend.knock())
  s=await state()
  assert.equal(s.banner,'DOG TIRED');assert(s.fallen);assert.match(s.filter,/grayscale/);assert.equal(s.stats.knockouts,1)
  await snap('dog-tired')
  await run(170)
  s=await state()
  assert(!s.fallen);assert.equal(s.filter,'');assert(!s.drive)
  assert.deepEqual([s.x,s.z],[44,25]);assert.equal(s.cash,9510);assert.equal(s.stats.fines,250)
  assert.deepEqual(errors,[])
  console.log('Cheats, stats, resprays, banners and the hospital run passed')
 }finally{await browser.close()}
})()
