import {Vector3,MeshBasicMaterial} from 'three'
export const railStops=['Surfside','Neon Strip','Downtown','Lucky Star','Windmill'].map((name,i)=>({name,x:25+i*200,z:5.1}))
// Trains circulate on opposite tracks. A full return trip lasts 96 seconds.
export function timetable(t){
 const leg=Math.floor(t/12)%8,dir=leg<4?1:-1,i=leg<4?leg:8-leg
 const u=Math.min(1,Math.max(0,(t%12-5)/7))
 return {i,dir,x:railStops[i].x+dir*200*u*u*(3-2*u),z:dir*1.52,open:t%12<5,left:12-t%12}
}
export function railway({S,C,dog,group,box,cyl,sign,batch,white,dark,gold,glass}){
 const steel=0x465573,mint=0x00bfa9,porcelain=0xfff0d1
 const beam=group(S),light=new MeshBasicMaterial({color:0x73ffe1})
 for(let i=0;i<34;i++){
  const x=12.5+i*25
  box(beam,steel,x,13.6,0,25,.66,5.75)
  for(const side of [-1,1]){
   box(beam,porcelain,x,13.69,2.88*side,25,.49,.11)
   for(const gauge of [-.68,.68])box(beam,dark,x,14,side*1.52+gauge,25,.17,.095)
  }
  if(!(x>106&&x<144)){
   box(beam,steel,x,12.84,0,1.4,.74,11.8)
   for(const side of [-1,1]){
    box(beam,0x8996a9,x,6.27,5.23*side,.85,12.54,.79)
    box(beam,mint,x,2,5.23*side,.87,.3,.81)
   }
  }
 }
 for(const {x,z,name} of railStops){
  box(beam,porcelain,x,14.06,4.2,21,.57,2.9)
  box(beam,mint,x,17.74,4.2,20,.32,3.54)
  for(const k of [-8,-4,4,8])box(beam,steel,x+k,16,5.44,.2,3.3,.2)
  box(beam,steel,x,7,z+1.1,3.6,14,1.48)
  box(beam,glass,x,1.62,z+.29,2.61,3.24,.15)
  box(beam,light,x,1.62,z+.19,.07,3.24,.08)
  for(let i=-1;i<=1;i+=2)box(beam,light,x+1.42*i,1.62,z+.19,.1,3.24,.15)
  box(beam,mint,x,3.84,z,5.21,1.08,.59)
  sign(beam,'M   '+name.toUpperCase(),x,3.84,z-.31,5,.88,'white','#007c79',Math.PI)
  sign(beam,name.toUpperCase(),x,16.75,3.2,5.35,1,'white','#007c79',Math.PI)
  box(beam,light,x,.145,z-.75,3,.04,1.4)
 }
 batch(beam)
 const trains=Array.from({length:4},(_,j)=>{
  const g=group(S),paint=j%2?0xf36148:mint
  for(const dx of [-7,0,7]){
   box(g,steel,dx,.25,0,5.8,.46,1.83)
   box(g,porcelain,dx,.87,0,6.83,.93,2.32,.19)
   box(g,paint,dx,.75,0,6.84,.39,2.35)
   if(dx){
    box(g,glass,dx,1.94,0,6.61,1.34,2.19,.18)
    box(g,paint,dx,2.66,0,6.81,.27,2.38,.13)
    for(const k of [-2,-1,0,1,2])box(g,porcelain,dx+k*1.24,1.95,0,.11,1.33,2.21)
    for(const side of [-1,1])box(g,light,dx+Math.sign(dx)*3.42,.97,side*.73,.06,.24,.42)
   }else{
    for(const side of [-1,1]){
     box(g,steel,0,2.01,side*1.11,6.9,.08,.08)
     for(const k of [-3,-1.5,0,1.5,3])box(g,steel,k,1.67,side*1.11,.07,.68,.07)
    }
   }
  }
  batch(g,true)
  return {g,...timetable(j*24)}
 })
 let clock=0,ride=null,requested=false
 function near(p){return railStops.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<3.15)}
 function tick(dt){
  clock+=dt
  trains.forEach((train,j)=>{
   Object.assign(train,timetable(clock+j*24))
   train.g.position.set(train.x,14.1,train.z)
  })
  if(ride){
   dog.position.set(ride.x,15.46,ride.z)
   if(requested&&ride.open)leave()
  }
 }
 function leave(){
  const s=railStops[ride.i]
  dog.position.set(s.x,0,s.z-.75);dog.rotation.y=0
  ride=null;requested=false;C.position.set(0,0,0)
 }
 function use(){
  if(ride){if(ride.open)leave();else requested=!requested;return}
  const stop=near(dog.position)
  if(!stop)return
  ride=trains.find(t=>t.open&&railStops[t.i]===stop)
  if(ride){dog.rotation.y=-ride.dir*Math.PI/2;tick(0)}
 }
 function label(p){
  if(ride)return ride.open?'Exit · '+railStops[ride.i].name:(requested?'Stopping · ':'Stop at ')+railStops[ride.i+ride.dir].name
  const stop=near(p),i=railStops.indexOf(stop)
  if(i<0)return ''
  const train=trains.find(t=>t.open&&t.i===i)
  if(train)return 'Board · '+railStops[i+train.dir].name
  return 'Metro · '+Math.ceil(((i%2)*12+24-clock%24)%24)+'s'
 }
 function camera(orbit){
  const focus=dog.position.clone().add(new Vector3(0,.65,0))
  const a=orbit-ride.dir*.38
  C.position.copy(focus).add(new Vector3(Math.sin(a)*8,3.6,Math.cos(a)*8))
  C.lookAt(focus)
 }
 function draw(m){
  m.save();m.fillStyle='#007c79';m.fillRect(25,-.68,800,1.36)
  m.font='bold 8px sans-serif';m.textAlign='center'
  for(const s of railStops){
   m.fillStyle='#007c79';m.fillRect(s.x-5,0,10,10)
   m.fillStyle='white';m.fillText('M',s.x,8)
  }
  for(const t of trains){m.fillStyle='#ff614a';m.fillRect(t.x-4,t.z-1.6,8,3.2)}
  m.restore()
 }
 tick(0)
 return {tick,near,label,use,camera,draw,get active(){return !!ride}}
}
