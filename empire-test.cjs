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
  const code=fs.readFileSync('game.js','utf8').replaceAll('requestAnimationFrame(frame)','void 0').replace('R.render(S,C)','if(drawIt)R.render(S,C)')+`
   let drawIt=true
   frame(performance.now())
   window.testBay={jobs,pack,sceneEvents,rooms,phone,patrol,
    advance(){const j=jobs.current,[x,z,type]=j.job.stages[j.step]
     const inCar=!['foot','walkout'].includes(type)
     drive=inCar
     if(inCar){car.add(dog);vehicles.seat();car.position.set(x,0,z);car.rotation.y=Math.PI/2}
     else{S.add(dog);dog.position.set(x,0,z)}
     if(['quiet','walkout'].includes(type))patrol.stop()
     jobs.update(.02,inCar?car.position:dog.position,inCar,time,0)
     return jobs.current?.step??-1
    },
    pilot(){
     drawIt=false;v=0;turn=slide=0
     for(let i=0;i<1200&&jobs.current?.step===3;i++)frame(prev+20)
     return [jobs.current?.step,car.position.x,car.position.z]
    },
    show(){drawIt=true;for(let i=0;i<33;i++){drawIt=i===32;frame(prev+40)}}
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/empire-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  await p.waitForSelector('#loading',{state:'detached'})
  await p.evaluate(()=>testBay.jobs.earn(10000))
  await p.tap('#phone');await app('Empire')
  await app('The velvet key')
  assert.match(await p.textContent('#phoneMsg'),/Bruno/)
  await app('Bruno');await app('Pip');await app('Luna')
  await snap('crew')
  await app('Motor Mile Motors')
  await p.tap('#back');await app('Property')
  await app('Buy Dock 9');await app('Arcade cabinet')
  await p.tap('#back');await app('Empire')
  await app('The velvet key')
  await p.waitForTimeout(1700);await snap('intro')
  await p.tap('#roll')
  for(let i=1;i<=3;i++)assert.equal(await p.evaluate(()=>testBay.advance()),i)
  const leg=await p.evaluate(()=>testBay.pilot())
  console.log('Getaway',leg)
  assert.equal(leg[0],4)
  assert.equal(await p.evaluate(()=>testBay.advance()),5)
  assert.equal(await p.evaluate(()=>testBay.advance()),-1)
  await p.waitForSelector('#reel[open]')
  assert.equal(await p.textContent('#reelTitle'),'Partners')
  await p.tap('#roll')
  await p.reload()
  await p.waitForSelector('#loading',{state:'detached'})
  assert.deepEqual(await p.evaluate(()=>[testBay.jobs.cash,testBay.pack.book.ending,testBay.pack.book.has('luna'),testBay.sceneEvents.partners]),[7675,'Partners',true,true])
  await p.evaluate(()=>testBay.phone.tick(120))
  assert.equal(await p.evaluate(()=>testBay.jobs.cash),8065)
  await p.evaluate(()=>testBay.show())
  await snap('team')
  await p.setViewportSize({width:390,height:844})
  await p.tap('#phone');await app('Empire');await app('Crown jewels');await p.tap('#roll')
  for(let i=1;i<=7;i++)assert.equal(await p.evaluate(()=>testBay.advance()),i===7?-1:i)
  assert.equal(await p.textContent('#reelTitle'),'Kingpin')
  await p.waitForTimeout(1700);await snap('outro')
  assert.deepEqual(errors,[])
  console.log('Crew, vehicle assist, both endings, purchases, business income and reload passed')
 }finally{await browser.close()}
})()
