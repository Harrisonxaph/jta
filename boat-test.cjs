const {chromium}=require('playwright-core')
const {build}=require('esbuild')
const fs=require('node:fs')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true})
 const errors=[]
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 // Positioning skips long trips only. Boat movement itself is simulated in boat.mjs.
 const code=fs.readFileSync('game.js','utf8')+`
 import {circuit,docks} from './boat.js'
 window.pier=()=>{dog.position.set(-29,0,1.8);cam=orbit=Math.PI;C.position.set(0,0,0)}
 window.port=i=>{const [x,z]=docks[i].berth;boat.craft.position.set(x,-.42,z);cam=boat.craft.rotation.y;orbit=0;C.position.set(0,0,0)}
 window.checkpoints=()=>{
  for(const [x,z] of circuit){
   boat.craft.position.set(x,-.42,z)
   jobs.update(.02,boat.craft.position,false,time,boat.speed)
  }
 }
 window.testState=()=>[boat.active,boat.port.name,dog.parent===boat.craft,drive,air.active,boat.speed]
 window.previewBoat=()=>{cam=boat.craft.rotation.y+.91;orbit=.91;drag=true;C.position.set(0,0,0)}
 `
 const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
 const base=fs.readFileSync('index.html','utf8')
 const html=base.replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
 await p.route('https://bay.test/',route=>route.fulfill({contentType:'text/html',body:html}))
 await p.goto('https://bay.test/')
 const wait=async str=>p.waitForFunction(text=>document.querySelector('footer').textContent.includes(text),str,{timeout:10000})
 const snap=async name=>{if(process.env.BOAT_SHOTS)await p.screenshot({path:'/tmp/boat-'+name+'.jpg',quality:94})}
 await p.waitForSelector('#loading',{state:'detached'})
 await p.tap('#jobs')
 await p.locator('#list button').filter({hasText:'Tidal rush'}).tap()
 await p.evaluate(()=>pier())
 await wait('Board speedboat')
 await snap('pier')
 await p.tap('footer')
 await wait('Dock')
 assert.deepEqual(await p.evaluate(()=>testState()),[true,'Ferry Pier',true,false,false,0])
 assert.equal(await p.textContent('.drift'),'BRAKE')
 await snap('ready')
 await p.keyboard.down('w')
 await p.waitForFunction(()=>testState()[5]>14)
 await p.evaluate(()=>previewBoat())
 await snap('sailing')
 await p.keyboard.up('w')
 await p.keyboard.down('Space')
 await p.waitForFunction(()=>testState()[5]===0)
 await p.keyboard.up('Space')
 await p.evaluate(()=>checkpoints())
 await p.waitForFunction(()=>document.querySelector('#objective').textContent.includes('+$1300'))
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('bay-save')).cash),1300)
 for(const [i,name] of [[1,'Container Port'],[2,'Airport'],[3,'Eastport'],[0,'Ferry Pier']]){
  await p.evaluate(i=>port(i),i)
  await wait('Dock')
  await snap('port'+i)
  await p.tap('footer')
  await wait('Board speedboat')
  assert.deepEqual(await p.evaluate(()=>testState()),[false,name,false,false,false,0])
  await p.keyboard.press('e')
  await wait('Dock')
 }
 await p.tap('.reset')
 await p.waitForFunction(()=>!testState()[0])
 assert.deepEqual(await p.evaluate(()=>testState()),[false,'Ferry Pier',false,false,false,0])
 await p.reload()
 await p.waitForSelector('#loading',{state:'detached'})
 await p.tap('#jobs')
 const job=p.locator('#list button').filter({hasText:'Tidal rush'})
 assert.equal(await p.textContent('#wallet'),'$1300')
 await job.tap()
 await p.evaluate(()=>pier())
 await wait('Board speedboat')
 await p.tap('footer')
 await wait('Dock')
 await p.evaluate(()=>checkpoints())
 await p.waitForFunction(()=>document.querySelector('#objective').textContent.includes('+$1300'))
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('bay-save')))
 assert.equal(saved.cash,2600)
 assert.deepEqual(saved.done,[9])
 assert(saved.best["Tidal rush"]>0)
 assert.deepEqual(errors,[])
 console.log('Boat controls, four docks, reset, repeat race and saved rewards passed')
 }finally{await b.close()}
})()
