import {flight} from './flight.js'
const {sin,cos,atan2,hypot,min,max,PI,exp}=Math
export const strip=[32,-286]
export function airfield(options){
 const heli=flight(options)
 const {S,group,box,ball,cyl,dog,white,dark,gold,jobs,vehicles,car}=options
 const plane=group(S),p=plane.position,red=0xe93827
 ball(plane,red,0,1.14,0,.79,.76,3.8)
 ball(plane,0x195478,0,1.67,-.41,.7,.73,1.45)
 box(plane,white,0,1.25,0,10.6,.19,1.6,.08)
 box(plane,white,0,1.48,3.16,4.2,.15,.87)
 box(plane,red,0,2,3.25,.17,1.8,1).rotation.x=.32
 const prop=group(plane,0,1.15,-3.69)
 for(const i of [-1,1]){
  box(prop,dark,0,i*.53,0,.13,.98,.11)
  box(prop,gold,0,i*.97,0,.14,.12,.12)
  box(plane,red,i*4.74,1.25,0,1.15,.22,1.61)
  box(plane,dark,i*.91,.72,-.44,.09,.9,.13)
  cyl(plane,dark,i*.91,.33,-.44,.29,.2).rotation.z=PI/2
 }
 ball(plane,gold,0,1.15,-3.75,.26)
 let mode='',speed=0,stage=0
 function park(){
  plane.rotation.set(0,-PI/2,0,'YXZ')
  p.set(strip[0],0,strip[1]);mode='';speed=0
 }
 park()
 const ready=()=>!mode&&!heli.active&&dog.position.distanceTo(p)<5.9
 function board(){
  if(!ready())return heli.board()
  plane.add(dog);dog.position.set(0,2,-.55);dog.rotation.y=0
  mode='launch';jobs.toast('Skylark · Steer to bank · Tap return to land')
 }
 function land(){
  if(!mode)return heli.land()
  if(mode==='launch')return
  if(mode==='return'){if(!stage)mode='fly';return}
  mode='return';stage=0
 }
 function update(dt,f,s,cam,t){
  if(!mode)return heli.update(dt,f,s,cam,t)
  prop.rotation.z+=dt*42
  if(mode==='launch'){
   speed=min(59,speed+dt*13)
   p.x+=dt*speed;p.y=min(76,max(0,(p.x-97)*.4))
   plane.rotation.x=p.x>89?.24:0
   if(p.y===76)mode='fly'
   return
  }
  if(mode==='return'){
   // Fly to final approach at cruise altitude, then descend along the runway.
   const [x,y,z]=[[335,76,-286],[267,61,-286],[114,0,-286],[32,0,-286]][stage]
   const dx=x-p.x,dz=z-p.z,dist=hypot(dx,dz)
   const step=min(1,dt*(stage===3?max(6,dist*.77):54)/max(.01,dist))
   p.x+=dx*step;p.z+=dz*step;p.y+=(y-p.y)*step
   const diff=atan2(-dx,-dz)-plane.rotation.y
   plane.rotation.y+=atan2(sin(diff),cos(diff))*(1-exp(-dt*5))
   plane.rotation.z*=exp(-dt*5);plane.rotation.x=stage===2?-.13:0
   if(step===1&&++stage===4){
    S.add(dog);park();dog.position.set(p.x,0,p.z+6)
    for(const offset of [6,-6,9,-9,11,-11]){
     if(!vehicles.hit(p.x,p.z+offset,.45)&&hypot(car.position.x-p.x,car.position.z-p.z-offset)>3){
      dog.position.set(p.x,0,p.z+offset);break
     }
    }
    jobs.toast('Runway 09 · Landed')
   }
   return
  }
  speed+=(60+f*16-speed)*(1-exp(-dt*2))
  const edge=p.x<0||p.x>1350||p.z< -312||p.z>155
  const diff=atan2(p.x-640,p.z+72)-plane.rotation.y
  const bank=edge?max(-1,min(1,atan2(sin(diff),cos(diff))*2)):s
  plane.rotation.z+=(bank*.71-plane.rotation.z)*(1-exp(-dt*4))
  plane.rotation.x*=exp(-dt*4);plane.rotation.y+=plane.rotation.z*dt*1.65
  p.x-=sin(plane.rotation.y)*speed*dt;p.z-=cos(plane.rotation.y)*speed*dt
 }
 function draw(m){
  heli.draw(m)
  m.save();m.fillStyle='#be2338';m.beginPath();m.arc(p.x,p.z,7,0,7);m.fill()
  m.textAlign='center';m.font='bold 11px sans-serif';m.fillStyle='white';m.fillText('✈',p.x,p.z+3);m.restore()
 }
 return {board,land,draw,update,ready:()=>ready()||heli.ready(),reset(){if(mode)S.add(dog);park();heli.reset()},
  get plane(){return !!mode||ready()},get craft(){return mode?plane:heli.craft},get active(){return !!mode||heli.active},
  get label(){return !mode?heli.label:mode==='return'?(stage?'Landing':'Cancel return'):mode==='launch'?'Taking off':'Return to airport'}}
}
