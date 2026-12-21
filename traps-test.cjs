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
   window.trap={
    run,
    state:()=>({cash:jobs.cash,card:$('card').classList.contains('on')?[$('card').firstChild.textContent,$('card').lastChild.textContent]:null,banner:stage.text,
     flash:$('flash').classList.contains('on'),golds:stats.count('golds'),panic:civilians().filter(w=>w.panic>0).length,
     bests:Object.fromEntries(traps.map(t=>[t.id,stats.get('trap-'+t.id)])),
     stats:Object.fromEntries(['snaps','trapBest','honks'].map(k=>[k,stats.get(k)]))}),
    list:()=>traps.map(t=>({id:t.id,name:t.name,at:t.at,axis:t.axis,road:!blocked(t.at[0],t.at[1],1.2),dry:!afloat(t.at[0],t.at[1]),built:!!t.g&&t.g.parent===S})),
    pad:()=>[...document.querySelectorAll('#pad button')].filter(b=>getComputedStyle(b).display!=='none'&&!b.hidden).map(b=>{
     const r=b.getBoundingClientRect();return [b.id||b.className,r.left,r.top,r.right,r.bottom]}),
    ride(x,z,yaw=0){seat(x,z,yaw);run(30)},
    walk(x,z){drive=false;S.add(dog);dog.position.set(x,0,z);dog.rotation.y=0;cam=0;orbit=0;v=0;C.position.set(0,0,0);run(30)},
    // Puts the car on a camera line at a set speed and lets one frame read it.
    pass(i,kmh){
     const t=traps[i]
     seat(t.at[0],t.at[1],t.axis?0:-Math.PI/2);v=kmh/3.6;run(1)
    },
    rest(){for(const t of traps)if(Math.hypot(car.position.x-t.at[0],car.position.z-t.at[1])<30){seat(100,-25)}run(170)},
    stand(x,z){
     const [first,...rest]=civilians().filter(w=>!w.down)
     for(const w of rest)if(Math.hypot(w.root.position.x-x,w.root.position.z-z)<45)w.root.position.set(w.root.position.x,0,z+400)
     first.root.position.set(x,0,z);first.x=x;first.z=z;first.panic=0;run(2)
    },
    key(code){onkeydown({code});run(2)},
    done:()=>completion().rows.find(r=>r.label==='Speed traps')
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/traps-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  const state=()=>p.evaluate(()=>trap.state())
  const run=n=>p.evaluate(n=>trap.run(n),n)
  const names=async()=>(await p.evaluate(()=>trap.pad())).map(b=>b[0])
  const ready=async()=>{await p.waitForSelector('#loading',{state:'detached'});await p.evaluate(()=>document.getElementById('opening')?.remove());await run(4)}
  await ready()

  // Every camera stands over a dry road, mid-block.
  const list=await p.evaluate(()=>trap.list())
  assert.equal(list.length,10)
  for(const t of list){assert(t.road,t.id+' is off the road');assert(t.dry,t.id);assert(t.built,t.id)}

  // HORN only shows at the wheel and never overlaps another pad button.
  await p.evaluate(()=>trap.walk(100,-20))
  assert(!(await names()).some(n=>n.includes('horn')))
  await p.evaluate(()=>trap.key('KeyX'))
  assert.equal((await state()).stats.honks,0)
  await p.evaluate(()=>trap.ride(100,-25))
  const pad=await p.evaluate(()=>trap.pad())
  assert(pad.some(b=>b[0].includes('horn')))
  for(const a of pad)for(const b of pad)if(a!==b)assert(a[3]<=b[1]+1||b[3]<=a[1]+1||a[4]<=b[2]+1||b[4]<=a[2]+1,a[0]+' overlaps '+b[0])
  for(const b of pad)assert(b[1]>=0&&b[2]>=0&&b[3]<=844&&b[4]<=390,b[0])
  // A honk sends the pedestrian ahead running, and the key works too.
  await p.evaluate(()=>trap.stand(100,-36))
  assert.equal((await state()).panic,0)
  await p.tap('#pad .horn');await run(2)
  let s=await state()
  assert.equal(s.stats.honks,1);assert(s.panic>=1)
  await snap('horn')
  await run(30)
  await p.evaluate(()=>trap.key('KeyX'))
  assert.equal((await state()).stats.honks,2)

  // Too slow: the camera says so and keeps its film. Parking under it reads nothing.
  await p.evaluate(()=>trap.ride(425,2,-Math.PI/2));await run(110)
  s=await state()
  assert.equal(s.card,null);assert.equal(s.bests.downtown,0)
  await p.evaluate(()=>trap.pass(0,60))
  s=await state()
  assert.match(s.card[0],/^Speed trap · (5\d|60) km\/h$/);assert.equal(s.card[1],'Too slow · Bronze starts at 80 km/h')
  assert.equal(s.cash,0);assert.equal(s.stats.snaps,0);assert(!s.flash);assert(s.bests.downtown>=50)
  // It rests after a reading, so turning straight round earns nothing.
  await p.evaluate(()=>trap.pass(0,150))
  s=await state()
  assert.equal(s.cash,0);assert.equal(s.stats.snaps,0)
  await p.evaluate(()=>trap.rest())

  // Bronze flashes and pays once. The same tier again is only a new best.
  await p.evaluate(()=>trap.pass(0,92))
  s=await state()
  assert.match(s.card[0],/^Speed trap · (8\d|9\d) km\/h$/);assert.equal(s.card[1],'Bronze · +$100 · Silver at 110')
  assert.equal(s.cash,100);assert.equal(s.stats.snaps,1);assert(s.flash);assert.equal(s.golds,0)
  await snap('bronze')
  await p.evaluate(()=>trap.rest())
  await p.evaluate(()=>trap.pass(0,104))
  s=await state()
  assert.equal(s.card[1],'Bronze · New best · Silver at 110');assert.equal(s.cash,100);assert.equal(s.stats.snaps,2)
  await p.evaluate(()=>trap.rest())
  // Straight to gold collects silver and gold together.
  await p.evaluate(()=>trap.pass(0,160))
  s=await state()
  assert.match(s.card[0],/^Speed trap · 1[45]\d km\/h$/);assert.equal(s.card[1],'Gold · +$850')
  assert.equal(s.cash,950);assert.equal(s.golds,1);assert(s.bests.downtown>=140);assert.equal(s.stats.trapBest,s.bests.downtown)
  assert.deepEqual(await p.evaluate(()=>{const r=trap.done();return [r.done,r.total]}),[1,10])
  await snap('gold')

  // The phone points at the nearest camera still short of gold.
  await p.evaluate(()=>trap.ride(430,2,-Math.PI/2))
  await p.tap('#phone');await app('Hustles')
  let menu=await p.textContent('#apps')
  assert.match(menu,/Speed traps · 1 of 10 gold · Bronze 80, Silver 110, Gold 140 km\/h/)
  assert.match(menu,/Nearest open trap(North Heights|Casino Strip|Motor Mile|Riviera Heights|Airport Express) · No pass yet/)
  await snap('phone')
  await p.tap('#hangup')

  // Gold at the other nine pays the jackpot once and completes the row.
  let cash=(await state()).cash
  for(let i=1;i<10;i++){
   await p.evaluate(i=>trap.pass(i,165),i)
   s=await state()
   assert.equal(s.golds,i+1,'camera '+i);assert.equal(s.cash,cash+950+(i===9?4000:0));cash=s.cash
  }
  assert.equal((await state()).banner,'SPEED DEMON')
  assert.deepEqual(await p.evaluate(()=>{const r=trap.done();return [r.done,r.total,r.percent]}),[10,10,100])
  await p.evaluate(()=>trap.rest())
  await p.evaluate(()=>trap.pass(3,170))
  s=await state()
  assert.equal(s.cash,cash);assert.equal(s.golds,10)

  // Records survive a reload and reach the phone and the rap sheet.
  await p.reload();await ready()
  s=await state()
  assert.equal(s.golds,10);assert(s.bests.downtown>=140);assert.equal(s.stats.honks,2)
  await p.tap('#phone');await app('Hustles')
  menu=await p.textContent('#apps')
  assert.match(menu,/Speed traps · 10 of 10 gold/);assert.match(menu,/Nearest speed trap.* · Best 1\d\d km\/h · Gold/)
  await p.tap('#back');await app('Stats')
  const sheet=await p.textContent('#apps')
  assert.match(sheet,/Speed trap flashes1\d/);assert.match(sheet,/Fastest trap pass1\d\d km\/h/);assert.match(sheet,/Horn blasts2/)
  assert.deepEqual(errors,[])
  console.log('Speed trap gantries, readings, tiers, jackpot, horn and saved records passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
