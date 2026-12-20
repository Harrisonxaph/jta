import {Vector3,MeshBasicMaterial} from 'three'

export function combat({S,C,dog,body,legs,car,shootVehicle=()=>false,report=()=>{},note=()=>{},people,blocked,group,box,ball,$}){
 const gun=group(body,.36,.78,-.18)
 box(gun,0x263346,0,0,0,.17,.19,.59,.04)
 box(gun,0xff8821,0,.06,-.12,.18,.12,.43,.03)
 box(gun,0x202838,0,-.12,.08,.14,.21,.17,.03)
 box(gun,0xffcd28,0,0,-.36,.14,.14,.12,.024)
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
 function target(melee){
  let best=null,score=Infinity
  for(const w of people.crowd){
   if(w.down||w.defeated)continue
   const p=w.root.position,x=p.x-origin.x,z=p.z-origin.z,d=Math.hypot(x,z)
   if(d>(melee?1.85:25)||d<.001)continue
   if(!project(p,1.15)&&!melee)continue
   const cost=(melee?d:d*.045+Math.abs(point.x)+.25*Math.abs(point.y))-(w.rival?1:0)
   if(cost>=score||trace(x/d,z/d,d)<d)continue
   best=w;score=cost
  }
  return best
 }
 function update(dt,drive,keys){
  if(drive)clear()
  $('ui').classList.toggle('driving',drive)
  delay-=dt;pose-=dt;hitTime-=dt
  const action=queued||(keys.KeyF?'KeyF':keys.KeyG?'KeyG':'')
  const ranged=drive?null:target(false)
  aim.hidden=!ranged
  if(ranged){
   project(ranged.root.position,1.15);place(aim)
   aim.classList.toggle('close',ranged.root.position.distanceTo(origin)<1.85)
  }
  if(!drive&&action&&delay<=0){
   queued=''
   shoot=action==='KeyG'
   note(shoot?700:184,shoot?.15:.19,.13,'triangle',.17)
   delay=shoot?.31:.41
   pose=delay
   const victim=shoot?ranged:target(true)
   heading=dog.rotation.y
   if(victim){
    end.copy(victim.root.position);end.y=1.14
    heading=Math.atan2(origin.x-end.x,origin.z-end.z)
    people.knock(victim,heading+Math.PI,shoot?2.1:1.55)
    report()
    impact.textContent=shoot?'POW!':'WHAM!'
    hitTime=.42
   }else{
    if(shoot)heading=Math.atan2(C.position.x-origin.x,C.position.z-origin.z)
    const dx=-Math.sin(heading),dz=-Math.cos(heading),d=trace(dx,dz,25)
    end.set(origin.x+dx*d,.87,origin.z+dz*d)
    if(shoot&&d<25&&shootVehicle(end.x,end.z)){
     impact.textContent='CLANG!';hitTime=.35;report()
    }
   }
  }
  impact.hidden=hitTime<=0||!project(end,2.1+(.42-hitTime)*1.6)
  if(!impact.hidden)place(impact)
  gun.visible=shoot&&pose>0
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
 return {update,press,clear}
}
