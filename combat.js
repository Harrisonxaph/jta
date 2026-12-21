import {weapons,weaponModel} from './arsenal.js'
import {Vector3,MeshBasicMaterial} from 'three'

const none=[]
export function combat({arms,S,C,dog,body,legs,car,shootVehicle=()=>false,explode=()=>{},marks=()=>none,strike=()=>{},report=()=>{},note=()=>{},people,blocked,group,box,ball,$}){
 const gun=group(body,.36,.78,-.18)
 const models=weapons.map((_,i)=>weaponModel(gun,i,{group,box}))
 let fired=0,locked=null,current=null
 const glow=new MeshBasicMaterial({color:0xffe252})
 const flash=ball(gun,glow,0,0,-.52,.14,.14,.23)
 const tracer=box(S,glow,0,0,0,.036,.036,1)
 const glove=group(legs[0],0,-.41,-.04)
 ball(glove,0xe12029,0,0,0,.186,.19,.19)
 box(glove,0xffcf33,0,.14,0,.26,.1,.26,.035)
 const aim=$('aim'),impact=$('impact'),origin=new Vector3()
 // A cannon round in flight. Only one is ever in the air.
 const shell=ball(S,new MeshBasicMaterial({color:0xcfe83a}),0,0,0,.34),flight={from:new Vector3(),to:new Vector3(),t:0,time:0}
 shell.visible=false
 const point=new Vector3(),local=new Vector3(),end=new Vector3(),start=new Vector3()
 let queued='',delay=0,pose=0,shoot=false,hitTime=0,heading=0,seated=false
 function clear(){queued='';pose=delay=hitTime=0}
 function press(code){if(code==='KeyF'||code==='KeyG')queued=code}
 function obstruction(x,z){
  if(seated)return blocked(x,z,.04)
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
  // Marked vehicles can be shot like anyone else, but never punched.
  // A drill is a set of practice targets: while it runs, bystanders are out of the sights.
  const extra=melee?none:marks(),crowd=extra.drill?none:people.crowd
  for(let i=0;i<crowd.length+extra.length;i++){
   const w=i<crowd.length?crowd[i]:extra[i-crowd.length]
   if(w.down||w.defeated||w.inside)continue
   const p=w.root.position,x=p.x-origin.x,z=p.z-origin.z,d=Math.hypot(x,z)
   if(d>(melee?1.85:range)||d<.001)continue
   if(cone!==undefined&&(-x*Math.sin(cone)-z*Math.cos(cone))/d<.9)continue
   if(!project(p,1.15)&&!melee)continue
   const cost=(melee?d:d*.045+Math.abs(point.x)+.25*Math.abs(point.y))-(w.rival?1:w.vehicle?1.5:0)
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
 function launch(){
  flight.from.set(origin.x,1.1,origin.z);flight.to.copy(end);flight.to.y=.4
  flight.time=Math.max(.2,flight.from.distanceTo(flight.to)/36);flight.t=0;shell.visible=true
 }
 function fly(dt){
  if(!shell.visible)return
  const u=Math.min(1,(flight.t+=dt)/flight.time)
  shell.position.lerpVectors(flight.from,flight.to,u)
  shell.position.y+=Math.sin(u*Math.PI)*(1+flight.time*2.4)
  if(u>=1){shell.visible=false;explode(flight.to.x,flight.to.z,weapons[4].blast)}
 }
 // wheels is true in a car or on a bike, where the sidearm and SMG still fire.
 function update(dt,drive,keys,wheels=false){
  seated=drive&&wheels
  origin.copy(seated?car.position:dog.position)
  if(drive&&!seated)clear()
  $('ui').classList.toggle('driving',drive)
  delay-=dt;pose-=dt;hitTime-=dt
  fly(dt)
  const action=seated?queued==='KeyG'||keys.KeyG?'KeyG':'':queued||(keys.KeyF?'KeyF':keys.KeyG?'KeyG':'')
  const slot=arms?.slot??0,carried=seated&&slot>1?0:slot
  const ranged=drive&&!seated?null:target(false,seated?Math.min(22,weapons[carried].range):weapons[carried].range)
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
  if((!drive||seated)&&action&&delay<=0){
   queued=''
   shoot=action==='KeyG'
   if(shoot)fired=carried===slot?arms?.fire()??0:0
   const weapon=weapons[fired]
   note(shoot?weapon.hz:184,shoot?.15:.19,.13,'triangle',.17)
   delay=shoot?weapon.delay:.41
   pose=shoot?.31:delay
   const victim=shoot?ranged:target(true)
   heading=seated?car.rotation.y:dog.rotation.y
   if(shoot&&weapon.blast){
    if(victim){
     end.copy(victim.root.position)
     heading=Math.atan2(origin.x-end.x,origin.z-end.z)
    }else{
     heading=Math.atan2(C.position.x-origin.x,C.position.z-origin.z)
     const dx=-Math.sin(heading),dz=-Math.cos(heading),d=trace(dx,dz,weapon.range)
     end.set(origin.x+dx*d,0,origin.z+dz*d)
    }
    launch()
   }else if(victim){
    end.copy(victim.root.position);end.y=1.14
    heading=Math.atan2(origin.x-end.x,origin.z-end.z)
    // A strike that answers 'quiet' is target practice, not a crime.
    const quiet=victim.vehicle&&strike(victim,'shot')==='quiet'
    if(!victim.vehicle)people.knock(victim,heading+Math.PI,shoot?weapon.kick:1.55)
    if(shoot&&fired===2)for(let i=0;i<2;i++){
     const extra=target(false,weapon.range,heading)
     if(!extra||extra.vehicle)break
     people.knock(extra,heading+Math.PI,weapon.kick)
    }
    if(!quiet)report()
    impact.textContent=victim.vehicle?victim.ping||'CLANG!':shoot?'POW!':'WHAM!'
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
  flash.visible=tracer.visible=gun.visible&&pose>.18&&!(shoot&&weapons[fired].blast)
  body.rotation.x=0
  if(seated){
   // A drive-by shows only the tracer, from the window to the target.
   tracer.visible=shoot&&pose>.18
   if(tracer.visible){
    start.set(origin.x,1.2,origin.z)
    tracer.position.lerpVectors(start,end,.5)
    tracer.scale.z=start.distanceTo(end)
    tracer.lookAt(end)
   }
  }else if(pose>0){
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
