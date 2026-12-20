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
   window.visit=(x,z)=>{
    drive=true;car.add(dog);vehicles.seat();car.position.set(x,0,z)
    orbit=0;cam=car.rotation.y=-Math.PI/2
    document.getElementById('opening')?.remove()
    for(let i=0;i<30;i++){drawIt=i===29;frame(prev+40)}
    return [jobs.current?.step,jobs.current?.left]
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/beyond-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  await p.waitForSelector('#loading',{state:'detached'})
  await p.tap('#phone');await app('City')
  await app('Metro City')
  await p.tap('#phone');await app('Garage');await app('Redline GP')
  for(const [name,x,z] of [['bridge',850,0],['city',1100,-50],['resort',950,100],['race',1250,0]]){
   const [step,left]=await p.evaluate(([x,z])=>visit(x,z),[x,z])
   assert.equal(step,name==='race'?1:0)
   if(!step)assert.equal(left,48)
   await snap(name)
  }
  assert.deepEqual(errors,[])
  console.log('Touch GPS, district rendering and timed start passed')
 }finally{await browser.close()}
})()
