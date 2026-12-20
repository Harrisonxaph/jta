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
   window.bay={jobs,vehicles,patrol,
    step(){
     drive=true;car.add(dog);vehicles.seat()
     const run=jobs.current
     const [x,z]=run.point
     car.position.set(x,0,z)
     jobs.update(.1,car.position,true,time,0)
     shiftScene(jobs.current,time)
     return jobs.current?.step
    },
    scene(){
     this.step()
     document.getElementById('opening')?.remove()
     const [x,z]=jobs.current.point
     car.position.set(x,0,z+8);cam=orbit=car.rotation.y=0
     for(let i=0;i<25;i++){drawIt=i===24;frame(prev+40)}
    },
    frame(){frame(prev+40)}
   }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  const snap=async name=>p.screenshot({path:'/tmp/dispatch-'+name+'.jpg',quality:90})
  const app=name=>p.locator('#apps button').filter({hasText:name}).first().tap()
  await p.waitForSelector("#loading",{state:"detached"})
  async function dispatch(name){
   await p.tap('#phone');await app('Dispatch');await app(name)
  }
  for(const name of ['Golden hour','Port inferno','Hot pursuit']){
   await dispatch(name)
   if(name==="Port inferno"){await p.evaluate(()=>bay.scene());await snap("fire")}
   const result=await p.evaluate(()=>{
    const model=bay.jobs.current.job.modelName
    bay.step()
    if(bay.vehicles.model.name!==model)throw Error('wrong vehicle')
    for(let i=0;i<180&&bay.jobs.current;i++)bay.step()
    return [!!bay.jobs.current,bay.jobs.cash]
   })
   assert.equal(result[0],false)
  }
  assert.equal(await p.evaluate(()=>bay.jobs.cash),4900)
  await p.evaluate(()=>bay.patrol.report())
  await dispatch('Surrender')
  await p.evaluate(()=>bay.frame())
  await p.tap('#breakout')
  await snap('yard')
  for(const i of [2,2,4,4,2,2,4,4,4,4])await p.tap('#moves button:nth-child('+i+')')
  assert.equal(await p.evaluate(()=>bay.patrol.level),2)
  await p.setViewportSize({width:390,height:844})
  await dispatch('Surrender');await p.evaluate(()=>bay.frame())
  await p.tap('#release')
  assert.equal(await p.evaluate(()=>bay.patrol.level),0)
  assert.deepEqual(errors,[])
  console.log('Dispatch, payouts, surrender, breakout and release passed')
 }finally{await browser.close()}
})()
