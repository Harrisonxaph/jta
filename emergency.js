import {MeshBasicMaterial} from 'three'
import {models} from './fleet.js'

// Pick a straight stretch of street leading to the kerb, checking both approaches.
export function approach(p,blocked,occupied=()=>false){
 const x=Math.round(p.x/50)*50,z=Math.round(p.z/50)*50
 const options=[[x+Math.sign(p.x-x)*2.8,p.z,0,1],[p.x,z+Math.sign(p.z-z)*2.8,1,0]]
 options.sort(([a,b],[c,d])=>Math.hypot(a-p.x,b-p.z)-Math.hypot(c-p.x,d-p.z))
 for(const [a,b,u,v] of options){
  if(Math.hypot(a-p.x,b-p.z)>10)continue
  for(const offset of [0,5,-5,8,-8])for(const sign of [1,-1]){
   const dx=u*sign,dz=v*sign
   const stopX=a+offset*u,stopZ=b+offset*v
   if(occupied(stopX,stopZ,1.35))continue
   let length=0
   while(length<40&&!blocked(stopX+dx*length,stopZ+dz*length,1.12))length++
   if(length>=18)return {x:stopX,z:stopZ,dx,dz,length:length-2}
  }
 }
}
export function responders({S,group,box,ball,vehicles,people,ruins,jobs,blocked,music}){
 let clock=0,scan=0,last='Crews on standby'
 const units=[]
 function unit(name,height,colour){
  const root=group(S)
  root.add(vehicles.display(models.find(m=>m.name===name)))
  root.visible=false
  const lamps=[-1,1].map(side=>box(root,new MeshBasicMaterial({color:side<0?0xff3048:0x50cfff}),side*.46,height,0,.72,.24,.42))
  const u={root,lamps,colour}
  units.push(u);return u
 }
 const engine=unit('Ridgeline',2.45,'#ff4536'),ems=unit('Ambulance',2.55,'#1fd5ff')
 const hose=group(S),drops=Array.from({length:12},()=>ball(hose,0x88eeff,0,0,0,.145))
 hose.visible=false
 const bed=group(S)
 bed.visible=false
 box(bed,0xe44938,0,.48,0,.81,.19,2)
 box(bed,0xf6f1db,0,.7,-.21,.69,.36,1.45)
 ball(bed,0xc38963,0,.78,.68,.21)
 for(const i of [-1,1])for(const j of [-1,1])ball(bed,0x22273b,i*.32,.23,j*.74,.15)
 function send(u,p){
  const lane=approach(p,blocked,(x,z,r)=>vehicles.hit(x,z,r)||units.some(other=>
   other.root.visible&&Math.hypot(x-other.x,z-other.z)<5))
  if(!lane)return false
  Object.assign(u,lane,{age:0,leaving:false,travel:lane.length/12,distance:lane.length})
  u.root.visible=true
  u.root.rotation.y=Math.atan2(u.dx,u.dz)
  return true
 }
 people.onInjury=w=>{
  if(ems.root.visible||w.weapon||w.role||w.rival||!send(ems,w.root.position))return
  ems.patient=w;w.waiting=true;last='Ambulance dispatched'
 }
 const fireSites=ruins.rows
 function scanFires(hero){
  for(const row of fireSites){
   let b
   for(const shop of row)if(shop.state===2&&(!b||shop.age>b.age))b=shop
   if(!b||Math.hypot(hero.x-b.x,hero.z-b.z)>90)continue
   people.scatter(b)
   if(engine.root.visible||!send(engine,row[1]))continue
   engine.row=row;engine.source=b
   last='Fire crew dispatched · '+b.name
  }
 }
 function advance(u,dt,hero){
  const beat=Math.floor(u.age*3)
  u.age+=dt
  if(u.leaving){
   u.distance+=dt*12
   if(u.distance>=u.length){u.root.visible=false;return}
  }else u.distance=Math.max(0,u.distance-dt*12)
  u.root.position.set(u.x+u.dx*u.distance,0,u.z+u.dz*u.distance)
  if(u.distance>0&&Math.floor(u.age*3)!==beat){
   const gain=1-u.root.position.distanceTo(hero)/55
   if(gain>0)music.note(beat%2?730:960,.3,.04*gain,'sine',.92)
  }
  u.lamps.forEach((g,i)=>g.visible=(Math.floor(clock*9)%2)===i)
 }
 function leave(u){
  u.leaving=true;u.root.rotation.y+=Math.PI
 }
 function tick(dt,hero){
  clock+=dt;scan-=dt
  if(scan<=0){scan=.5;scanFires(hero)}
  for(const u of units)if(u.root.visible)advance(u,dt,hero)
  if(ems.root.visible&&!ems.leaving&&ems.distance===0){
   const w=ems.patient,t=ems.age-ems.travel
   if(t>=1){
    const p=w.root.position,k=Math.min(1,(t-1)/2)
    w.transit=15;w.waiting=false
    bed.visible=true
    bed.position.set(p.x+(ems.x-p.x)*k,0,p.z+(ems.z-p.z)*k)
    bed.rotation.y=Math.atan2(ems.x-p.x,ems.z-p.z)
    if(k===1){bed.visible=false;leave(ems);last='Patient transferred to Bay Hospital'}
   }
  }
  hose.visible=false
  if(!engine.root.visible||engine.leaving||engine.distance>0)return
  const stage=jobs.current?.job.stages?.[jobs.current.step]
  const target=engine.row.find(b=>b.state===2&&b!==engine.source&&
   !(b.j===1&&stage?.[5]===b.i&&['burn','rescue'].includes(stage[2])))
  if(!target){
   if(engine.source.state!==2||engine.age>15)leave(engine)
   return
  }
  hose.visible=true
  drops.forEach((g,i)=>{
   const k=(i/12+clock*1.6)%1
   g.position.set(engine.x+(target.x-engine.x)*k,2+7*k*(1-k),engine.z+(target.z-engine.z)*k)
  })
  ruins.suppress(target,dt)
  if(target.state===4)last='Shop saved · '+target.name
 }
 function draw(m){
  for(const u of units)if(u.root.visible){
   const {x,z}=u.root.position
   m.fillStyle=u.colour;m.fillRect(x-3,z-3,6,6)
   m.fillStyle='#fff';m.fillRect(x-2,z-.6,4,1.2);m.fillRect(x-.6,z-2,1.2,4)
  }
 }
 return {tick,draw,engine,ems,get news(){return last}}
}
