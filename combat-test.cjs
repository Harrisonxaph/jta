const {chromium}=require('playwright-core')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true})
 p.on('pageerror',console.log)
 await p.setContent(require('fs').readFileSync('index.html','utf8'))
 await p.waitForSelector('#aim')
 await p.tap('.shoot')
 await p.waitForFunction(()=>document.querySelector('#impact').textContent==='POW!')
 await p.waitForFunction(()=>document.querySelector('#heat').textContent.includes('★'))
 await p.screenshot({path:'/tmp/pow.jpg'})
 await p.tap('.punch')
 await p.tap('footer')
 await p.waitForSelector('.shoot',{state:'hidden'})
 console.log('Touch shooting, impact and car mode passed')
 }finally{await b.close()}
})()
