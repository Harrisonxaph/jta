const {chromium}=require('playwright-core')
const {build}=require('esbuild')
const fs=require('node:fs')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,250))}})
  const code=fs.readFileSync('game.js','utf8')+`
   window.pier=()=>{dog.position.set(-4.2,0,6);orbit=cam=Math.PI/2;C.position.set(0,0,0)}
   window.nearRole=id=>{
    const target=updatePeople.crowd.find(w=>w.weapon===id&&!w.down&&!w.defeated)
    target.speed=0;dog.position.copy(target.root.position);dog.position.z+=1.1
    cam=orbit=0;C.position.set(0,0,0)
    window.target=target
   }
   window.collect=()=>dog.position.copy(target.root.position)
   window.evade=()=>patrol.stop()
   window.debugRole=()=>[dog.position.toArray(),target.root.position.toArray(),target.down,updatePeople.crowd.filter(w=>w.down).map(w=>w.weapon),arms.slot,patrol.wanted]
   window.state=()=>[arms.slot,arms.collected,jobs.returning]
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/biscuit-'+name+'.jpg',quality:91})
  const wait=async (sel,label)=>p.waitForFunction(([s,t])=>document.querySelector(s).textContent.includes(t),[sel,label])
  await p.waitForSelector('#loading',{state:'detached'})
  await snap('start')
  await p.tap('#jobs')
  await p.tap('#meetBoss')
  await wait('#objective','Waypoint')
  await p.evaluate(()=>pier())
  await wait('footer','Talk to Don')
  await snap('world')
  await p.tap('footer')
  await p.waitForSelector('#boss[open]')
  await snap('boss')
  await p.setViewportSize({width:390,height:844})
  await snap('portrait')
  await p.locator('#offers button').filter({hasText:'Finders keepers'}).tap()
  await wait('#objective','Collect a crew drop')
  await p.setViewportSize({width:844,height:390})
  for(const id of [1,2,3]){
   await p.evaluate(n=>nearRole(n),id)
   await p.waitForFunction(()=>document.querySelector('#aim').classList.contains('close'))
   await p.tap('.punch')
   await p.waitForFunction(()=>target.down>0,null,{timeout:6500}).catch(async e=>{console.log(id,await p.evaluate(()=>debugRole()));await snap('miss');throw e})
   console.log('hit',id,await p.evaluate(()=>debugRole()))
   await p.evaluate(()=>collect())
   await p.waitForFunction(i=>state()[0]===i,id)
   await p.evaluate(()=>evade())
  }
  assert.deepEqual(await p.evaluate(()=>state()),[3,3,true])
  await p.tap('#weapon');await snap('arms')
  await p.tap('#slots button:nth-child(2)')
  await wait('#weapon','SMG')
  await p.tap('.shoot')
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('bay-arms')).ammo[1]<36)
  await p.keyboard.press('3')
  await wait('#weapon','Scatter')
  await p.evaluate(()=>{evade();pier()})
  await wait('footer','Collect pay')
  await p.tap('footer')
  await wait('#objective','+$950')
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('bay-save')).done),[14])
  await p.reload()
  await wait('#weapon','Scatter')
  await p.keyboard.press('q')
  await p.waitForSelector('#armory[open]')
  assert.equal(await p.locator('#slots button:enabled').count(),4)
  assert.deepEqual(errors,[])
  console.log('Boss navigation and portrait, three drops, weapon swaps, firing, payout and reload passed')
 }finally{await browser.close()}
})()
