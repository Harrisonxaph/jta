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
   window.bay={jobs,phone,pack,rooms,step(){frame(prev+32)},
    walk(){
     dog.position.set(-5,0,12);cam=orbit=Math.PI/2;C.position.set(0,0,0)
     keys.KeyW=1;draw=false
     for(let i=0;i<88;i++)frame(prev+32)
     draw=true;keys.KeyW=0;frame(prev+32)
     return dog.position.toArray()
    },
    ride(){
     drive=true;car.add(dog);vehicles.seat()
     draw=false
     car.position.set(0,0,19)
     for(let i=0;i<30;i++){car.position.z-=.44;pack.tick(.03,car.position,false,true)}
     draw=true;cam=orbit=0;C.position.set(0,0,0);frame(prev+32)
     return pack.wing.car.visible
    },
    enter(){
     drive=false;S.add(dog);frame(prev+32);dog.position.set(675,0,91)
     onkeydown({code:'KeyE'});frame(prev+32)
     return rooms.active?.name
    },
    check(){
     return [[-19,-32],[-25,12],[-24,79],[13,-13],[61.5,-12],[66,-12],[12,64.5],[12,61],[725,-25],[730,-20],[-14,-28]].map(([x,z])=>footBlocked(x,z,.37))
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
  await snap('hud')
  const pos=await p.evaluate(()=>bay.walk())
  console.log(pos,await p.evaluate(()=>bay.check()))
  await snap('sand')
  await p.setViewportSize({width:390,height:844})
  await p.evaluate(()=>bay.step())
  await snap('beach-phone')
  await p.evaluate(()=>bay.jobs.earn(9000))
  await p.tap('#phone');await app('Empire')
  await app('Ivy');await app('Hire escort');await app('Ferry Pier Charters')
  await p.tap('#back');await app('Property');await app('Buy Dock 9');await p.tap('#hangup')
  assert(await p.evaluate(()=>bay.ride()))
  await snap('escort')
  for(const [width,height] of [[320,568],[568,320],[390,844],[844,390]]){
   await p.setViewportSize({width,height})
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
   await p.evaluate(()=>{
    bay.step()
    document.querySelector('#heat').textContent='★★★★★ SEARCH 15s'
    document.querySelector('#objective').textContent='Deliver the copy 4/4 · 1200m'
   })
   await snap('hud-'+width)
   const overlaps=await p.evaluate(()=>{
    const rects=[...document.querySelectorAll('#map,#street,#vitals,#jobs,#phone,#objective,#heat,#speed,#ui aside,#pad button,#stick,#promptBox')].map(e=>[e.id||e.className,e.getBoundingClientRect()]).filter(([,b])=>b.width&&b.height)
    return rects.flatMap(([n,a],i)=>rects.slice(i+1).filter(([,b])=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2).map(([m])=>[n,m]))
   })
   console.log(width,overlaps)
   if(overlaps.length)errors.push([width,overlaps])
  }
  await p.setViewportSize({width:844,height:390})
  assert.equal(await p.evaluate(()=>bay.enter()),'Dock 9')
  await p.evaluate(()=>bay.step())
  await snap('hq')
  assert(pos[0]<-16&&pos[1]===-.24)
  assert.deepEqual(await p.evaluate(()=>bay.check()),[false,false,true,false,true,false,false,true,false,true,false])
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
