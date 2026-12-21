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
  window.bay={jobs,ruins,car,dog,step(){frame(prev+32)}}
  window.bay.step()
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  await p.evaluate(()=>document.querySelector('#opening')?.remove())
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  await p.tap('#phone');await app('Dogfather');await app('A match at dawn')
  assert(await p.evaluate(()=>document.querySelector("#familyPlay").getBoundingClientRect().top>=document.querySelector("#familyLine").getBoundingClientRect().bottom))
  await p.screenshot({path:'/tmp/film.png'})
  await p.tap('#familyPlay')
  assert.equal(await p.evaluate(()=>{
   const {jobs,ruins,car,dog}=bay
   dog.position.set(-6.5,0,6);jobs.update(.1,dog.position,false,1,0)
   car.position.set(-1.65,0,34)
   for(let i=0;i<30;i++)ruins.tick(.1,car.position,true,0)
   return ruins.rows[0][1].state
  }),4)
  await p.evaluate(()=>{
   const {jobs,ruins,car,dog}=bay
   jobs.update(.1,car.position,true,1,0)
   for(const [x,z] of [[-2,34],[-6.5,6]]){dog.position.set(x,0,z);jobs.update(.1,dog.position,false,1,0)}
   ruins.shoot(44.75,-78);ruins.shoot(44.75,-78)
   for(let i=0;i<190;i++)ruins.tick(.1,dog.position,false,0)
  })
  assert.match(await p.textContent('#familyVoice'),/CHAPTER CLEAR/)
  await p.reload()
  assert.deepEqual(await p.evaluate(()=>bay.ruins.rows[1].map(b=>b.state)),[3,3,3])
  await p.setViewportSize({width:390,height:844})
  await p.evaluate(()=>document.querySelector('#opening')?.remove())
  await p.tap('#phone');await app('Dogfather');await app('Nine lives')
  assert(await p.evaluate(()=>document.querySelector("#familyPlay").getBoundingClientRect().top>=document.querySelector("#familyLine").getBoundingClientRect().bottom))
  await p.screenshot({path:'/tmp/portrait.png'})
  await p.tap('#familyCut')
  await p.tap('#phone');await app('City');await app('Rebuild North Press')
  assert.deepEqual(await p.evaluate(()=>bay.ruins.rows[1].map(b=>b.state)),[0,0,0])
  assert(await p.evaluate(()=>{const {ruins}=bay;return !ruins.contact(0,34,15)&&ruins.contact(-3.1,34,15)&&ruins.rows[0][1].state===2}))
  assert.deepEqual(errors,[])
  console.log('Touch chapter, rescue, fire, collapse, reload, rebuild passed')
 }finally{await browser.close()}
})()
