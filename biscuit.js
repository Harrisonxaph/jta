import * as T from 'three'

export const pier=[-6.5,6]
export const assignments=[
 {boss:'shop',name:'Snack tax',reward:650,brief:'Pier Snacks owes me for a year of sausages. Rob the till and shake the police.',points:[[-5.8,22],pier]},
 {boss:'loot',name:'Finders keepers',reward:950,brief:'A lookout is carrying my favourite piece. Pick up a fresh weapon drop from any criminal.',points:[[-5.6,-34],pier]},
 {boss:'ride',name:'Blue ribbon',reward:2100,brief:'Bring an Interceptor over Sunset Bridge. Park downtown without a tail.',points:[[3.5,-24],[125,0],[400,0],pier]}
]
export function assignment(job){
 let step=0,signal=''
 return {
  job,get step(){return step},get point(){return job.points[step]},
  notify(event){if(!step&&event===job.boss)signal=event},
  get returning(){return step===job.points.length-1},
  advance(dt,p,model,wanted,report,speed=0){
   if(!this.returning){
    if(job.boss==='ride'){
     if(model!=='Interceptor')return 'Get an Interceptor'
     if(step===0)step++
     const [x,z]=this.point
     if(Math.hypot(p.x-x,p.z-z)>6)return step===1?'Cross Sunset Bridge':'Drive downtown'
     if(step===1){step++;report();report();return 'Drive downtown'}
     if(wanted)return 'Lose the police'
     if(Math.abs(speed)>1)return 'Park the cruiser'
    }else if(!signal)return job.boss==='shop'?'Rob Pier Snacks':'Collect a crew drop'
    step++
   }
   if(wanted)return 'Lose the police'
   if(model&&Math.hypot(p.x-pier[0],p.z-pier[1])<9)return 'Return on foot'
   return 'Return to Don Biscuit'
  }
 }
}

function bulldog({S,group,ball,box,cyl,batch}){
 const root=group(S,pier[0],.09,pier[1]),model=group(root)
 const suit=group(model),head=group(model,0,1.18,.09)
 const coat=0x202339,trim=0x3a435d,cream=0xffefcd,fawn=0xc28552,fold=0x804124,black=0x171421,red=0xc62a49,gold=0xffc448
 // Barrel chest, waistcoat, lapels and a watch chain.
 ball(suit,coat,0,.69,0,.61,.52,.54)
 ball(suit,cream,0,.85,.32,.33,.39,.24)
 for(const i of [-1,1]){
  ball(suit,coat,i*.37,.465,.19,.18,.37,.21)
  ball(suit,cream,i*.37,.133,.27,.186,.137,.217)
  ball(suit,coat,i*.426,.27,-.22,.223,.23,.26)
  ball(suit,fawn,i*.454,.111,-.11,.177,.104,.19)
  box(suit,trim,i*.282,.75,.473,.202,.63,.079,.025).rotation.z=-i*.51
  ball(suit,red,i*.107,.847,.567,.115,.09,.055).rotation.z=i*.35
  for(let j=-1;j<=1;j++)ball(suit,cream,i*.37+j*.079,.096,.438,.061,.067,.061)
  for(let j=-1;j<=1;j++)box(suit,trim,i*.37+j*.061,.436,.394,.012,.33,.015)
 }
 ball(suit,0x921e38,0,.852,.597,.062,.066,.057)
 for(let j=0;j<=8;j++)ball(suit,gold,.029*j,.54-.082*Math.sin(j*Math.PI/8),.544-.006*j,.022)
 ball(suit,gold,0,.55,.56,.059,.056,.022)
 ball(suit,red,-.414,.814,.444,.085,.087,.08)
 // A broad, wrinkled face, heavy jowls, folded ears and two lower canines.
 ball(head,fawn,0,.215,0,.597,.522,.472)
 ball(head,cream,0,.263,.14,.176,.458,.36)
 for(const i of [-1,1]){
  ball(head,fold,i*.533,.419,-.022,.194,.187,.119).rotation.z=i*.56
  ball(head,fawn,i*.605,.385,.018,.105,.188,.119).rotation.z=i*.49
  ball(head,0xa66139,i*.34,.24,.185,.238,.265,.229)
  ball(head,black,i*.251,.259,.423,.086,.096,.064)
  ball(head,cream,i*.251-.017,.29,.481,.021)
  ball(head,fawn,i*.262,.395,.387,.186,.064,.076).rotation.z=i*.25
  ball(head,cream,i*.34,-.009,.239,.275,.251,.259)
 }
 ball(head,cream,0,-.16,.383,.353,.172,.199)
 ball(head,black,0,-.097,.48,.329,.123,.155)
 for(const i of [-1,1]){
  ball(head,0xffdfad,i*.147,.038,.466,.222,.169,.194)
  for(let j=0;j<3;j++)ball(head,fold,i*(.138+j*.045),.018+.045*(j%2),.65-j*.004,.012)
  cyl(head,0xfffae6,i*.228,-.119,.597,.045,.145,.007,9)
 }
 ball(head,black,0,.168,.578,.165,.101,.12)
 for(const i of [-1,1])ball(head,0x463642,i*.066,.19,.68,.031,.022,.017)
 const hat=group(head,0,.613,-.05);hat.rotation.z=-.095
 cyl(hat,black,0,.014,0,.614,.065,.623,32)
 cyl(hat,coat,0,.179,0,.455,.324,.375,28)
 cyl(hat,red,0,.099,0,.461,.097,.442,28)
 ball(hat,gold,-.163,.105,.43,.048,.05,.028)
 batch(suit,true);batch(head,true)
 return {root,model,head}
}

function portrait(R,model,canvas){
 const {width,height}=canvas
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,width/height,.05,20)
 const star=model.clone()
 star.rotation.y=-.28;star.children[1].rotation.set(0,.09,0)
 const key=new T.DirectionalLight(0xffedd4,2.6),rim=new T.DirectionalLight(0xffb841,3)
 key.position.set(-3,4,4);rim.position.set(3,2,-3)
 scene.add(star,key,rim,new T.HemisphereLight(0xffffff,0xb1b2e6,1.85))
 camera.position.set(0,1.65,4.28);camera.lookAt(0,1.13,0)
 const target=new T.WebGLRenderTarget(width,height,{samples:2})
 target.texture.colorSpace=T.SRGBColorSpace
 const saved=R.getRenderTarget(),alpha=R.getClearAlpha()
 const rgba=new Uint8Array(width*height*4)
 try{
  R.setClearAlpha(0);R.setRenderTarget(target);R.render(scene,camera)
  R.readRenderTargetPixels(target,0,0,width,height,rgba)
 }finally{R.setRenderTarget(saved);R.setClearAlpha(alpha);target.dispose()}
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(width,height)
 const stride=width*4
 for(let i=0;i<height;i++)image.data.set(rgba.subarray(i*stride,(i+1)*stride),(height-i-1)*stride)
 ctx.putImageData(image,0,0)
}

export function boss(options){
 const {$,R,S,sign,jobs,clearInput,patrol}=options
 const {root,model,head}=bulldog(options),dialog=$('boss')
 const ring=new T.Mesh(new T.RingGeometry(1.27,1.36,40),new T.MeshBasicMaterial({color:0xffb526}))
 ring.rotation.x=-Math.PI/2;ring.position.y=.09;root.add(ring)
 const tag=new T.Group();root.add(tag)
 sign(tag,'DON BISCUIT',0,0,0,2.45,.5,'#ffe482','#2c1b30')
 let drawn=false
 function update(p,t,camera){
  root.visible=Math.hypot(p.x-pier[0],p.z-pier[1])<65
  if(!root.visible)return
  const look=Math.atan2(p.x-pier[0],p.z-pier[1])
  model.rotation.y=look
  head.rotation.y=.105*Math.sin(t*1.43)
  head.rotation.z=.065*Math.sin(t*.88)
  head.position.y=1.18+.023*Math.sin(t*2.3)
  tag.visible=Math.hypot(p.x-pier[0],p.z-pier[1])>3.25
  tag.position.y=2.65+.075*Math.sin(t*2.6)
  tag.quaternion.copy(camera.quaternion)
 }
 function talk(){
  if(jobs.returning){
   if(patrol.wanted)jobs.toast('Lose the police first')
   else jobs.handIn()
   return
  }
  clearInput()
  if(!drawn){portrait(R,model,$('portrait'));drawn=true}
  const list=$('offers')
  list.replaceChildren()
  for(const job of assignments){
   const button=document.createElement('button')
   button.innerHTML='<strong>'+(jobs.finished(job)?'✓ ':'')+job.name+'<b>$'+job.reward+'</b></strong><small>'+job.brief+'</small>'
   button.onclick=()=>{dialog.close();jobs.accept(job)}
   list.append(button)
  }
  $('bossLine').textContent=jobs.onJob?'Taking a new job replaces your current one.':'“You bring me results, I bring you cash.”'
  dialog.showModal()
 }
 $('leaveBoss').onclick=()=>dialog.close()
 $('meetBoss').onclick=()=>jobs.navigate(pier)
 function draw(m,rotation=0){
  m.save();m.translate(...pier);m.rotate(-rotation)
  m.fillStyle='#ffbf32';m.strokeStyle='#322538';m.lineWidth=1.5
  m.beginPath();m.arc(0,0,7,0,Math.PI*2);m.fill();m.stroke()
  m.fillStyle='#221c30';m.font='900 10px sans-serif';m.textAlign='center';m.fillText('B',0,3.4)
  m.restore()
 }
 return {update,talk,draw,near:p=>Math.hypot(p.x-pier[0],p.z-pier[1])<3.25,get paused(){return dialog.open}}
}
