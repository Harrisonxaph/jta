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
   window.roam={
    drive(x,z,h,n){
     drive=true;car.add(dog);dog.rotation.y=0;vehicles.seat()
     car.position.set(x,0,z);car.rotation.y=h;cam=h;orbit=0
     tricks.clear();C.position.set(0,0,0)
     v=14;turn=slide=0;keys.KeyW=1
     draw=false
     for(let i=0;i<n;i++)frame(prev+32)
     draw=true;frame(prev+32);keys.KeyW=0
     return [drive,...car.position.toArray(),v]
    },
    swim(){
     v=0;onkeydown({code:'KeyE'});keys.KeyW=1;draw=false
     for(let i=0;i<32;i++)frame(prev+32)
     keys.KeyW=0;draw=true;frame(prev+32)
     return [drive,...dog.position.toArray()]
    },
    reboard(){
     draw=false;keys.KeyS=1
     for(let i=0;i<22;i++)frame(prev+32)
     keys.KeyS=0;onkeydown({code:'KeyE'});draw=true;frame(prev+32)
     return drive
    },
    hits(){
     return [[13,-13],[25,-25],[61.5,-12],[725,-25],[730,-20],[-16,22],[-25,12],[-24,79],[425,125],[475,125],[425,75]].map(([x,z])=>driveHit(x,z,1))
    }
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
  async function run(name,x,z,h,n){
   const state=await p.evaluate(args=>roam.drive(...args),[x,z,h,n])
   console.log(name,state)
   await snap(name);return state
  }
  await p.tap('#phone');await app('City');await app('Sunset Commons')
  await p.tap('#map');await snap('open-atlas');await p.tap('#close')
  await p.tap('#phone');await app('City');await app('South Sands crossing')
  const hits=await p.evaluate(()=>roam.hits())
  console.log('solids',hits)
  const ocean=await run('open-sea',-3,16,Math.PI/2,80)
  const swim=await p.evaluate(()=>roam.swim())
  console.log('swim',swim)
  await snap('swimming')
  assert(await p.evaluate(()=>roam.reboard()))
  const park=await run('commons',425,103,Math.PI,28)
  const beach=await run('landing',-34,16,-Math.PI/2,50)
  assert.deepEqual(hits,[false,true,true,false,false,false,false,true,false,false,false])
  assert(ocean[0]&&ocean[1]<-30&&ocean[2]<-.5)
  assert(!swim[0]&&swim[2]<-.75)
  assert(park[3]>114&&park[4]>10)
  assert(beach[1]>-24&&beach[2]>-.4)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
