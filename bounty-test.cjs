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
   window.hunt={
    run,
    state:()=>({cash:jobs.cash,level:patrol.level,health:rescue.health,armor:rescue.armor,pill:$('hustle').textContent,busy:$('ui').classList.contains('hustling'),
     toast:$('objective').textContent,banner:stage.text,aim:!$('aim').hidden,impact:$('impact').hidden?'':$('impact').textContent,speed:v,
     mode:chase.state,mark:chase.mark&&{...chase.mark,road:!blocked(chase.mark.x,chase.mark.z,.6),seen:markRoot.visible,
      gap:Math.hypot(chase.mark.x-(drive?car:dog).position.x,chase.mark.z-(drive?car:dog).position.z)},
     stats:Object.fromEntries(['bounties','treats','wrecks','spent','blasts'].map(k=>[k,stats.get(k)]))}),
    ride(x,z){seat(x,z);run(30)},
    walk(x,z){drive=false;S.add(dog);dog.position.set(x,0,z);dog.rotation.y=0;cam=0;orbit=0;v=0;C.position.set(0,0,0);run(30)},
    // Parks the car a few metres behind the mark, pointing the same way.
    tail(back,speed=0){
     const m=chase.mark
     seat(m.x+Math.sin(m.heading)*back,m.z+Math.cos(m.heading)*back,m.heading);v=speed;run(speed?2:12)
    },
    calm(){patrol.stop();run(1)},
    earn(n){jobs.earn(n)},
    broke(){jobs.spend(jobs.cash)},
    hurt(n){rescue.hurt(n);run(1)},
    boom(){boom(chase.mark.x,chase.mark.z,5.4);run(2)},
    timeout(){bountyTick(161,drive?car.position:dog.position);run(1)},
    key(code){onkeydown({code});run(2)},
    stalls:()=>stalls.map(s=>({x:s.x,z:s.z,w:s.w,d:s.d,turned:s.g.rotation.y!==0,dry:!afloat(s.x,s.z),
     road:[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>!blocked(s.x+a*3.6,s.z+b*3.6,.3)).length})),
    solid:(x,z,r)=>[footBlocked(x,z,r),driveHit(x,z,r)],
    pillBox(){const r=$('hustle').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]}
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/bounty-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  const state=()=>p.evaluate(()=>hunt.state())
  const run=n=>p.evaluate(n=>hunt.run(n),n)
  const ready=async()=>{await p.waitForSelector('#loading',{state:'detached'});await p.evaluate(()=>document.getElementById('opening')?.remove());await run(4)}
  await ready()

  // The board lives on the phone. Taking a bounty closes it and puts a marked car on a road nearby.
  await p.evaluate(()=>hunt.ride(100,-25))
  await p.tap('#phone');await app('Hustles')
  let menu=await p.textContent('#apps')
  assert.match(menu,/Bounty board · 0 claimed/);assert.match(menu,/Take a bounty.*Scruffy McGraw · Red Comet.*\$600/)
  await snap('board')
  await app('Take a bounty');await run(2)
  assert(await p.locator('#phoneScreen').isHidden().catch(()=>true))
  let s=await state()
  assert.equal(s.mode,'hunt');assert.match(s.pill,/^Bounty · Scruffy McGraw · 100% · 1(60|59)s$/);assert(s.busy)
  assert.equal(s.banner,'BOUNTY');assert.equal(s.mark.pay,600);assert.equal(s.mark.ride,'Comet')
  assert(s.mark.gap>105&&s.mark.gap<275,'gap '+s.mark.gap);assert(s.mark.road);assert(s.mark.seen)
  const box=await p.evaluate(()=>hunt.pillBox())
  assert(box[0]>=0&&box[2]<=844&&box[1]>=0&&box[3]<=390)

  // Left alone it cruises along the streets and never cuts through a block.
  let from=[s.mark.x,s.mark.z],travelled=0
  for(let i=0;i<10;i++){
   await run(30);s=await state()
   assert(s.mark.road,'off the road at '+s.mark.x+','+s.mark.z)
   travelled+=Math.hypot(s.mark.x-from[0],s.mark.z-from[1]);from=[s.mark.x,s.mark.z]
  }
  assert(travelled>35,'cruised '+travelled)
  // Other hustles wait until the hunt is over.
  await p.tap('#phone');await app('Hustles')
  menu=await p.textContent('#apps')
  assert.match(menu,/Drop bounty.*Scruffy McGraw/);assert.doesNotMatch(menu,/Take a bounty/)
  await p.tap('#hangup')

  // On its tail the sight locks on, and FIRE dents it without spending heavy ammo.
  await p.evaluate(()=>{hunt.tail(9);hunt.calm()})
  s=await state()
  assert(s.aim);assert.equal(s.mark.health,100);assert(s.mark.spooked)
  await p.tap('#fire');await run(2)
  s=await state()
  assert.equal(s.mark.health,75);assert.equal(s.impact,'CLANG!');assert.match(s.pill,/ 75% /);assert(s.level>=1)
  await snap('shot')
  // A ram at speed costs it more and bounces the hunter back.
  await p.evaluate(()=>hunt.tail(2.8,16))
  s=await state()
  assert.equal(s.mark.health,41);assert(s.speed<0)
  // Crawling into it does nothing.
  await p.evaluate(()=>hunt.tail(2.8,3))
  assert.equal((await state()).mark.health,41)
  // A blast finishes the job: wreck, purse, record.
  const before=(await state()).cash
  await p.evaluate(()=>hunt.boom())
  s=await state()
  assert.equal(s.mode,'idle');assert.equal(s.mark,null);assert.equal(s.cash,before+600);assert.equal(s.stats.bounties,1)
  assert.equal(s.banner,'BOUNTY CLAIMED');assert.equal(s.pill,'');assert(!s.busy);assert(s.stats.wrecks>=1)
  await snap('claimed')
  await p.evaluate(()=>hunt.calm());await run(120)

  // The next mark is someone new with a bigger purse. Dropping it clears the board.
  await p.tap('#phone');await app('Hustles')
  menu=await p.textContent('#apps')
  assert.match(menu,/Bounty board · 1 claimed/);assert.match(menu,/Take a bounty.*Lady Mange · Red Viper.*\$750/)
  await app('Take a bounty');await run(2)
  s=await state()
  assert.equal(s.mark.name,'Lady Mange');assert.equal(s.mark.pay,750)
  await p.tap('#phone');await app('Hustles');await app('Drop bounty');await run(2)
  s=await state()
  assert.equal(s.mode,'idle');assert.equal(s.pill,'');assert.equal(s.toast,'Bounty dropped');assert.equal(s.stats.bounties,1)
  await run(120)

  // Run out the clock and the mark gets away for nothing. A reset also ends a hunt.
  await p.tap('#phone');await app('Hustles');await app('Take a bounty');await run(110)
  const purse=(await state()).cash
  await p.evaluate(()=>hunt.timeout())
  s=await state()
  assert.equal(s.mode,'idle');assert.equal(s.banner,'GOT AWAY');assert.equal(s.cash,purse);assert.equal(s.stats.bounties,1)
  await run(120)
  await p.tap('#phone');await app('Hustles');await app('Take a bounty');await run(2)
  assert.equal((await state()).mode,'hunt')
  await p.evaluate(()=>hunt.key('KeyR'))
  s=await state()
  assert.equal(s.mode,'idle');assert.equal(s.pill,'')
  await run(120)

  // Treat carts stand on dry kerbs beside exactly one road and are solid.
  const stalls=await p.evaluate(()=>hunt.stalls())
  assert(stalls.length>=10)
  for(const c of stalls){assert(c.dry);assert(c.road>=1,'no road by cart '+c.x+','+c.z);assert.equal(c.turned,c.w<c.d)}
  const cart=stalls[0]
  assert.deepEqual(await p.evaluate(c=>hunt.solid(c.x,c.z,.37),cart),[true,true])
  assert.deepEqual(await p.evaluate(c=>hunt.solid(c.x-c.w-1,c.z-c.d-1,.37),cart),[false,false])
  // A hungry dog with money gets fed once; armour is not part of the deal.
  await p.evaluate(c=>{hunt.calm();hunt.earn(60);hunt.walk(c.x,c.z-c.d-6);hunt.hurt(40)},cart)
  s=await state()
  const cash=s.cash
  assert.equal(s.health,60);assert.equal(s.stats.treats,0)
  await p.evaluate(c=>hunt.walk(c.x,c.z-c.d-1.1),cart)
  s=await state()
  assert.equal(s.health,100);assert.equal(s.cash,cash-25);assert.equal(s.stats.treats,1);assert.equal(s.armor,0)
  assert.equal(s.toast,'Treat · −$25 · Health full')
  await snap('treat')
  // Full health is turned away for free, and so is an empty wallet.
  await run(220)
  s=await state()
  assert.equal(s.cash,cash-25);assert.equal(s.toast,'Treat cart · Come back hungry');assert.equal(s.stats.treats,1)
  await p.evaluate(()=>{hunt.broke();hunt.hurt(30)});await run(3)
  s=await state()
  assert.equal(s.health,70);assert.equal(s.cash,0);assert.equal(s.toast,'Treat cart · A treat costs $25');assert.equal(s.stats.treats,1)
  // Nobody serves a car.
  await p.evaluate(c=>{hunt.earn(100);hunt.ride(c.x,c.z-c.d-2.4)},cart);await run(200)
  s=await state()
  assert.equal(s.health,70);assert.equal(s.cash,100)

  // Claims and treats survive a reload and show on the phone.
  await p.reload();await ready()
  await p.tap('#phone');await app('Hustles')
  assert.match(await p.textContent('#apps'),/Bounty board · 1 claimed/)
  await p.tap('#back');await app('Stats')
  const sheet=await p.textContent('#apps')
  assert.match(sheet,/Bounties claimed1/);assert.match(sheet,/Treats bought1/)
  assert.deepEqual(errors,[])
  console.log('Bounty board, fleeing marks, rams, drive-by dents, purses and treat carts passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
