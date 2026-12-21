const {chromium}=require('playwright-core')
const {build}=require('esbuild')
const fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const {courses,tiers,par,length,hold,stray}=await import('./dash.js')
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
   const place=(x,z)=>{drive=false;S.add(dog);dog.position.set(x,0,z);v=0}
   window.dashTest={
    run,
    state:()=>({cash:jobs.cash,on:dashOn,pill:$('hustle').textContent,busy:$('ui').classList.contains('hustling'),toast:$('objective').textContent,banner:stage.text,detail:$('banner').lastChild.textContent,
     ring:dashRing.visible,after:dashNext.visible,arrow:dashArrow.visible,gold:dashRing.material.color.getHex()===0xffd23c,at:[dashRing.position.x,dashRing.position.z],
     waiting:dashOn>=0&&dashRuns[dashOn].waiting,time:dashOn>=0?dashRuns[dashOn].time:0,gate:dashOn>=0?dashRuns[dashOn].next:0,news:news.waiting,driving:drive,chase:chase.state,
     stats:{runs:stats.get('dashRuns'),cash:stats.get('dashCash'),medals:stats.count('dashMedals')},bests:Object.fromEntries(dashKit.courses.map(c=>[c.id,dashBest(c)])),
     rating:stats.rating(0).points}),
    // Every half metre of every leg must be open ground, and the pads must sit where their course says.
    survey:()=>dashKit.courses.map(c=>{
     let bad=0,wet=0,samples=0
     for(let i=1;i<c.points.length;i++){
      const [ax,az]=c.points[i-1],[bx,bz]=c.points[i],d=Math.hypot(bx-ax,bz-az)
      for(let t=0;t<=d;t+=.5){const x=ax+(bx-ax)*t/d,z=az+(bz-az)*t/d;samples++;if(footBlocked(x,z,.5))bad++;if(afloat(x,z))wet++}
     }
     return {id:c.id,bad,wet,samples,place:placeName(c.points[0][0],c.points[0][1])}
    }),
    walk(x,z,frames=2){place(x,z);run(frames)},
    // Moves the dog along a straight line at a steady speed, one frame at a time, as a runner would.
    sprint(x,z,speed=8){
     draw=false
     for(let i=0;i<4000;i++){
      const gap=Math.hypot(x-dog.position.x,z-dog.position.z)
      if(gap<.05)break
      const s=Math.min(gap,speed*.032)
      place(dog.position.x+(x-dog.position.x)/gap*s,dog.position.z+(z-dog.position.z)/gap*s);frame(prev+32)
     }
     draw=true;frame(prev+32)
    },
    seat(){drive=true;car.add(dog);dog.position.set(0,0,0);dog.rotation.y=0;vehicles.seat();run(3)},
    key(code){onkeydown({code});run(4);onkeyup({code})},
    bounty(on){const why=on?startBounty():endBounty();run(2);return why||''},
    collar(){surrendered=true;run(150)},
    calm(){patrol.stop();run(2)}
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/dash-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  const state=()=>p.evaluate(()=>dashTest.state())
  const run=n=>p.evaluate(n=>dashTest.run(n),n)
  const walk=(x,z,frames)=>p.evaluate(([x,z,frames])=>dashTest.walk(x,z,frames),[x,z,frames])
  const sprint=(x,z,speed)=>p.evaluate(([x,z,speed])=>dashTest.sprint(x,z,speed),[x,z,speed])
  const ready=async()=>{await p.waitForSelector('#loading',{state:'detached'});await p.evaluate(()=>document.getElementById('opening')?.remove());await run(4)}
  const seconds=n=>n.toFixed(1)+' s'
  await ready()

  // Five courses on open, dry ground.
  const survey=await p.evaluate(()=>dashTest.survey())
  assert.deepEqual(survey.map(c=>c.id),courses.map(c=>c.id))
  for(const c of survey){assert.equal(c.bad,0,c.id+' runs through something');assert.equal(c.wet,0,c.id+' gets wet');assert(c.samples>200)}
  assert.deepEqual(survey.map(c=>c.place),courses.map(c=>c.place))
  let s=await state()
  assert.equal(s.on,-1);assert(!s.ring);assert(!s.arrow);assert.equal(s.stats.medals,0)
  const rating=s.rating

  // A passer-by is told what the pad is for. Stepping on it readies a run; the clock waits.
  const lap=courses.find(c=>c.id==='commons'),[pad,g1,g2,g3,g4]=lap.points
  await walk(pad[0]-15,pad[1],4)
  s=await state()
  assert.equal(s.toast,'Dog Dash · Commons Lap · Step on the paw pad to run');assert.equal(s.on,-1)
  await snap('pad')
  await walk(pad[0],pad[1],3)
  s=await state()
  assert.equal(s.on,courses.indexOf(lap));assert(s.waiting);assert.equal(s.pill,'Dog Dash · Commons Lap · Go when ready');assert(s.busy)
  assert.equal(s.banner,'COMMONS LAP');assert.match(s.detail,new RegExp('Gold '+seconds(par(lap,2))+' · Silver '+seconds(par(lap,1))+' · Bronze '+seconds(par(lap,0))))
  assert(s.ring);assert(s.after);assert(!s.gold);assert.deepEqual(s.at,g1)
  await run(60)
  s=await state()
  assert(s.waiting);assert.equal(s.time,0,'the clock holds on the pad')
  await snap('ready')

  // Off the pad the clock runs. Gates count in order; the last one glows gold.
  await sprint(g1[0]-10,g1[1])
  s=await state()
  assert(!s.waiting);assert(s.time>2.5&&s.time<3.6,'clock at '+s.time);assert.equal(s.gate,1);assert(s.arrow);assert.match(s.pill,/^Dog Dash · Commons Lap · 1\/4 · \d\.\d s$/)
  await snap('run')
  await sprint(...g1)
  s=await state()
  assert.equal(s.gate,2);assert.deepEqual(s.at,g2);assert(s.after);assert(!s.gold)
  await sprint(...g2);await sprint(...g3)
  s=await state()
  assert.equal(s.gate,4);assert.deepEqual(s.at,g4);assert(!s.after);assert(s.gold)
  await snap('last')
  await sprint(...g4)
  s=await state()
  assert.equal(s.on,-1);assert.equal(s.pill,'');assert(!s.ring);assert(!s.arrow);assert(!s.busy)
  const pot=tiers.reduce((sum,t)=>sum+t.pay,0),first=s.bests.commons
  assert(first>length(lap)/8-1&&first<=par(lap,2),'gold run took '+first)
  assert.equal(s.banner,'GOLD MEDAL');assert.equal(s.detail,'Commons Lap · '+seconds(first)+' · +$'+pot)
  assert.equal(s.cash,pot);assert.deepEqual(s.stats,{runs:1,cash:pot,medals:3});assert.equal(s.news,1);assert(s.rating-rating>=3*40+Math.floor(pot/100),'three medals lift the rating')
  await snap('gold')

  // The pad must be left before it will start another run, and a slower lap pays nothing more.
  await walk(pad[0],pad[1],3)
  assert.equal((await state()).on,-1,'the finish is too close to the pad to re-arm it')
  await walk(pad[0]+12,pad[1]+12,3);await walk(pad[0],pad[1],3)
  assert((await state()).waiting)
  for(const g of [g1,g2,g3,g4])await sprint(...g,5.2)
  s=await state()
  assert.equal(s.on,-1);assert.equal(s.cash,pot);assert.deepEqual(s.stats,{runs:2,cash:pot,medals:3});assert.equal(s.bests.commons,first)
  assert.equal(s.banner,'FINISHED');assert.match(s.detail,new RegExp('^Commons Lap · \\d\\d\\.\\d s · (Silver|Bronze) · Best '+seconds(first).replace('.','\\.')+'$'))

  // Slower than bronze earns nothing but still counts as a finish.
  await walk(pad[0]+12,pad[1]+12,3);await walk(pad[0],pad[1],3)
  for(const g of [g1,g2,g3,g4])await sprint(...g,4.2)
  s=await state()
  assert.equal(s.banner,'TOO SLOW');assert.match(s.detail,new RegExp('Bronze needs '+seconds(par(lap,0)).replace('.','\\.')+'$'))
  assert.deepEqual(s.stats,{runs:3,cash:pot,medals:3});assert.equal(s.cash,pot)

  // Wandering off, taking a car, another job, R, the phone and a collar all end a run.
  const start=async()=>{await walk(pad[0]+12,pad[1]+12,3);await walk(pad[0],pad[1],3);assert.equal((await state()).on,courses.indexOf(lap))}
  await start()
  await walk(g1[0]+Math.hypot(g1[0]-pad[0],g1[1]-pad[1])+stray+5,g1[1],3)
  s=await state()
  assert.equal(s.on,-1);assert.equal(s.toast,'Dog Dash · Too far from the course');assert.equal(s.pill,'')
  await start()
  await p.evaluate(()=>dashTest.seat())
  s=await state()
  assert.equal(s.on,-1);assert.equal(s.toast,'Dog Dash · Run abandoned');assert(s.driving)
  // The pad does nothing for a dog in a car.
  await p.evaluate(()=>dashTest.key('KeyR'))
  await start()
  assert.equal(await p.evaluate(()=>dashTest.bounty(true)),'')
  s=await state()
  assert.equal(s.on,-1);assert.equal(s.chase,'hunt');assert.equal(s.toast,'Dog Dash · Run abandoned')
  // With a bounty out, the pad refuses.
  await walk(pad[0]+12,pad[1]+12,3);await walk(pad[0],pad[1],3)
  s=await state()
  assert.equal(s.on,-1);assert.equal(s.toast,'Dog Dash · Finish your current job first')
  await p.evaluate(()=>dashTest.bounty(false))
  await start()
  await p.evaluate(()=>dashTest.key('KeyR'))
  assert.equal((await state()).on,-1)
  await start()
  await sprint(pad[0]+hold+3,pad[1])
  await p.tap('#phone');await app('Hustles')
  let menu=await p.textContent('#apps')
  assert.match(menu,/Dog Dash · 3 of 15 medals · Step on a paw pad, then sprint the gates on foot/);assert.match(menu,/Stop the dashCommons Lap · \d\.\d s/)
  assert.match(menu,new RegExp('Commons LapSunset Commons · Best '+seconds(first).replace('.','\\.')+' · Gold '+seconds(par(lap,2)).replace('.','\\.')+'Gold'))
  assert.match(menu,new RegExp('Strip SprintCasino Strip · Gold '+seconds(par(courses.find(c=>c.id==='strip'),2)).replace('.','\\.')+'GPS'))
  await snap('phone')
  await app('Stop the dash');await run(3)
  s=await state()
  assert.equal(s.on,-1);assert.equal(s.toast,'Dog Dash · Run abandoned')
  await start()
  await p.evaluate(()=>dashTest.collar())
  s=await state()
  assert.equal(s.on,-1);assert(!s.ring);assert.deepEqual(s.stats,{runs:3,cash:pot,medals:3})
  if(await p.locator('#release').isVisible())await p.tap('#release')
  await run(3);await p.evaluate(()=>dashTest.calm())
  // Bail came out of the winnings; the prize money on the rap sheet is untouched.
  const kept=(await state()).cash
  assert(kept<=pot)

  // The ZOOMIES cheat keeps the pads shut.
  await p.tap('#phone');await app('Cheats')
  await p.fill('#cheatWord','ZOOMIES');await p.locator('#apps form button').tap()
  assert.match(await p.textContent('#phoneMsg'),/On/)
  await p.tap('#hangup')
  await walk(pad[0]+12,pad[1]+12,3);await walk(pad[0],pad[1],3)
  s=await state()
  assert.equal(s.on,-1);assert.equal(s.toast,'Dog Dash · Switch the ZOOMIES cheat off first')
  await p.tap('#phone');await app('Cheats')
  await p.fill('#cheatWord','ZOOMIES');await p.locator('#apps form button').tap()
  assert.match(await p.textContent('#phoneMsg'),/Off/)
  await p.tap('#hangup')

  // A bronze on a second course pays bronze alone, then the records survive a reload.
  const wheel=courses.find(c=>c.id==='wheel'),slow=length(wheel)/(par(wheel,0)-2)
  const wire=(await state()).news
  await walk(wheel.points[0][0]-15,wheel.points[0][1],3);await walk(...wheel.points[0],3)
  assert.equal((await state()).on,courses.indexOf(wheel))
  for(const g of wheel.points.slice(1))await sprint(...g,slow)
  s=await state()
  assert.equal(s.on,-1);assert.equal(s.banner,'BRONZE MEDAL');assert.match(s.detail,/^Big Wheel Bolt · \d\d\.\d s · \+\$100$/)
  assert.equal(s.cash,kept+tiers[0].pay);assert.deepEqual(s.stats,{runs:4,cash:pot+tiers[0].pay,medals:4});assert(s.news<=wire,'only gold makes the news')
  const second=s.bests.wheel
  await p.reload();await ready()
  s=await state()
  assert.deepEqual(s.stats,{runs:4,cash:pot+tiers[0].pay,medals:4});assert.equal(s.bests.commons,first);assert.equal(s.bests.wheel,second);assert.equal(s.bests.strip,0)
  await p.tap('#phone');await app('Hustles')
  menu=await p.textContent('#apps')
  assert.match(menu,/Dog Dash · 4 of 15 medals/);assert.match(menu,new RegExp('Big Wheel BoltWonder Pier · Best '+seconds(second).replace('.','\\.')+' · Gold [\\d.]+ sBronze'))
  await p.tap('#hangup')
  await p.tap('#phone');await app('Stats')
  const sheet=await p.textContent('#apps')
  assert.match(sheet,/Dog Dash runs finished4/);assert.match(sheet,/Dog Dash prize money\$1,050/)
  assert.deepEqual(errors,[])
  console.log('Dog Dash courses, pads, clock, gates, medals, abandons, refusals, phone and saved records passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
