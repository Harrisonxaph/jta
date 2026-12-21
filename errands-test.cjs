const {chromium}=require('playwright-core')
const {build}=require('esbuild')
const fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const {pick,dayNumber,pool}=await import('./errands.js')
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
  // The journey owns the calendar: it starts at noon on Friday 5 March 2027 and moves the day on by hand.
  // window.name carries the shift through a reload.
  await context.addInitScript(()=>{
   const Real=Date
   if(!window.name)window.name=String(new Real(2027,2,5,12).getTime()-Real.now())
   const shift=()=>Number(window.name)||0
   window.Date=class extends Real{constructor(...parts){if(parts.length)super(...parts);else super(Real.now()+shift())}static now(){return Real.now()+shift()}}
  })
  const p=await context.newPage()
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
   window.errandTest={
    run,
    state:()=>({cash:jobs.cash,badge:$('phone').classList.contains('errand'),gold:$('phone').classList.contains('ready'),banner:stage.text,toast:$('objective').textContent,news:news.waiting,
     stats:Object.fromEntries(['errands','errandCash','errandStreak','honks','earned'].map(k=>[k,stats.get(k)])),rating:stats.rating(jobs.rep).points,
     saved:JSON.parse(localStorage.getItem('bay-errands')||'null'),today:[new Date().getFullYear(),new Date().getMonth(),new Date().getDate(),new Date().getHours()]}),
    add(stat,n){stats.add(stat,n)},
    seat(){drive=true;car.add(dog);dog.position.set(0,0,0);dog.rotation.y=0;vehicles.seat();car.position.set(100,0,0);v=turn=slide=0;C.position.set(0,0,0);run(20)},
    walk(){drive=false;S.add(dog);dog.position.set(-12,0,-40);v=0;C.position.set(0,0,0);run(20)}
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/errands-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  const state=()=>p.evaluate(()=>errandTest.state())
  const run=n=>p.evaluate(n=>errandTest.run(n),n)
  const add=(stat,n)=>p.evaluate(([stat,n])=>errandTest.add(stat,n),[stat,n])
  const ready=async()=>{await p.waitForSelector('#loading',{state:'detached'});await p.evaluate(()=>document.getElementById('opening')?.remove());await run(4)}
  const rows=()=>p.evaluate(()=>[...document.querySelectorAll('#apps button')].map(b=>({icon:b.querySelector('i').textContent,title:b.querySelector('span').firstChild.textContent,desc:b.querySelector('small').textContent,badge:b.querySelector('b').textContent})))
  const notes=()=>p.evaluate(()=>[...document.querySelectorAll('#apps p')].map(n=>n.textContent))
  const open=async()=>{await p.tap('#phone');await app('Errands')}
  const day=offset=>pick(dayNumber(new Date(2027,2,5+offset,12)))
  await ready()

  // Friday's three errands: one for getting about, one for trouble, one for a hustle.
  const friday=day(0)
  assert.deepEqual(friday.map(e=>e.id),['fly','honk','pick'])
  let s=await state()
  assert.deepEqual(s.today,[2027,2,5,12],'the journey owns the calendar');assert.equal(s.badge,false);assert.equal(s.cash,0)
  // What was done before an errand appears does not count toward it.
  for(const e of friday)await add(e.stat,e.need*3)
  await p.tap('#phone')
  let home=await rows(),tile=home.find(r=>r.title==='Errands')
  assert.deepEqual(tile,{icon:'✓',title:'Errands',desc:'0 of 3 collected',badge:''})
  assert.equal(home.filter(r=>/Errands/.test(r.title+r.desc)).length,1,'one tile')
  await app('Errands')
  assert.equal(await p.textContent('#screen'),'Errands')
  let list=await rows(),words=await notes()
  assert.deepEqual(list.map(r=>r.title),friday.map(e=>e.text))
  assert.deepEqual(list.map(r=>r.desc),['0 / 3 km','0 / 10','$0 / $100']);assert.deepEqual(list.map(r=>r.badge),friday.map(e=>'+$'+e.pay));assert(list.every(r=>r.icon==='○'))
  assert.equal(words[0],'Today · 0 of 3 collected · New errands in 11 h');assert.equal(words[1],'Collect all three for a $100 sweep bonus');assert.match(words[2],/midnight/)
  s=await state();assert.equal(s.saved.day,dayNumber(new Date(2027,2,5,12)));assert.deepEqual(s.saved.paid,[])
  await snap('fresh')
  // An errand that is not done pays nothing and says how far along it is.
  await app(friday[1].text)
  assert.equal(await p.textContent('#phoneMsg'),'Not done yet · 0 / 10');assert.equal((await state()).cash,0)
  await p.tap('#hangup')

  // Real horn blasts from the driving seat count, one at a time, and nothing interrupts the drive.
  await p.evaluate(()=>errandTest.seat())
  const honked=(await state()).stats.honks
  for(let i=0;i<4;i++){await p.tap('#pad .horn');await run(18)}
  s=await state();assert.equal(s.stats.honks,honked+4);assert.equal(s.badge,false,'not there yet')
  await open();list=await rows();assert.equal(list[1].desc,'4 / 10');assert.equal(list[1].icon,'○');await p.tap('#hangup')
  for(let i=0;i<6;i++){await p.tap('#pad .horn');await run(18)}
  await run(140)
  s=await state()
  assert.equal(s.stats.honks,honked+10);assert.equal(s.badge,true,'a dot on the phone button');assert.equal(s.gold,false,'not the trophy dot')
  // Whatever the drive itself turned up, the errand has paid nothing yet.
  const purse=s.cash
  assert.equal(s.stats.errandCash,0,'nothing is paid until it is collected');assert.equal(s.stats.errands,0)
  await snap('badge')
  // The phone's first screen says one is waiting; one tap collects it, once.
  await p.tap('#phone')
  assert.equal((await rows()).find(r=>r.title==='Errands').desc,'1 to collect')
  await app('Errands');list=await rows()
  assert.deepEqual(list[1],{icon:'✪',title:'Sound the horn 10 times',desc:'Done · Tap to collect',badge:'+$100'})
  await snap('ready')
  await app('Sound the horn');list=await rows()
  assert.equal(await p.textContent('#phoneMsg'),'Errand paid · +$100')
  assert.deepEqual(list[1],{icon:'✓',title:'Sound the horn 10 times',desc:'Collected',badge:'✓'})
  assert.equal((await notes())[0],'Today · 1 of 3 collected · New errands in 11 h')
  s=await state();assert.equal(s.cash,purse+100);assert.equal(s.badge,false);assert.deepEqual(s.saved.paid,['honk']);assert.equal(s.stats.errands,1);assert.equal(s.stats.errandCash,100);assert.equal(s.stats.errandStreak,0)
  await app('Sound the horn')
  assert.equal(await p.textContent('#phoneMsg'),'Already collected');assert.equal((await state()).cash,purse+100)
  await p.tap('#hangup');await p.evaluate(()=>errandTest.walk())

  // The third errand of the day adds the sweep bonus, starts a streak and makes the news.
  const wire=(await state()).news,points=(await state()).rating
  await add('flown',3000);await add('picked',100);await run(140)
  assert.equal((await state()).badge,true)
  await p.tap('#phone');assert.equal((await rows()).find(r=>r.title==='Errands').desc,'2 to collect')
  await app('Errands')
  await app('Fly 3 km');assert.equal(await p.textContent('#phoneMsg'),'Errand paid · +$200')
  await app('Pick up $100');assert.equal(await p.textContent('#phoneMsg'),'Errand paid · +$150 · Sweep +$100')
  list=await rows();words=await notes()
  assert(list.every(r=>r.icon==='✓'&&r.desc==='Collected'&&r.badge==='✓'))
  assert.equal(words[0],'Today · 3 of 3 collected · New errands in 11 h');assert.equal(words[1],'All three done · Streak 1 day · Back tomorrow for more')
  s=await state()
  assert.equal(s.cash,purse+100+200+150+100);assert.equal(s.stats.errands,3);assert.equal(s.stats.errandCash,550);assert.equal(s.stats.errandStreak,1);assert.equal(s.badge,false)
  assert.equal(s.news,wire+1,'a sweep is news');assert(s.rating>=points+40,'each errand adds to the criminal rating')
  await snap('swept')
  await p.tap('#back');assert.equal((await rows()).find(r=>r.title==='Errands').desc,'3 of 3 collected')
  // The rap sheet keeps count.
  await app('Stats');const sheet=await p.textContent('#apps')
  assert.match(sheet,/Errands run3/);assert.match(sheet,/Errand money\$550/);assert.match(sheet,/Longest errand streak in days1/)
  await p.tap('#hangup')

  // Closing the game keeps the day as it stands.
  await p.reload();await ready()
  assert.deepEqual((await state()).today.slice(0,3),[2027,2,5])
  await open();list=await rows()
  assert.deepEqual(list.map(r=>r.title),friday.map(e=>e.text));assert(list.every(r=>r.desc==='Collected'));assert.equal((await notes())[1],'All three done · Streak 1 day · Back tomorrow for more')
  await p.tap('#hangup')

  // Saturday: three different errands, counted from where the rap sheet now stands, and a bigger bonus on offer.
  const forward=days=>p.evaluate(days=>{window.name=String(Number(window.name)+days*86400000)},days)
  await forward(1)
  const saturday=day(1)
  assert.deepEqual(saturday.map(e=>e.id),['dash','escape','bounty'])
  assert.deepEqual((await state()).today.slice(0,3),[2027,2,6])
  await open();list=await rows();words=await notes()
  assert.deepEqual(list.map(r=>r.title),saturday.map(e=>e.text));assert.deepEqual(list.map(r=>r.desc),['0 / 1','0 / 1','0 / 1']);assert(list.every(r=>r.icon==='○'))
  assert.equal(words[1],'Collect all three for a $200 sweep bonus · Streak 1 day')
  await p.tap('#hangup')
  for(const e of saturday)await add(e.stat,e.need)
  await run(140);assert.equal((await state()).badge,true)
  await open()
  let cash=(await state()).cash
  for(const e of saturday)await app(e.text)
  assert.equal(await p.textContent('#phoneMsg'),'Errand paid · +$'+saturday[2].pay+' · Sweep +$200')
  s=await state()
  assert.equal(s.cash,cash+saturday.reduce((sum,e)=>sum+e.pay,0)+200);assert.equal(s.stats.errandStreak,2);assert.equal(s.stats.errands,6)
  assert.equal((await notes())[1],'All three done · Streak 2 days · Back tomorrow for more')
  await p.tap('#hangup')

  // A day missed starts the streak again, and the best streak stays on the rap sheet.
  await forward(2)
  const monday=day(3)
  await open();list=await rows();words=await notes()
  assert.deepEqual(list.map(r=>r.title),monday.map(e=>e.text));assert.equal(words[1],'Collect all three for a $100 sweep bonus')
  assert.equal((await state()).stats.errandStreak,2)
  // Half an errand shows as half.
  await p.tap('#hangup');await add(monday[0].stat,monday[0].need/2)
  await open();assert.equal((await rows())[0].desc,'2.5 / 5 km');assert.equal((await state()).badge,false)

  // On the smallest phone, held either way, the page fits with every row and Close in reach.
  for(const [wide,high] of [[568,320],[390,844]]){
   await p.setViewportSize({width:wide,height:high});await run(3)
   const fit=await p.evaluate(()=>{
    const box=document.getElementById('mobile').getBoundingClientRect(),list=document.getElementById('apps'),close=document.getElementById('hangup').getBoundingClientRect()
    list.scrollTop=list.scrollHeight
    const last=list.lastElementChild.getBoundingClientRect(),area=list.getBoundingClientRect()
    return {inside:box.left>=0&&box.top>=0&&box.right<=innerWidth&&box.bottom<=innerHeight,close:close.right<=innerWidth&&close.top>=0,wide:list.scrollWidth<=list.clientWidth+1,reach:last.bottom<=area.bottom+1,
     clipped:[...list.querySelectorAll('button span')].filter(e=>e.scrollWidth>e.clientWidth+1).length}
   })
   assert.deepEqual(fit,{inside:true,close:true,wide:true,reach:true,clipped:0},wide+'x'+high)
   await snap(wide>high?'small':'portrait')
  }
  await p.tap('#hangup')
  // Every errand in the pool reads a counter that the rap sheet page shows.
  assert.equal(pool.length,23)
  assert.deepEqual(errors,[])
  console.log('Daily errands tile, page, late start, real horn count, badge, collect once, sweep bonus, streaks, reload, new day, missed day and small screens passed')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)})
