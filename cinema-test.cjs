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
   frame(prev+16)
   const render=R.render.bind(R)
   let draw=false
   R.render=(...args)=>{if(draw)render(...args)}
   window.testDrive=()=>{
    drive=true;car.add(dog);dog.rotation.y=0;vehicles.seat()
    car.position.set(97.8,0,42);car.rotation.y=cam=orbit=0
    tricks.clear();lighting.weather='Rain';v=22;keys.KeyW=1
    C.position.set(0,0,0)
    for(let i=0;i<20;i++)frame(prev+20)
    draw=true;frame(prev+20);draw=false
    return [phone.stuntCam,S.getObjectByName('Tyre spray').visible,S.getObjectByName('Wet tail lights').visible]
   }
   window.jump=()=>{
    for(let i=0;i<50&&!tricks.flying;i++)frame(prev+20)
    for(let i=0;i<15;i++)frame(prev+20)
    const start=time
    draw=true;frame(prev+20);draw=false
    return [tricks.flying,time-start,v,car.position.toArray()]
   }
   window.landCar=()=>{
    for(let i=0;i<140;i++)frame(prev+20)
    const start=time
    draw=true;frame(prev+20)
    return [tricks.flying,time-start]
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/graphic-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  await p.waitForSelector('#loading',{state:'detached'})
  await p.evaluate(()=>document.getElementById('opening').remove())
  await p.tap('#phone');await app('Settings');await app('Jump camera');await p.tap('#hangup')
  const road=await p.evaluate(()=>testDrive())
  await snap('wet')
  const jump=await p.evaluate(()=>window.jump())
  await snap('jump')
  const landing=await p.evaluate(()=>landCar())
  console.log(road,jump,landing,errors)
  assert.deepEqual(road,[true,true,true])
  assert(jump[0]&&jump[1]<.014)
  assert(!landing[0]&&landing[1]>.019)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
