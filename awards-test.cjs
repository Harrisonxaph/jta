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
   window.shelfTest={
    run,
    state:()=>({cash:jobs.cash,badge:$('phone').classList.contains('ready'),banner:stage.text,card:$('card').classList.contains('on'),toast:$('objective').textContent,
     won:stats.count('trophies'),points:stats.rating(jobs.rep).points,msg:$('phoneMsg').textContent}),
    add(key,n){stats.add(key,n);run(140)},
    peak(key,n){stats.peak(key,n);run(140)},
    row:()=>completion().rows.find(r=>r.label==='Trophies')
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/awards-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  const state=()=>p.evaluate(()=>shelfTest.state())
  const run=n=>p.evaluate(n=>shelfTest.run(n),n)
  const ready=async()=>{await p.waitForSelector('#loading',{state:'detached'});await p.evaluate(()=>document.getElementById('opening')?.remove());await run(4)}
  await ready()

  // A new game has an empty cabinet: no badge, nothing to collect, all thirty listed with their progress.
  await run(140)
  let s=await state()
  assert(!s.badge);assert.equal(s.won,0);assert.equal(s.cash,0)
  await p.tap('#phone')
  assert.doesNotMatch(await p.textContent('#apps'),/Trophies/)
  await app('Stats')
  let page=await p.textContent('#apps')
  assert.match(page,/Trophies0 \/ 30/);assert.match(page,/Trophies · 0 of 30 collected(?! ·)/);assert.match(page,/Trophy cabinet/)
  assert.match(page,/Walkies · Cover 5 km on foot0 \/ 5 km/);assert.match(page,/Deep Pockets · Earn \$100,000\$0 \/ \$100,000/);assert.match(page,/Leader of the Pack · Reach the Pack Leader ratingRank 0 of 5/)
  assert.doesNotMatch(page,/Collect all/)
  await p.tap('#hangup')

  // Meeting a goal pays nothing by itself. The phone shows a badge, and nothing interrupts the street.
  await p.evaluate(()=>shelfTest.add('walked',5200))
  s=await state()
  assert(s.badge,'badge on the phone');assert.equal(s.cash,0);assert.equal(s.won,0);assert.equal(s.banner,'');assert(!s.card)
  await snap('badge')
  // The phone's first screen points at it, and one tap collects.
  await p.tap('#phone')
  page=await p.textContent('#apps')
  assert.match(page,/Trophies1 trophy to collect\+\$150/)
  await app('Trophies')
  page=await p.textContent('#apps')
  assert.match(page,/Trophies · 0 of 30 collected · 1 ready/);assert.match(page,/WalkiesCover 5 km on foot\+\$150/);assert.doesNotMatch(page,/Collect all/)
  assert.doesNotMatch(page,/Walkies · Cover 5 km on foot/,'a ready trophy is not in the open list')
  await snap('ready')
  const before=s.points
  await app('Walkies')
  s=await state()
  assert.equal(s.cash,150);assert.equal(s.won,1);assert.equal(s.msg,'Walkies · +$150');assert(!s.badge);assert(s.points>=before+50)
  page=await p.textContent('#apps')
  assert.match(page,/Trophies · 1 of 30 collected(?! ·)/);assert.match(page,/Walkies · Cover 5 km on foot✓/);assert.match(page,/Trophies1 \/ 30/)
  assert.deepEqual(await p.evaluate(()=>{const r=shelfTest.row();return [r.done,r.total]}),[1,30])
  await p.tap('#hangup')

  // Several at once can be taken together.
  await p.evaluate(()=>{shelfTest.add('escapes',10);shelfTest.add('knocked',100);shelfTest.peak('stars',4)})
  s=await state()
  assert(s.badge);assert.equal(s.cash,150)
  await p.tap('#phone')
  assert.match(await p.textContent('#apps'),/Trophies3 trophies to collect\+\$1200/)
  await app('Trophies')
  page=await p.textContent('#apps')
  assert.match(page,/1 of 30 collected · 3 ready/);assert.match(page,/Collect all3 trophies\+\$1200/)
  for(const name of ['Bad Dog','Off the Leash','Bowling Night'])assert.match(page,new RegExp(name))
  await snap('three')
  await app('Collect all')
  s=await state()
  assert.equal(s.cash,1350);assert.equal(s.won,4);assert.equal(s.msg,'3 trophies · +$1200')
  // Trophy money is money: passing $1,000 earned makes First Bone ready straight away.
  assert(s.badge)
  page=await p.textContent('#apps')
  assert.match(page,/Trophies · 4 of 30 collected · 1 ready/);assert.doesNotMatch(page,/Collect all/);assert.match(page,/First BoneEarn \$1,000\+\$100/)
  await app('First Bone')
  s=await state()
  assert.equal(s.cash,1450);assert.equal(s.won,5);assert(!s.badge)
  page=await p.textContent('#apps')
  assert.match(page,/Trophies · 5 of 30 collected(?! ·)/)
  // Collected trophies sit at the bottom of the cabinet.
  assert(page.indexOf('Walkies · Cover 5 km on foot✓')>page.indexOf('Road Hound · Drive 50 km'))
  await p.tap('#hangup')

  // Nothing is paid twice, and the shelf survives a reload.
  await run(140)
  s=await state()
  assert(!s.badge);assert.equal(s.cash,1450)
  await p.reload();await ready();await run(140)
  s=await state()
  assert.equal(s.won,5);assert(!s.badge);assert.equal(s.cash,1450)
  await p.tap('#phone')
  assert.doesNotMatch(await p.textContent('#apps'),/Trophies/)
  await app('Stats')
  page=await p.textContent('#apps')
  assert.match(page,/Trophies · 5 of 30 collected(?! ·)/);assert.match(page,/Bad Dog · Reach four wanted stars✓/);assert.match(page,/First Bone · Earn \$1,000✓/)
  assert.deepEqual(errors,[])
  console.log('Trophy cabinet badge, phone list, single and bulk collection and saved shelf passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
