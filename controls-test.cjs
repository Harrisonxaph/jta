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
  window.bay={read:()=>[stickX,stickY,!!keys.KeyW,drag],step(){frame(prev+32)},drive(){drive=true;this.step()},
   radar(){
    let builds=0,draws=0
    const paint=terrainMap,draw=ctx.drawImage.bind(ctx)
    terrainMap=m=>{builds++;paint(m)}
    ctx.drawImage=(...args)=>{draws++;draw(...args)}
    for(let i=0;i<120;i++){prev+=1000/60;map({x:i/3,z:0})}
    map({x:1100,z:100})
    return [builds,draws]
   }}
  bay.step()
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  await p.evaluate(()=>document.querySelector('#opening')?.remove())
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  const session=await p.context().newCDPSession(p)
  const touch=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  async function center(selector,id){
   const b=await p.locator(selector).boundingBox()
   return {id,x:b.x+b.width/2,y:b.y+b.height/2}
  }
  const read=()=>p.evaluate(()=>bay.read())
  const stick=await center('#stick',1)
  await touch('touchStart',stick)
  await touch('touchMove',{...stick,y:stick.y-95})
  assert((await read())[1]>.99)
  await touch('touchCancel')
  assert.deepEqual(await read(),[0,0,false,false])
  await p.tap('#phone');await app('Settings');await app('Stick origin');await app('Stick response');await p.tap('#hangup')
  await p.evaluate(()=>bay.drive())
  const gas=await center('.gas',2),side={...stick,x:stick.x+31}
  await touch('touchStart',side)
  assert.equal((await read())[0],0)
  await touch('touchStart',side,gas)
  const steer={...side,x:side.x-29}
  await touch('touchMove',steer,gas)
  const [x,y,g]=await read()
  assert(x>.45&&x<.65&&y===0&&g)
  await touch('touchCancel')
  assert.deepEqual(await read(),[0,0,false,false])
  const counts=await p.evaluate(()=>bay.radar())
  assert.equal(counts[0],1);assert(counts[1]>=59&&counts[1]<=62)
  assert.deepEqual(errors,[])
  console.log('Fixed walking, floating steering, simultaneous gas, cancellation and radar passed',counts)
 }finally{await browser.close()}
})()
