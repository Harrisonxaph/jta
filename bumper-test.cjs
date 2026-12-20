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
  const code=fs.readFileSync("game.js","utf8").replaceAll("requestAnimationFrame(frame)","void 0").replace("R.render(S,C)","if(render)R.render(S,C)")+`
   let render=true
   frame(performance.now())
   render=false
   const target=vehicles.locate('Comet')
   car.position.set(target.x,0,target.z+4.3)
   dog.position.copy(car.position);dog.position.x+=1.8
   window.run=(n,draw=false)=>{
    for(let i=0;i<n;i++){render=draw&&i===n-1;frame(prev+50)}
    return {gas:keys.KeyW,x:car.position.x,drive,v,z:car.position.z,lead:target.z,damage:vehicles.damaged}
   }
   window.ram=()=>{car.position.z=target.z+4.3;v=17}
   run(1)
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  await p.waitForSelector('footer')
  const run=n=>p.evaluate(n=>window.run(n),n)
  await p.tap('footer')
  const start=await run(1)
  assert(start.drive)
  const session=await p.context().newCDPSession(p)
  async function hold(selector,n){
   const b=await p.locator(selector).boundingBox()
   await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]})
   const result=await run(n)
   await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   return result
  }
  const moving=await hold('.gas',38)
  assert(moving.lead<start.lead-3&&moving.v>0&&moving.v<3.21)
  assert(moving.z-moving.lead>4.1)
  assert.equal(moving.damage,0)
  const back=await hold('.reverse',30)
  assert(back.z>moving.z+2&&back.v<0)
  await p.evaluate(()=>window.ram())
  const hit=await run(1)
  assert(hit.damage>0&&hit.v>0&&hit.v<3.21)
  assert.equal((await run(4)).damage,hit.damage)
  assert.deepEqual(errors,[])
  console.log('Touch throttle, slow push, reverse, one-time crash damage passed',moving,back,hit)
 }finally{await browser.close()}
})()
