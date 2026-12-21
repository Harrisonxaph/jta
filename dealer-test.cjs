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
   window.testBay={jobs,vehicles,air,boat,dog,car,keys,
    burn(){drive=true;car.add(dog);vehicles.seat();keys.Space=keys.KeyW=1;view=2;this.show();return v},
    leave(){drive=false;S.add(dog);clearInput();dog.position.set(32,0,-286);air.board();orbit=-1.52},
    show(n=30){for(let i=0;i<n;i++){drawIt=i===n-1;frame(prev+40)}}}
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/dealer-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  await p.waitForSelector('#loading',{state:'detached'})
  const browse=async()=>{await p.tap('#phone');await app('Garage');await app('Motor Mile Motors')}
  // The live auction row names its lot too, and one minute in sixteen that lot is Bigfoot: pick the catalogue row.
  await browse();await p.locator('#apps button').filter({hasText:'Bigfoot',hasNotText:'Live auction'}).first().tap();await app('Buy Bigfoot')
  assert.match(await p.textContent('#phoneMsg'),/Need/)
  await snap('bigfoot')
  await p.evaluate(()=>{testBay.jobs.earn(10000);Date.now=()=>50000})
  await p.tap('#back');await app('Live auction')
  await app('Win auction')
  assert.equal(await p.evaluate(()=>testBay.jobs.cash),9575)
  await app('Motor Mile Motors');await app('Bigfoot');await app('Buy Bigfoot')
  await app('Suspension')
  assert.equal(await p.evaluate(()=>testBay.jobs.cash),6575)
  await p.tap('#hangup')
  await p.evaluate(()=>testBay.show())
  await snap('truck')
  assert.equal(await p.evaluate(()=>testBay.burn()),0)
  await snap('dash')
  assert(await p.isVisible('#cluster'))
  await p.evaluate(()=>{testBay.leave();testBay.show(200)})
  assert(!await p.isVisible('#cluster'))
  await snap('plane')
  assert(await p.evaluate(()=>testBay.air.active&&testBay.air.craft.position.y>70))
  await p.evaluate(()=>{testBay.air.land();testBay.show(430)})
  assert(await p.evaluate(()=>!testBay.air.active))
  await p.tap('#phone');await app('Garage');await app('Switch to jet ski');await p.tap('#hangup')
  assert(await p.evaluate(()=>{
   const {boat,dog}=testBay
   dog.position.set(-29,0,1.8)
   if(!boat.ready()||!boat.jet)return false
   boat.board();testBay.show();return boat.active
  }))
  await snap('ski')
  assert(await p.evaluate(()=>testBay.boat.dock()))
  await p.reload();await p.waitForSelector('#loading',{state:'detached'})
  assert.deepEqual(await p.evaluate(()=>[testBay.jobs.cash,testBay.vehicles.model.name,testBay.vehicles.mods.suspension]),[6575,'Bigfoot','Track'])
  await p.evaluate(()=>Date.now=()=>60001)
  await p.setViewportSize({width:390,height:844})
  await browse();await app('Live auction');await snap('quad')
  await p.evaluate(()=>Date.now=()=>120001)
  await p.waitForFunction(()=>document.querySelector('#apps button').disabled)
  assert.equal(await p.evaluate(()=>testBay.jobs.cash),6575)
  assert.deepEqual(errors,[])
  console.log('Phone showroom, funds, auction price and expiry, vehicle and suspension reload passed')
 }finally{await browser.close()}
})()
