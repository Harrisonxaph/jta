const {chromium}=require('playwright-core')
const {build}=require('esbuild')
const fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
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
   window.secrets={
    run,balls,
    state:()=>({cash:jobs.cash,found:stats.count('balls'),nose:[nose.hidden,nose.textContent,nose.dataset.level||''],
     banner:stage.text,card:$('card').classList.contains('on')?$('card').textContent:'',armor:rescue.armor,
     shown:lost.items.filter(i=>i.g.visible).length,log:[...news.log],radio:[music.mode,$('audio').textContent],
     percent:completion().percent,row:(r=>[r.done,r.total])(completion().rows.find(r=>r.label==='Lost balls'))}),
    walk(x,z){drive=false;S.add(dog);dog.position.set(x,0,z);v=0;run(3)},
    drive(x,z){
     drive=true;car.add(dog);dog.rotation.y=0;vehicles.seat()
     car.position.set(x,0,z);car.rotation.y=0;cam=0;orbit=0;v=turn=slide=0
     tricks.clear();C.position.set(0,0,0);run(3)
    },
    standable:()=>balls.filter(([x,z])=>footBlocked(x,z,.45)||afloat(x,z)).length,
    report(kind,details){news.report(kind,details)},
    save(){stats.save()}
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await context.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  const snap=async name=>p.screenshot({path:'/tmp/secrets-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  const state=()=>p.evaluate(()=>secrets.state())
  const run=n=>p.evaluate(n=>secrets.run(n),n)
  const walk=(x,z)=>p.evaluate(([x,z])=>secrets.walk(x,z),[x,z])
  async function open(){
   await p.goto('https://bay.test/')
   await p.waitForSelector('#loading',{state:'detached'})
   await p.evaluate(()=>document.getElementById('opening').remove())
   await run(4)
  }
  await open()
  const balls=await p.evaluate(()=>secrets.balls)
  assert.equal(balls.length,30);assert.equal(await p.evaluate(()=>secrets.standable()),0)
  let s=await state()
  assert.deepEqual(s.nose,[true,'','']);assert.equal(s.found,0);assert.deepEqual(s.row,[0,30])

  // The nose warms up on the way to a ball and never shows it on the radar.
  const [bx,bz]=balls[1]
  await walk(bx,bz+30)
  assert.deepEqual((await state()).nose,[false,'Faint scent','1'])
  await walk(bx,bz+18)
  assert.deepEqual((await state()).nose,[false,'Warm scent','2'])
  await walk(bx,bz+6)
  s=await state()
  assert.deepEqual(s.nose,[false,'Hot scent','3']);assert.equal(s.shown,1)
  await snap('hot')
  const before=s.cash
  await walk(bx,bz+.6)
  s=await state()
  assert.equal(s.found,1);assert.equal(s.cash,before+100);assert.equal(s.card,'Lost ball1 of 30 · +$100')
  assert.equal(s.shown,0);assert.deepEqual(s.nose,[true,'','0'])
  await snap('found')
  // Standing on the same spot never pays twice.
  await walk(bx,bz+5);await walk(bx,bz)
  assert.equal((await state()).cash,before+100)

  // A car picks one up from a little further away. The fifth pays a bonus.
  await p.evaluate(([x,z])=>secrets.drive(x+2.2,z),balls[27])
  assert.equal((await state()).found,2)
  for(const i of [0,2])await walk(...balls[i])
  await run(140)
  await walk(...balls[3])
  s=await state()
  assert.equal(s.found,5);assert.equal(s.banner,'GOOD FETCH');assert.equal(s.cash,before+500+500)
  assert.deepEqual(s.row,[5,30]);assert(s.percent>=1)
  await snap('fetch')

  // Bay News reports the milestone a few seconds later and keeps a log.
  await run(330)
  s=await state()
  assert.match(s.card,/^Bay News/);assert.equal(s.log.length,1);assert.match(s.log[0],/5/)
  await snap('news')
  await p.evaluate(()=>secrets.report('escape',{stars:3,place:'Rose Lane'}))
  await run(260)
  assert.equal((await state()).log.length,1)
  await run(1100)
  s=await state()
  assert.equal(s.log.length,2);assert.match(s.log[0],/Rose Lane|distracted/)

  // The tenth ball refills weapons, health and armour.
  for(const i of [4,5,6,7,8])await walk(...balls[i])
  s=await state()
  assert.equal(s.found,10);assert.equal(s.armor,100);assert.equal(s.cash,before+1000+500+1000)

  // The phone names the district of the nearest ball and lists every station.
  await p.tap('#phone');await app('Hustles')
  assert.match(await p.textContent('#apps'),/Lost balls · 10 of 30 found/)
  await app('Ask your nose')
  assert.match(await p.textContent('#phoneMsg'),/^(Your nose points to .+|Very close\. Follow the scent)$/)
  await snap('phone-nose')
  await p.tap('#back');await app('City')
  assert.match(await p.textContent('#apps'),/Bay News · /)
  await p.tap('#back');await app('Stats')
  assert.match(await p.textContent('#apps'),/Lost balls10 \/ 30/)
  await p.tap('#back')
  assert.match(await p.textContent('#apps'),/RadioMuted/)
  await app('Radio')
  const stations=await p.locator('#apps button').allTextContents()
  assert.equal(stations.length,7);assert.match(stations[0],/^×MutedSound offOn air$/)
  await app('Low Tide')
  s=await state()
  assert.deepEqual(s.radio,[5,'Low Tide'])
  assert.match((await p.locator('#apps button').allTextContents())[5],/Low Tide.*On air$/)
  await snap('phone-radio')
  await p.tap('#back')
  assert.match(await p.textContent('#apps'),/RadioLow Tide/)
  await p.tap('#hangup')
  await run(200)
  // N steps along the dial and wraps round to Muted. The station name pops up.
  await p.keyboard.press('KeyN');await run(2)
  s=await state()
  assert.deepEqual(s.radio,[6,'Kennel Klassics']);assert.match(s.card,/^♫ Kennel KlassicsMusic-box waltz/)
  await run(40)
  await p.keyboard.press('KeyN');await run(2)
  assert.deepEqual((await state()).radio,[0,'Muted'])
  // The menu button still cycles the same dial.
  await p.tap('#jobs');await p.tap('#audio')
  assert.equal(await p.textContent('#audio'),'Sound')
  await p.tap('#close')

  // Found balls survive a reload. The last one pays the jackpot.
  await p.evaluate(()=>secrets.save())
  await open()
  s=await state()
  assert.equal(s.found,10)
  const purse=s.cash
  for(let i=9;i<30;i++)if(![27].includes(i)){await walk(...balls[i]);if(i%4===0)await run(120)}
  s=await state()
  assert.equal(s.found,30);assert.equal(s.banner,'BEST IN SHOW')
  assert.equal(s.cash,purse+20*100+1500+2000+2500+10000)
  assert(s.nose[0]&&!s.nose[1])
  await snap('best')
  await p.tap('#phone');await app('Hustles')
  const menu=await p.textContent('#apps')
  assert.match(menu,/Lost balls · 30 of 30 found/);assert.doesNotMatch(menu,/Ask your nose/)
  assert.deepEqual(errors,[])
  console.log('Lost balls, the scent meter, Bay News, the radio dial and saved finds passed')
 }finally{await browser.close()}
})()
