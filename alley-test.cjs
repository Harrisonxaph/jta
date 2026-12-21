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
   const civilians=()=>updatePeople.crowd.filter(w=>!w.role&&!w.rival&&!w.weapon&&!w.inside)
   const place=(x,z)=>{drive=false;S.add(dog);dog.position.set(x,0,z);dog.rotation.y=0;v=0}
   window.alley={
    run,
    state:()=>({cash:jobs.cash,level:patrol.level,pill:$('hustle').textContent,busy:$('ui').classList.contains('hustling'),
     toast:$('objective').textContent,banner:stage.text,aim:!$('aim').hidden,impact:$('impact').hidden?'':$('impact').textContent,
     round:cans.state,score:cans.score,left:cans.left,up:cans.slots.map(s=>s.kind),open:canMarks.filter(m=>!m.down).length,orbit,
     lifted:canMarks.map(m=>Math.round((m.root.position.y-turf)*100)/100),shown:canMarks.map(m=>Object.keys(m.parts).filter(k=>m.parts[k].visible).join()),
     stats:Object.fromEntries(['canRounds','canBest','cans','blasts'].map(k=>[k,stats.get(k)]))}),
    site:()=>({pad:canPad,x:lane.x,z:lane.z,row:canRow,back:lane.back,half:lane.half,xs:canMarks.map(m=>m.root.position.x),built:alleyG.parent===S&&canMarks.every(m=>m.root.parent===S),
     lawn:[[lane.x,canRow],[lane.x-lane.half,lane.z+lane.back],[lane.x+lane.half,lane.z+lane.back],canPad].every(([x,z])=>blocked(x,z,.5)&&!afloat(x,z)),
     free:[[lane.x,lane.z+1],[lane.x-lane.half,lane.z+lane.back],[lane.x+lane.half,lane.z],canPad].every(([x,z])=>!footBlocked(x,z,.37)),
     counter:footBlocked(lane.x,canRow,.37)&&footBlocked(lane.x-5,canRow-.5,.37)&&driveHit(lane.x+4,canRow,1),sight:!footBlocked(lane.x,canRow,.04),
     place:placeName(lane.x,lane.z)}),
    walk(x,z){place(x,z);cam=0;orbit=0;C.position.set(0,0,0);run(30)},
    step(x,z,n=3){place(x,z);run(n)},
    ride(x,z){seat(x,z);run(12)},
    // Leaves one target standing and keeps every other stand down.
    only(list,kind='can'){
     cans.slots.forEach((s,i)=>{const on=[].concat(list).includes(i);s.kind=on?kind:'';s.t=on?99:0;s.rest=on?0:99})
     run(14)
    },
    // Stands a target up without touching the others.
    raise(i,kind='can'){const s=cans.slots[i];s.kind=kind;s.t=99;s.rest=0;run(14)},
    knock(n){for(let k=0;k<n;k++){const s=cans.slots[k%7];s.kind='can';s.t=9;canStrike(canMarks[k%7])}run(2)},
    // Runs the clock down to its last moment; the game itself calls time.
    time(){cans.step(cans.left-.04);run(4)},
    // One bystander stands at the spot; everyone else nearby is moved well away.
    stand(x,z){
     const [first,...rest]=civilians().filter(w=>!w.down)
     for(const w of rest)if(Math.hypot(w.root.position.x-x,w.root.position.z-z)<60)w.root.position.set(w.root.position.x,0,z+400)
     first.root.position.set(x,0,z);first.x=x;first.z=z;first.panic=0;run(2)
    },
    down:()=>civilians().filter(w=>w.down).length,
    bounty:()=>startBounty(),
    boom(x,z){boom(x,z,5.4);run(2)},
    calm(){patrol.stop();run(2)},
    done:()=>completion().rows.find(r=>r.label==='Tin Can Alley medals')
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/alley-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  const state=()=>p.evaluate(()=>alley.state())
  const run=n=>p.evaluate(n=>alley.run(n),n)
  const ready=async()=>{await p.waitForSelector('#loading',{state:'detached'});await p.evaluate(()=>document.getElementById('opening')?.remove());await run(4)}
  const shoot=async()=>{await p.tap('#pad .shoot');await run(14)}
  await ready()

  // The alley stands on dry lawn in Sunset Commons: the counter stops dogs and cars, shots pass over it.
  const site=await p.evaluate(()=>alley.site())
  assert(site.built);assert(site.lawn,'on the lawn');assert(site.free,'lane is clear');assert(site.counter,'counter is solid');assert(site.sight,'shots cross the counter')
  assert.equal(site.place,'Sunset Commons');assert.equal(site.xs.length,7)
  const [px,pz]=site.pad

  // Nothing starts beside the pad, or from a car parked on it.
  await p.evaluate(([x,z])=>alley.walk(x+4,z+3),site.pad)
  let s=await state()
  assert.equal(s.toast,'Tin Can Alley · Step on the yellow pad to play')
  await run(110)
  s=await state()
  assert.equal(s.round,'idle');assert.equal(s.pill,'');assert.equal(s.open,0);assert(!s.aim)
  await p.evaluate(([x,z])=>alley.ride(x,z),site.pad)
  assert.equal((await state()).round,'idle')
  // Park it out of the line of fire.
  await p.evaluate(([x,z])=>alley.ride(x-12,z+19),site.pad)

  // Stepping on the pad starts the clock and turns the camera to the row.
  await p.evaluate(([x,z])=>alley.walk(x+4,z+3),site.pad)
  await p.evaluate(([x,z])=>alley.step(x,z),site.pad)
  s=await state()
  assert.equal(s.round,'live');assert.equal(s.banner,'TIN CAN ALLEY');assert.match(s.pill,/^Tin Can Alley · 0 pts · (29|30) s$/);assert(s.busy);assert.equal(s.orbit,0)
  assert.equal(s.cash,0);assert.equal(s.stats.canRounds,0)
  // Other hustles wait until the round is over.
  assert.equal(await p.evaluate(()=>alley.bounty()),'Finish your current job first')

  // A can straight ahead rises from the counter, takes the aim and falls to one shot. Nobody calls the police.
  await p.evaluate(()=>alley.only(3))
  s=await state()
  assert.deepEqual(s.up,['','','','can','','','']);assert.equal(s.open,1);assert(s.aim,'aim settles on the can');assert.equal(s.shown[3],'can')
  assert(s.lifted[3]>.7,'can is up: '+s.lifted[3]);assert(s.lifted[0]<.1,'others stay down: '+s.lifted[0])
  await run(40)
  await snap('can')
  await shoot()
  s=await state()
  assert.equal(s.score,1);assert.equal(s.stats.cans,1);assert.equal(s.level,0);assert.equal(s.up[3],'');assert.match(s.pill,/^Tin Can Alley · 1 pt · \d+ s$/)
  // Gold pays three, wherever it stands.
  await p.evaluate(()=>alley.only(6,'gold'))
  assert.equal((await state()).shown[6],'gold')
  await p.tap('#pad .shoot');await run(2)
  s=await state()
  assert.equal(s.score,4);assert.equal(s.impact,'GOLD +3');assert.equal(s.stats.cans,2)
  await run(14)
  // The duck squeaks and takes three back.
  await p.evaluate(()=>alley.only(1,'duck'))
  assert.equal((await state()).shown[1],'duck')
  await snap('duck')
  await p.tap('#pad .shoot');await run(2)
  s=await state()
  assert.equal(s.score,1);assert.equal(s.impact,'SQUEAK −3');assert.equal(s.stats.cans,2);assert.equal(s.level,0)
  await run(14)

  // With a can and a duck both up, the one the dog stands in front of takes the shot.
  await p.evaluate(()=>{alley.only([]);alley.raise(1,'duck');alley.raise(5)})
  await p.evaluate(([x,z,far])=>alley.step(far,z-.6,16),[px,pz,site.xs[5]])
  await shoot()
  s=await state()
  assert.equal(s.score,2,'lined up with the can');assert.equal(s.up[1],'duck')
  await p.evaluate(()=>alley.raise(5))
  await p.evaluate(([x,z,far])=>alley.step(far,z-.6,16),[px,pz,site.xs[1]])
  await shoot()
  s=await state()
  assert.equal(s.score,0,'lined up with the duck');assert.equal(s.up[5],'can')

  // While the round runs, a bystander beside the row is never in the sights, cans up or not.
  await p.evaluate(()=>alley.only([]))
  await p.evaluate(([x,z])=>alley.stand(x+3,z+2.5),[site.x,site.row])
  await p.evaluate(([x,z])=>alley.step(x,z+1,16),[site.x,site.z])
  s=await state()
  assert(!s.aim,'no aim at a bystander during the drill')
  const fallen=await p.evaluate(()=>alley.down())
  await shoot()
  s=await state()
  assert.equal(await p.evaluate(()=>alley.down()),fallen);assert.equal(s.level,0);assert.equal(s.score,0)
  // In front of the rope the cans are out of play, and a shot there is an ordinary shot.
  await p.evaluate(()=>alley.only(3))
  await p.evaluate(([x,z])=>alley.step(x,z-3,16),[site.x,site.z])
  s=await state()
  assert(s.aim,'the bystander is fair game past the rope');assert.equal(s.open,1)
  await shoot()
  s=await state()
  assert.equal(s.score,0);assert.equal(s.up[3],'can');assert.equal(await p.evaluate(()=>alley.down()),fallen+1);assert(s.level>=1)
  await p.evaluate(([x,z])=>{alley.calm();alley.stand(x+3,z+500);alley.step(x,z+1,16)},[site.x,site.z])
  s=await state()
  assert(s.aim);assert.equal(s.level,0)

  // A cannon round on the counter clears whatever is up, and that does bring the police.
  await p.evaluate(()=>alley.only([2,3,4]))
  await p.evaluate(([x,z])=>alley.boom(x,z),[site.x,site.row])
  s=await state()
  assert.equal(s.score,3);assert.equal(s.stats.blasts,1);assert(s.level>=1)
  await p.evaluate(()=>alley.calm())

  // Time is called on a Bronze card: points pay, the medal pays once, and the pad waits to be stepped on again.
  await p.evaluate(()=>alley.knock(10))
  s=await state()
  assert.equal(s.score,13)
  await p.evaluate(()=>alley.time())
  s=await state()
  assert.equal(s.round,'idle');assert.equal(s.pill,'');assert.equal(s.cash,13*5+150);assert.deepEqual([s.stats.canRounds,s.stats.canBest],[1,13])
  assert.equal(s.open,0);assert.deepEqual(s.up,['','','','','','',''])
  await run(80)
  s=await state()
  assert.equal(s.banner,'BRONZE ROUND');assert.equal(s.round,'idle','no restart while still on the pad')
  await snap('bronze')
  assert.deepEqual(await p.evaluate(()=>{const r=alley.done();return [r.done,r.total]}),[1,3])
  await run(60)
  assert((await state()).lifted.every(y=>y<.1),'targets sink back into the counter')

  // Straight to Gold collects Silver and Gold together.
  let cash=s.cash
  await p.evaluate(([x,z])=>alley.step(x+4,z+3),site.pad)
  await p.evaluate(([x,z])=>alley.step(x,z),site.pad)
  assert.equal((await state()).round,'live')
  await p.evaluate(()=>{alley.knock(31);alley.time()})
  s=await state()
  assert.equal(s.cash,cash+31*5+350+800);assert.deepEqual([s.stats.canRounds,s.stats.canBest],[2,31])
  cash=s.cash
  await run(90)
  assert.equal((await state()).banner,'GOLD ROUND')
  assert.deepEqual(await p.evaluate(()=>{const r=alley.done();return [r.done,r.total,r.percent]}),[3,3,100])

  // A weaker card afterwards pays its points and nothing more.
  await p.evaluate(([x,z])=>alley.step(x+4,z+3),site.pad)
  await p.evaluate(([x,z])=>alley.step(x,z),site.pad)
  await p.evaluate(()=>{alley.knock(4);alley.time()})
  s=await state()
  assert.equal(s.cash,cash+20);assert.deepEqual([s.stats.canRounds,s.stats.canBest],[3,31])
  cash=s.cash
  await run(140)
  assert.equal((await state()).banner,'ROUND OVER')

  // Walking off mid-round abandons it: no pay, no round on the sheet.
  await p.evaluate(([x,z])=>alley.step(x+4,z+3),site.pad)
  await p.evaluate(([x,z])=>alley.step(x,z),site.pad)
  await p.evaluate(()=>alley.knock(6))
  assert.equal((await state()).round,'live')
  await p.evaluate(([x,z])=>alley.step(x,z+60),site.pad)
  s=await state()
  assert.equal(s.round,'idle');assert.equal(s.cash,cash);assert.equal(s.stats.canRounds,3);assert.equal(s.pill,'');assert.match(s.toast,/Round abandoned/)

  // The phone lists the alley with the best card, and the records survive a reload.
  await p.tap('#phone');await app('Hustles')
  let menu=await p.textContent('#apps')
  assert.match(menu,/Tin Can Alley · Best 31 · Gold · Bronze 12, Silver 21, Gold 30/);assert.match(menu,/Sunset Commons · Step on the pad, shoot cans, spare the duck/)
  await snap('phone')
  await p.tap('#hangup')
  await p.reload();await ready()
  s=await state()
  assert.deepEqual([s.stats.canRounds,s.stats.canBest],[3,31]);assert.equal(s.round,'idle')
  await p.tap('#phone');await app('Stats')
  const sheet=await p.textContent('#apps')
  assert.match(sheet,/Tin Can Alley rounds3/);assert.match(sheet,/Best Tin Can Alley score31 pts/);assert.match(sheet,/Cans shot\d\d/)
  assert.deepEqual(errors,[])
  console.log('Tin Can Alley site, pad, aim, scoring, medals, abandon and saved records passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
