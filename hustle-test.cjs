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
   const civilians=()=>updatePeople.crowd.filter(w=>!w.role&&!w.rival&&!w.weapon)
   window.hustle={
    run,
    state:()=>({cash:jobs.cash,cab:cab.state,goal:cab.goal,fares:cab.fares,total:cab.total,guided:jobs.guided,
     objective:$('objective').textContent,pill:pill.textContent,banner:stage.text,level:patrol.level,rider:rider.visible,
     button:[faresButton.hidden,faresButton.textContent],frenzies:stats.count('frenzies'),percent:completion().percent,
     stats:Object.fromEntries(['fares','fareCash','fareStreak','bribes','picked','knocked'].map(k=>[k,stats.get(k)])),
     loose:loot.items.filter(i=>i.type==='cash').map(i=>[i.x,i.z,i.value]),
     says:[...document.querySelectorAll('.say.on')].map(e=>e.textContent)}),
    cab(x,z){
     drive=true;car.add(dog);dog.rotation.y=0;vehicles.switchCar('Cab');vehicles.seat()
     car.position.set(x,0,z);car.rotation.y=0;cam=0;orbit=0;v=turn=slide=0
     tricks.clear();C.position.set(0,0,0);run(2)
    },
    go(){const g=cab.goal;car.position.set(g[0],0,g[1]);v=0;run(3)},
    park(x,z){car.position.set(x,0,z);v=0;run(3)},
    walk(x,z){drive=false;S.add(dog);dog.position.set(x,0,z);v=0;run(3)},
    // Fixed rolls make every knock drop cash and draw a remark.
    knock(n){const roll=Math.random;Math.random=()=>.3;for(const w of civilians().slice(0,n))updatePeople.onInjury(w);Math.random=roll;run(2)},
    stars(n){for(let i=0;i<n;i++)patrol.report();run(1)},
    calm(){patrol.stop();run(1)},
    fail(){failRush();run(2)}
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/hustle-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  const state=()=>p.evaluate(()=>hustle.state())
  const run=n=>p.evaluate(n=>hustle.run(n),n)
  await p.waitForSelector('#loading',{state:'detached'})
  await p.evaluate(()=>document.getElementById('opening').remove())
  await run(4)
  let s=await state()
  assert.deepEqual(s.button,[true,'FARES'])

  // The FARES button only appears in a Cab. One tap starts the shift.
  await p.evaluate(()=>hustle.cab(100,-25))
  s=await state()
  assert.deepEqual(s.button,[false,'FARES'])
  await p.tap('#fares');await run(2)
  s=await state()
  assert.equal(s.cab,'seek');assert(s.guided&&s.rider);assert.match(s.objective,/^Fare 1 · Pick up · \d+m$/)
  assert.deepEqual(s.button,[false,'END'])
  await snap('pickup')
  await p.evaluate(()=>hustle.go())
  s=await state()
  assert.equal(s.cab,'ride');assert(!s.rider);assert.match(s.objective,/^Drop off · .+ · \d+s · \d+m$/)
  assert.equal(s.says.length,1)
  await snap('fare')
  await p.evaluate(()=>hustle.go())
  s=await state()
  assert.equal(s.cab,'seek');assert.equal(s.fares,1);assert(s.total>=20);assert.equal(s.cash,s.total)
  assert.equal(s.stats.fares,1);assert.equal(s.stats.fareCash,s.total);assert.equal(s.stats.fareStreak,1);assert(s.rider)
  const paid=s.total
  // A second tap clocks off and reports the shift.
  await p.tap('#fares');await run(2)
  s=await state()
  assert.equal(s.cab,'idle');assert(!s.guided&&!s.rider);assert.equal(s.banner,'SHIFT OVER');assert.deepEqual(s.button,[false,'FARES'])
  await snap('shift-over')
  await run(100)

  // Drive through a vehicle token to start a frenzy.
  await p.evaluate(()=>hustle.park(50,25))
  s=await state()
  assert.match(s.pill,/^Skittles · 0\/10 · 7[45]s$/);assert.equal(s.banner,'SKITTLES');assert.deepEqual(s.button,[true,'FARES'])
  await snap('frenzy')
  await p.evaluate(()=>hustle.knock(10))
  s=await state()
  assert.equal(s.pill,'');assert.equal(s.frenzies,1);assert.equal(s.cash,paid+400);assert.equal(s.stats.knocked,10)
  assert.equal(s.loose.length,10);assert(s.percent>=1)
  await run(80)
  assert.equal((await state()).banner,'FRENZY DONE')
  await snap('frenzy-done')
  // The beaten token never returns.
  await run(100);await p.evaluate(()=>hustle.park(50,25))
  assert.equal((await state()).pill,'')

  // Loose cash is collected by walking over it.
  const [x,z,value]=s.loose[0]
  await p.evaluate(([x,z])=>hustle.walk(x,z),[x,z])
  s=await state()
  assert(s.stats.picked>=value);assert(s.loose.length<10);assert.equal(s.cash,paid+400+s.stats.picked)

  // A doughnut box is only worth taking with stars.
  await p.evaluate(()=>hustle.walk(-5.8,-62))
  s=await state()
  assert.equal(s.stats.bribes,0);assert.match(s.objective,/Doughnut box/)
  await p.evaluate(()=>{hustle.walk(-5.8,-50);hustle.stars(2);hustle.walk(-5.8,-62)})
  s=await state()
  assert.equal(s.level,1);assert.equal(s.stats.bribes,1)
  await p.evaluate(()=>{hustle.calm();hustle.walk(-5.8,-50);hustle.stars(1);hustle.walk(-5.8,-62)})
  assert.equal((await state()).stats.bribes,1)
  await p.evaluate(()=>hustle.calm())

  // Foot tokens ignore drivers, and a failed frenzy leaves the token in play.
  await p.evaluate(()=>hustle.walk(56.2,-38))
  s=await state()
  assert.match(s.pill,/^Scrap Heap · 0\/3 · 1(10|09)s$/)
  await p.evaluate(()=>hustle.fail())
  s=await state()
  assert.equal(s.pill,'');assert.equal(s.frenzies,1)

  await p.tap('#phone');await app('Hustles')
  const menu=await p.textContent('#apps')
  assert.match(menu,/Find a cab/);assert.match(menu,/Frenzies · 1 of 8 beaten · Next pays \$550/);assert.match(menu,/Nearest doughnut box/)
  await snap('phone')
  await p.tap('#back');await app('Stats')
  const sheet=await p.textContent('#apps')
  assert.match(sheet,/Frenzies1 \/ 8/);assert.match(sheet,/Cab fares1/);assert.match(sheet,/Doughnut bribes1/)
  assert.deepEqual(errors,[])
  console.log('Cab fares, frenzies, loose cash, doughnut bribes and the phone list passed')
 }finally{await browser.close()}
})()
