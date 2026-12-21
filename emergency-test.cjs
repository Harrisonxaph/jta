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
  window.incident=()=>{
   const p=dog.position,row=ruins.rows[0]
   p.set(1,0,42)
   ruins.shoot(-5.25,34);ruins.shoot(-5.25,34)
   const w=updatePeople.crowd.find(v=>!v.weapon&&!v.rival&&!v.role)
   w.root.position.set(5,0,26);updatePeople.knock(w,0,1)
   function run(n){
    for(let i=0;i<n;i++){
     ruins.tick(.05,p,false,0);crews.tick(.05,p);updatePeople(.05,p,false,0)
    }
   }
   run(110)
   const sent=[crews.engine.root.visible,crews.ems.root.visible]
   cam=orbit=.69;C.position.set(0,0,0);frame(prev+32)
   window.finishCall=()=>{
    run(290)
    return [row.map(v=>v.state),!!w.transit,crews.engine.root.visible,crews.ems.root.visible]
   }
   return sent
  }
  `
  const result=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
  const html=fs.readFileSync('index.html','utf8').replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+result.outputFiles[0].text+'</script>')
  await p.route('https://bay.test/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://bay.test/')
  await p.evaluate(()=>document.querySelector('#opening')?.remove())
  const sent=await p.evaluate(()=>incident())
  await p.screenshot({path:'/tmp/emergency.png'})
  const resultCall=await p.evaluate(()=>finishCall())
  console.log(sent,resultCall)
  assert.deepEqual(sent,[true,true])
  assert.deepEqual(resultCall,[[4,3,4],true,false,false])
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
