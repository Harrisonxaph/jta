import {weapons,weaponModel} from './arsenal.js'
import {Vector3,MeshBasicMaterial} from 'three'

export function combat({arms,S,C,dog,body,legs,car,shootVehicle=()=>false,report=()=>{},note=()=>{},people,blocked,group,box,ball,$}){
 const gun=group(body,.36,.78,-.18)
 const models=weapons.map((_,i)=>weaponModel(gun,i,{group,box}))
 let fired=0,locked=null,current=null
 const glow=new MeshBasicMaterial({color:0xffe252})
 const flash=ball(gun,glow,0,0,-.52,.14,.14,.23)
 const tracer=box(S,glow,0,0,0,.036,.036,1)
 const glove=group(legs[0],0,-.41,-.04)
 ball(glove,0xe12029,0,0,0,.186,.19,.19)
 box(glove,0xffcf33,0,.14,0,.26,.1,.26,.035)
 const aim=$('aim'),impact=$('impact'),origin=dog.position
 const point=new Vector3(),local=new Vector3(),end=new Vector3(),start=new Vector3()
 let queued='',delay=0,pose=0,shoot=false,hitTime=0,heading=0
 function clear(){queued='';pose=delay=hitTime=0}
 function press(code){if(code==='KeyF'||code==='KeyG')queued=code}
 function obstruction(x,z){
  local.set(x-car.position.x,0,z-car.position.z).applyAxisAngle(up,-car.rotation.y)
  return Math.abs(local.x)<1.02&&Math.abs(local.z)<2.2||blocked(x,z,.04)
 }
 const up=new Vector3(0,1,0)
 function trace(dx,dz,length){
  for(let i=.1;i<length;i+=.15)
   if(obstruction(origin.x+i*dx,origin.z+i*dz))return i
  return length
 }
 function project(pos,y){
  point.copy(pos);point.y=y;point.project(C)
  return Math.abs(point.x)<.96&&Math.abs(point.y)<.96&&Math.abs(point.z)<1
 }
 function place(el){
  el.style.left=(point.x+1)*50+'%'
  el.style.top=(1-point.y)*50+'%'
 }
 function target(melee,range=25,cone){
  let best=null,score=Infinity
  for(const w of people.crowd){
   if(w.down||w.defeated||w.inside)continue
   const p=w.root.position,x=p.x-origin.x,z=p.z-origin.z,d=Math.hypot(x,z)
   if(d>(melee?1.85:range)||d<.001)continue
   if(cone!==undefined&&(-x*Math.sin(cone)-z*Math.cos(cone))/d<.9)continue
   if(!project(p,1.15)&&!melee)continue
   const cost=(melee?d:d*.045+Math.abs(point.x)+.25*Math.abs(point.y))-(w.rival?1:0)
   if((cost>=score&&(w!==locked||melee||cone!==undefined))||trace(x/d,z/d,d)<d)continue
   best=w;score=cost
   if(w===locked&&!melee&&cone===undefined)return w
  }
  return best
 }
 const lockButton=$('lock')
 function showLock(){
  aim.classList.toggle('locked',!!locked)
  const label=locked?'FREE':'LOCK'
  if(lockButton&&lockButton.textContent!==label)lockButton.textContent=label
 }
 function update(dt,drive,keys){
  if(drive)clear()
  $('ui').classList.toggle('driving',drive)
  delay-=dt;pose-=dt;hitTime-=dt
  const action=queued||(keys.KeyF?'KeyF':keys.KeyG?'KeyG':'')
  const ranged=drive?null:target(false,weapons[arms?.slot??0].range)
  current=ranged
  if(locked!==ranged)locked=null
  showLock()
  aim.hidden=!ranged
  if(ranged){
   project(ranged.root.position,1.15);place(aim)
   const range=Math.round(ranged.root.position.distanceTo(origin))+' m'
   if(aim.dataset&&aim.dataset.range!==range)aim.dataset.range=range
   aim.classList.toggle('close',ranged.root.position.distanceTo(origin)<1.85)
  }
  if(!drive&&action&&delay<=0){
   queued=''
   shoot=action==='KeyG'
   if(shoot)fired=arms?.fire()??0
   const weapon=weapons[fired]
   note(shoot?weapon.hz:184,shoot?.15:.19,.13,'triangle',.17)
   delay=shoot?weapon.delay:.41
   pose=shoot?.31:delay
   const victim=shoot?ranged:target(true)
   heading=dog.rotation.y
   if(victim){
    end.copy(victim.root.position);end.y=1.14
    heading=Math.atan2(origin.x-end.x,origin.z-end.z)
    people.knock(victim,heading+Math.PI,shoot?weapon.kick:1.55)
    if(shoot&&fired===2)for(let i=0;i<2;i++){
     const extra=target(false,weapon.range,heading)
     if(!extra)break
     people.knock(extra,heading+Math.PI,weapon.kick)
    }
    report()
    impact.textContent=shoot?'POW!':'WHAM!'
    hitTime=.42
   }else{
    if(shoot)heading=Math.atan2(C.position.x-origin.x,C.position.z-origin.z)
    const dx=-Math.sin(heading),dz=-Math.cos(heading),d=trace(dx,dz,weapon.range)
    end.set(origin.x+dx*d,.87,origin.z+dz*d)
    if(shoot&&d<weapon.range&&shootVehicle(end.x,end.z)){
     impact.textContent='CLANG!';hitTime=.35;report()
    }
   }
  }
  impact.hidden=hitTime<=0||!project(end,2.1+(.42-hitTime)*1.6)
  if(!impact.hidden)place(impact)
  gun.visible=!drive&&(pose>0?shoot:!!arms?.slot)
  if(gun.visible){
   models.forEach((g,i)=>g.visible=i===(pose>0?fired:arms.slot))
   flash.position.z=-models[fired].userData.muzzle
  }
  glove.visible=!shoot&&pose>0
  flash.visible=tracer.visible=gun.visible&&pose>.18
  body.rotation.x=0
  if(pose>0){
   dog.rotation.y=heading
   if(shoot){
    gun.position.z=-.18+Math.max(0,pose-.15)*.64
    if(tracer.visible){
     flash.getWorldPosition(start)
     tracer.position.lerpVectors(start,end,.5)
     tracer.scale.z=start.distanceTo(end)
     tracer.lookAt(end)
    }
   }else{
    const swing=Math.sin(Math.PI*pose/.41)
    body.rotation.x=.45*swing
    legs[0].rotation.x=1.97*swing
    legs[2].rotation.x=.74*swing
   }
  }
 }
 return {update,press,clear,get resting(){return pose<=0&&!queued},lock(){
  locked=locked?null:current
  showLock()
  note(locked?740:300,.1,.08)
 }}
}
