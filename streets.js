import {Mesh,MeshBasicMaterial,RingGeometry} from 'three'
import {crews,shops} from './downtown.js'
import {stations} from './response.js'

export function streets({S,people,patrol,vehicles,blocked,jobs,music,$}){
 const distance=(p,a)=>Math.hypot(p.x-a.x,p.z-a.z)
 const ring=(place,r,color)=>{
  const mesh=new Mesh(new RingGeometry(r-.16,r,40),new MeshBasicMaterial({color}))
  mesh.rotation.x=-Math.PI/2
  mesh.position.set(place.x,.19,place.z)
  S.add(mesh)
  return mesh
 }
 let won=[]
 try{
  const data=JSON.parse(localStorage.getItem('bay-turf'))
  if(Array.isArray(data))won=crews.map(c=>c.name).filter(n=>data.includes(n))
 }catch{}
 const tills=shops.map(s=>({...s,cool:0,ring:ring(s,1.8,0x50ffae)}))
 const turf=crews.map((c,i)=>{
  const place={...c,owned:won.includes(c.name),ring:ring(c,3,c.color),guards:[]}
  if(!place.owned){
   for(let k=0;k<i+2;k++){
    const a=k*Math.PI*2/(i+2)
    const guard=people.recruit(c.x+7*Math.cos(a),c.z+6*Math.sin(a),c.color)
    guard.weapon=k%2?2:1
    place.guards.push(guard)
   }
  }else place.ring.material.color.set(0x48ffc4)
  return place
 })
 let till=null,bag=null,clock=0,hold=0,hearts=3,immune=0,dividend=0
 function reset(){
  till=bag=null;clock=hold=immune=0;hearts=3
  $('event').textContent=''
 }
 function rob(){
  if(!till||bag)return false
  bag=till;clock=2.5
  music.note(450,.19,.17)
  return true
 }
 function crewFight(area,dt,p,onFoot,d){
  const {guards,name}=area
  if(area.owned)return d<12?name+' · Yours':''
  if(d>38){
   for(const w of guards){
    w.root.position.set(w.x,.12,w.z)
    w.down=0;w.defeated=false;w.body.rotation.x=w.body.position.z=0
   }
   return ''
  }
  const live=guards.filter(w=>!w.down&&!w.defeated)
  if(d>18)return ''
  if(!live.length){
   if(!onFoot||d>3){hold=0;return 'Claim the ring on foot'}
   hold+=dt
   if(hold<2)return 'Taking turf · '+Math.floor(hold*50)+'%'
   area.owned=true;area.ring.material.color.set(0x48ffc4)
   won.push(name)
   try{localStorage.setItem('bay-turf',JSON.stringify(won))}catch{}
   jobs.earn(area.cash);jobs.toast('Turf secured · +$'+area.cash)
   music.note(450,.45,.2,'sine',2);hold=0
   return ''
  }
  if(!onFoot)return name+' · '+live.length+' rivals'
  for(const w of live){
   const q=w.root.position,dx=p.x-q.x,dz=p.z-q.z,range=Math.hypot(dx,dz)
   w.root.rotation.y=Math.atan2(dx,dz)
   if(range>1.2){
    const stride=dt*3.25/range,x=q.x+dx*stride,z=q.z+dz*stride
    if(!blocked(x,z,.32)&&!vehicles.hit(x,z,.28))q.set(x,.12,z)
   }else if(people.hurt){
    people.hurt(34)
   }else if(immune<=0){
    immune=1.15;hearts--
    music.note(152,.18,.22,'triangle',.3)
    if(!hearts){
     for(const offset of [0,-5,5,-9,9]){
      const x=area.x+offset,z=area.z+20
      if(!blocked(x,z,.4)&&!vehicles.hit(x,z,.4)){p.set(x,0,z);break}
     }
     for(const foe of guards){
      foe.root.position.set(foe.x,.12,foe.z);foe.down=0;foe.defeated=false
      foe.body.rotation.x=foe.body.position.z=0
     }
     hearts=3;jobs.toast('Driven out · Try again')
     return ''
    }
   }
  }
  return name+' · '+live.length+' left'+(people.hurt?'':' · '+'♥'.repeat(hearts))
 }
 function tick(dt,p,onFoot){
  let message=''
  immune-=dt
  if(won.length&&(dividend+=dt)>=120){dividend=0;jobs.earn(won.length*75)}
  for(const s of tills){
   s.cool=Math.max(0,s.cool-dt)
   if(s.cool&&onFoot&&distance(p,s)<3)message='Till reopens in '+Math.ceil(s.cool)+'s'
   s.ring.visible=!s.cool&&distance(p,s)<55
  }
  till=onFoot?tills.find(s=>!s.cool&&distance(p,s)<1.95):null
  if(bag){
   if(clock>0){
    if(!onFoot||distance(p,bag)>2.3){bag=null;jobs.toast('Robbery interrupted')}
    else if((clock-=dt)<=0){
     for(let i=0;i<bag.stars;i++)patrol.report()
     bag.cool=100
     music.note(880,.28,.16,'sine',.5)
    }else message='Stay in the ring · '+clock.toFixed(1)+'s'
   }
   if(bag&&clock<=0){
    if(patrol.wanted)message='Escape with $'+bag.cash
    else{if(bag.name==='Pier Snacks')jobs.notify?.('shop');jobs.earn(bag.cash);jobs.toast('Clean getaway · +$'+bag.cash);bag=null}
   }
  }
  let contest=false
  for(const area of turf){
   const d=distance(p,area)
   area.ring.visible=d<55
   if(d<=18&&!area.owned)contest=true
   const status=crewFight(area,dt,p,onFoot,d)
   if(status)message=status
  }
  if(!contest){hold=0;hearts=3}
  $('event').textContent=message
 }
 function draw(m){
  for(const a of turf){
   m.fillStyle=a.owned?'#15b88b':a.ring.material.color.getStyle()
   m.fillRect(a.x-14,a.z-14,28,28)
   m.fillStyle='#172133';m.font='bold 9px sans-serif';m.textAlign='center'
   m.fillText(a.owned?'OK':'X',a.x,a.z+3)
  }
  for(const s of tills){
   m.fillStyle=s.cool?'#67778c':'#007f55'
   m.beginPath();m.arc(s.x,s.z,6,0,7);m.fill()
   m.fillStyle='white';m.font='bold 9px sans-serif';m.textAlign='center';m.fillText('$',s.x,s.z+3)
  }
 }
 function menu(){
  const list=$('places')
  list.replaceChildren()
  function link(name,detail,point,color){
   const button=document.createElement('button')
   button.style.setProperty('--stripe',color)
   button.innerHTML=name+'<small>'+detail+'</small>'
   button.onclick=()=>jobs.navigate(point)
   list.append(button)
  }
  for(const a of turf)link(a.name,a.owned?'Claimed · $75 every 2 min':a.guards.length+' rivals · $'+a.cash,[a.x,a.z],a.ring.material.color.getStyle())
  for(const s of tills)link(s.name,s.cool?'Reopens in '+Math.ceil(s.cool)+'s':'$'+s.cash+' · '+'★'.repeat(s.stars),[s.x,s.z],'#48faba')
  link('Bay Hospital','Health packs nearby',stations.hospital,'#ef3955')
  link('Police Station','Armor nearby',stations.police,'#2077dd')
  for(const [name,detail] of [['Sting','Motorcycle · Lean into turns'],['Interceptor','Police cruiser · L for siren']]){
   const q=vehicles.locate(name)
   if(q)link(name,detail,[q.x,q.z],'#ffbf42')
  }
 }
 return {tick,reset,draw,rob,menu,get prompt(){return till&&!bag?'Rob · $'+till.cash:''}}
}
