import {junctions} from './signals.js'
import {venues} from './interiors.js'
const {sin,cos,PI,hypot}=Math
export function streetLife({S,group,box,ball,cyl,batch,white,dark,people,blocked,jobs,vehicles,music}){
 const walkers=[]
 function person(x,z,act){
  const w=people.deploy('local',x,z)
  walkers.push({w,act})
  return w
 }
 function pose(w,x,z,a,pace=0){
  w.root.position.set(x,.09,z);w.root.rotation.y=a
  w.limbs.forEach((l,i)=>l.rotation.x=(i===0||i===3?.48:-.48)*pace)
 }
 // Cross parallel to moving traffic. Alternate the direction each cycle.
 for(const [x,z] of junctions){
  person(x+6,z-5.7,(w,t)=>{
   const u=t%48,q=u<24?u:u-24
   const f=Math.min(1,q/8)
   pose(w,x+6,z+(u<24?1:-1)*(11.4*f-5.7),u<24?0:PI,q<8?sin(t*7):0)
  })
 }
 for(const v of venues){
  person(v.x,v.z,(w,t)=>{
   const u=(t+v.x)%28
   w.inside=u>=10&&u<18
   const d=Math.max(0,Math.min(10,Math.abs(14-u)-4))
   pose(w,v.x+Math.max(0,d-3),v.z-1+Math.min(d,3),d>3?(u<14?-1:1)*PI/2:u<14?PI:0,sin(t*6))
   if(w.inside)w.root.visible=false
  })
 }
 for(const [x,z] of [[-5.7,33],[55.6,22],[155.4,-25],[405.5,72],[605.4,-24]]){
  const dog=group(S)
  box(dog,0xaf5933,0,.33,0,.31,.34,.68,.08)
  ball(dog,0xc86d34,0,.59,.3,.22,.215,.21)
  ball(dog,dark,0,.57,.49,.075)
  for(const s of [-1,1]){
   ball(dog,0x603827,s*.19,.56,.27,.078,.16,.1)
   for(const j of [-1,1])box(dog,white,s*.093,.13,j*.215,.105,.27,.125)
  }
  box(dog,0xfe4848,0,.46,.21,.38,.1,.12)
  box(dog,0x692c30,-.27,.64,-.09,.025,.025,.89).rotation.set(.42,.71,0)
  batch(dog,true)
  const owner=person(x,z,(w,t)=>{
   const a=t*.22+x,h=cos(a)>0?0:PI
   pose(w,x,z+sin(a)*7,h,sin(t*6))
   dog.position.set(x+.81*cos(h),.09+.047*Math.abs(sin(t*7)),w.root.position.z+.46*cos(h))
   dog.rotation.y=h
  })
  owner.pet=dog
 }
 for(const [x,z] of [[-6.64,14],[-6.64,-15],[574,-5.7],[625,-5.7]]){
  const patio=group(S,x,.1,z)
  cyl(patio,0x955339,0,.46,0,.068,.92)
  cyl(patio,white,0,.9,0,.54,.088)
  cyl(patio,dark,0,1.52,0,.038,1.34)
  cyl(patio,0xff6954,0,2.38,0,1.43,.56,.12,10)
  for(const side of [-1,1]){
   cyl(patio,0xffb534,0,1.08,side*.33,.094,.27)
   box(patio,0x188c88,0,.51,side*.91,.59,.12,.65)
   box(patio,dark,0,.24,side*.91,.18,.5,.18)
   person(x,z+side*.91,(w,t)=>{
    pose(w,x,z+side*.91,side>0?PI:0)
    w.body.position.y=.59;w.limbs[0].rotation.x=w.limbs[2].rotation.x=-1.24
    w.limbs[1].rotation.x=-1.1-.37*sin(t*1.5+x)
   })
  }
  batch(patio,true)
 }
 const cash=group(S)
 box(cash,0x15966e,0,0,0,.58,.26,.38,.04)
 box(cash,0xffef88,0,0,0,.15,.29,.4)
 batch(cash,true);cash.visible=false
 let age=0,wait=12,type='',actors=[],reward=false,previous=''
 const collision=(x,z,r)=>blocked(x,z,r)||vehicles.hit(x,z,r)
 const point=()=>reward?cash.position:actors[0]?.root.position
 function clear(){
  for(const w of actors)people.retire(w)
  actors=[];cash.visible=reward=false;age=0;type='';wait=24+Math.random()*22
 }
 function start(p,kind){
  const lanes=[]
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const x=Math.round(p.x/50)*50+50*i,z=Math.round(p.z/50)*50+50*j+5.5,d=hypot(p.x-x,p.z-z)
   if(d<10||d>54||[-8,-4,0,4,8].some(dx=>collision(x+dx,z,.35)))continue
   lanes.push({x,z,d})
  }
  if(!lanes.length)return false
  const {x,z}=lanes.sort((a,b)=>a.d-b.d)[0]
  type=previous=kind
  const fight=kind==='Street fight',rob=kind==='Bag snatch'
  actors=[people.deploy('bandit',x,z),people.deploy(fight?'bandit':rob?'local':'officer',x+(fight?2:rob?-1:-7),z)]
  jobs.toast(kind+' · Follow the orange !')
  return true
 }
 function tick(dt,p,t,foot,free){
  for(const {w,act} of walkers){
   if(w.pet)w.pet.visible=w.root.visible&&!w.defeated
   if(w.down||w.defeated)continue
   act(w,t)
  }
  if(!type){
   if(free&&(wait-=dt)<=0){
    const options=['Street fight','Bag snatch','Police pursuit'].filter(s=>s!==previous)
    if(!start(p,options[Math.floor(Math.random()*options.length)]))wait=4
   }
   return
  }
  age+=dt
  const [a,b]=actors,q=point()
  if(age>35||q.distanceTo(p)>115){clear();return}
  if(reward){
   cash.rotation.y=t*3
   if(foot&&q.distanceTo(p)<1.9){jobs.earn(180);music.note(720,.28,.12);clear()}
   return
  }
  if(a.down||a.defeated){
   if(type==='Street fight'){clear();return}
   cash.position.copy(q);cash.position.y=.69;cash.visible=reward=true
   if(!jobs.onJob)jobs.toast('Recovered cash · Collect on foot')
   return
  }
  if(type==='Street fight'){
   if(b.down||b.defeated){clear();return}
   const d=people.chase(a,b.root.position,dt,collision,1.04)
   people.chase(b,q,dt,collision,1.04)
   if(d<1.2){
    a.limbs[1].rotation.x=-1.05-sin(age*6)
    b.limbs[3].rotation.x=-1.05+sin(age*6)
    if(age>7)people.knock(b,b.root.rotation.y+PI,1.45)
   }
  }else{
   if(type==='Bag snatch'&&age<1.8){
    a.root.rotation.y=-PI/2;a.limbs[1].rotation.x=-1.4
    b.limbs[1].rotation.x=b.limbs[3].rotation.x=-2.7
    return
   }
   const target={x:a.x+42,z:a.z}
   people.chase(a,target,dt*.81,collision)
   if(type==='Police pursuit'&&people.chase(b,q,dt,collision)<1.15&&!b.down)people.knock(a,PI/2,1.65)
   if(age>17)clear()
  }
 }
 function draw(m){
  if(!type)return
  const q=point()
  m.save();m.translate(q.x,q.z);m.fillStyle=reward?'#0cbb76':'#ff751c';m.beginPath();m.arc(0,0,5,0,7);m.fill()
  m.fillStyle='white';m.font='bold 10px sans-serif';m.textAlign='center';m.fillText(reward?'$':'!',0,3.3);m.restore()
 }
 return {tick,draw,clear,start,get type(){return type},get location(){const p=point();return p&&[p.x,p.z]}}
}
