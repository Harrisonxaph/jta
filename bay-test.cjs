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
 const code=fs.readFileSync('game.js','utf8')+`
 window.fast=()=>{for(let i=0;i<240;i++)air.update(1/60,0,0,0,0)}
 window.setup=(x,z,h)=>{car.position.set(x,0,z);car.rotation.y=h;v=0;cam=h;orbit=0;C.position.set(0,0,0)}
 window.deliver=()=>{patrol.stop();window.setup(200,124,0)}
 window.hijack=()=>{const target=S.children.find(g=>g.name==='traffic');dog.position.copy(target.position);dog.position.z+=1.75}
 window.approach=(x,z)=>dog.position.set(x,0,z)
 window.state=()=>[vehicles.model.name,drive,patrol.wanted]
 `
 const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
 const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
 await p.setContent(html)
 await p.tap('#jobs')
 await p.locator('#list button').filter({hasText:'Skyline sprint'}).tap()
 await p.evaluate(()=>approach(-36,0))
 await p.waitForFunction(()=>document.querySelector('footer').textContent.includes('Fly helicopter'))
 await p.tap('footer')
 await p.evaluate(()=>fast())
 await p.waitForFunction(()=>document.querySelector('footer').textContent.includes('Land'))
 await p.waitForFunction(()=>document.querySelector('#objective').textContent.includes('Skyline'))
 await p.screenshot({path:'/tmp/air.jpg'})
 await p.tap('footer')
 await p.evaluate(()=>fast())
 await p.waitForFunction(()=>document.querySelector('footer').textContent.includes('Fly helicopter'))
 await p.tap('.reset')
 await p.tap('#jobs')
 await p.screenshot({path:'/tmp/menu.jpg'})
 await p.tap('#sky')
 await p.tap('#sky')
 await p.tap('#audio')
 await p.locator('#list button').filter({hasText:'Hot wheels'}).tap()
 await p.waitForSelector('#objective:not(:empty)')
 await p.evaluate(()=>approach(1.7,-12))
 await p.waitForFunction(()=>document.querySelector('footer').textContent.includes('Take car'))
 await p.tap('footer')
 assert.deepEqual(await p.evaluate(()=>state()),['Comet',true,false])
 for(const [x,z,h,name] of [[109,0,-Math.PI/2,'bridge'],[150,-24,-Math.PI/2,'wheel'],[251,9,0,'bank'],[223,-207,0,'airport'],[17,-156,0,'causeway']]){
  await p.evaluate(args=>setup(...args),[x,z,h])
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  await p.screenshot({path:'/tmp/'+name+'.jpg'})
 }
 await p.tap('footer')
 await p.evaluate(()=>hijack())
 await p.waitForFunction(()=>document.querySelector('footer').textContent.includes('Hijack'))
 await p.tap('footer')
 assert.deepEqual(await p.evaluate(()=>state().slice(1)),[true,true])
 await p.tap('#jobs')
 await p.locator('#list button').filter({hasText:'Export order'}).tap()
 await p.evaluate(()=>deliver())
 await p.waitForFunction(()=>document.querySelector('#objective').textContent.includes('+$'))
 // Loose cash can also print a payout, so wait for the sale itself.
 await p.waitForFunction(()=>state()[0]==='Roadster')
 assert.equal(await p.evaluate(()=>state()[0]),'Roadster')
 assert.deepEqual(errors,[])
 console.log('Job start, car theft and island views passed')
 }finally{await b.close()}
})()
