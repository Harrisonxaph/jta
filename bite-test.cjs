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
   const civilians=()=>updatePeople.crowd.filter(w=>!w.role&&!w.rival&&!w.weapon&&!w.inside)
   const ammo=()=>JSON.parse(localStorage.getItem('bay-arms')).ammo
   window.bite={
    run,
    state:()=>({cash:jobs.cash,level:patrol.level,weapon:$('weapon').textContent,ammo:ammo(),health:rescue.health,
     aim:!$('aim').hidden,impact:$('impact').hidden?'':$('impact').textContent,down:civilians().filter(w=>w.down).length,
     card:$('card').classList.contains('on')?$('card').textContent:'',
     stats:Object.fromEntries(['blasts','wrecks','knocked','rank'].map(k=>[k,stats.get(k)]))}),
    pad:()=>[...document.querySelectorAll('#pad button')].filter(b=>getComputedStyle(b).display!=='none'&&!b.hidden).map(b=>{
     const r=b.getBoundingClientRect();return [b.id||b.className,r.left,r.top,r.right,r.bottom]}),
    ride(x,z){
     drive=true;car.add(dog);dog.position.set(0,0,0);dog.rotation.y=0;vehicles.seat()
     car.position.set(x,0,z);car.rotation.y=0;cam=0;orbit=0;v=turn=slide=0
     tricks.clear();C.position.set(0,0,0);run(30)
    },
    walk(x,z){drive=false;S.add(dog);dog.position.set(x,0,z);dog.rotation.y=0;cam=0;orbit=0;v=0;C.position.set(0,0,0);run(30)},
    // Clears the street ahead, then stands one bystander there.
    stand(x,z){
     const [first,...rest]=civilians().filter(w=>!w.down)
     for(const w of rest)if(Math.hypot(w.root.position.x-x,w.root.position.z-z)<45)w.root.position.set(w.root.position.x,0,z+400)
     first.root.position.set(x,0,z);first.x=x;first.z=z;run(2)
    },
    calm(){patrol.stop();run(1)},
    earn(n){jobs.earn(n)},
    select(i){arms.select(i);run(1)},
    grant(){arms.grant();run(1)},
    cab(){const q=vehicles.locate('Cab');return q&&[q.x,q.z]},
    boom(x,z){boom(x,z,5.4);run(2)}
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/bite-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  const state=()=>p.evaluate(()=>bite.state())
  const run=n=>p.evaluate(n=>bite.run(n),n)
  const names=async()=>(await p.evaluate(()=>bite.pad())).map(b=>b[0])
  await p.waitForSelector('#loading',{state:'detached'})
  await p.evaluate(()=>document.getElementById('opening').remove())
  await run(4)

  // FIRE only shows at the wheel and never overlaps another pad button.
  await p.evaluate(()=>bite.walk(100,-20))
  assert(!(await names()).includes('fire'))
  await p.evaluate(()=>bite.ride(100,-25))
  const pad=await p.evaluate(()=>bite.pad())
  assert(pad.some(b=>b[0]==='fire'))
  for(const a of pad)for(const b of pad)if(a!==b)assert(a[3]<=b[1]+1||b[3]<=a[1]+1||a[4]<=b[2]+1||b[4]<=a[2]+1,a[0]+' overlaps '+b[0])
  for(const b of pad)assert(b[1]>=0&&b[2]>=0&&b[3]<=844&&b[4]<=390,b[0])

  // A drive-by: the sight finds a bystander ahead and one tap knocks them down.
  await p.evaluate(()=>bite.stand(100,-38))
  let s=await state()
  assert(s.aim);assert.equal(s.level,0)
  const before=s.down
  await snap('aim')
  await p.tap('#fire');await run(2)
  s=await state()
  assert.equal(s.down,before+1);assert.equal(s.impact,'POW!');assert(s.level>=1);assert.equal(s.stats.knocked,1)
  await snap('driveby')
  await p.evaluate(()=>bite.calm())

  // The store sells cannon rounds at their own price. The first pack equips it.
  await p.evaluate(()=>{bite.walk(150,-24);bite.earn(500)})
  const purse=(await state()).cash
  await p.tap('#phone');await app('Store')
  assert.match(await p.locator('#apps button').filter({hasText:'Fetch cannon'}).textContent(),/4 rounds · Explosive\$450$/)
  await app('Fetch cannon')
  assert.match(await p.textContent('#phoneMsg'),/^Pack added · \$\d+$/)
  s=await state()
  assert.equal(s.cash,purse-450);assert.equal(s.ammo[4],4);assert.equal(s.weapon,'Cannon · 4')
  await app('Fetch cannon')
  assert.equal(await p.textContent('#phoneMsg'),'Ammo full or low funds')
  await p.tap('#hangup')

  // On foot the round flies, lands and knocks the target over. Police hear it.
  await p.evaluate(()=>bite.stand(150,-40))
  const standing=(await state()).down
  await p.tap('#pad .shoot');await run(3)
  s=await state()
  assert.equal(s.ammo[4],3);assert.equal(s.stats.blasts,0)
  await snap('flight')
  await run(30)
  s=await state()
  assert.equal(s.stats.blasts,1);assert(s.down>standing);assert(s.level>=2);assert.equal(s.health,100)
  await snap('blast')
  await p.evaluate(()=>bite.calm())

  // A blast wrecks traffic beside it, and standing too close hurts.
  const cab=await p.evaluate(()=>bite.cab())
  assert(cab)
  await p.evaluate(([x,z])=>bite.boom(x,z),cab)
  s=await state()
  assert.equal(s.stats.blasts,2);assert(s.stats.wrecks>=1)
  await p.evaluate(()=>{bite.calm();bite.walk(150,-24);bite.boom(152,-24)})
  s=await state()
  assert(s.health<100&&s.health>0);assert.equal(s.stats.blasts,3)
  await p.evaluate(()=>bite.calm())

  // Heavy weapons stay holstered in a vehicle: the sidearm fires and their ammo is kept.
  await p.evaluate(()=>{bite.grant();bite.select(2);bite.ride(100,-25);bite.stand(100,-37)})
  s=await state()
  const kept=s.ammo.slice(),felled=s.down
  await p.keyboard.down('KeyG');await run(3);await p.keyboard.up('KeyG')
  s=await state()
  assert.deepEqual(s.ammo,kept);assert.equal(s.down,felled+1);assert.equal(s.stats.blasts,3)
  await p.evaluate(()=>bite.calm())

  // All five weapons fit on the wheel of a small phone, and 5 picks the cannon.
  await p.evaluate(()=>bite.walk(150,-24))
  await p.tap('#weapon')
  const slots=await p.evaluate(()=>[...document.querySelectorAll('#slots button')].map(b=>{const r=b.getBoundingClientRect();return [b.textContent,r.top,r.bottom,r.left,r.right]}))
  assert.equal(slots.length,5);assert.match(slots[4][0],/Fetch cannon/)
  for(const [name,top,bottom,left,right] of slots)assert(top>=0&&bottom<=390&&left>=0&&right<=844,name)
  await snap('wheel')
  await p.tap('#slots button:nth-child(5)')
  assert.match((await state()).weapon,/^Cannon · 1[56]$/)
  await p.keyboard.press('Digit1');await run(1)
  assert.match((await state()).weapon,/^Pistol/)
  await p.keyboard.press('Digit5');await run(1)
  assert.match((await state()).weapon,/^Cannon/)

  // The rap sheet shows a criminal rating, and a new rank is announced once.
  await p.tap('#phone');await app('Stats')
  let sheet=await p.textContent('#apps')
  assert.match(sheet,/Criminal rating · Lost Puppy · \d+ points · Next rank at 250/);assert.match(sheet,/Cannon rounds landed3/)
  await p.tap('#hangup')
  await p.evaluate(()=>{bite.earn(40000);bite.run(170)})
  s=await state()
  assert.equal(s.stats.rank,1);assert.match(s.card,/^Ankle BiterCriminal rating up · \d+ points$/)
  await snap('rank')
  await run(400)
  assert.equal((await state()).card,'')
  await p.tap('#phone');await app('Stats')
  assert.match(await p.textContent('#apps'),/Criminal rating · Ankle Biter/)
  assert.deepEqual(errors,[])
  console.log('Drive-bys, the Fetch cannon, blast damage, the weapon wheel and the criminal rating passed')
 }finally{await browser.close()}
})()
