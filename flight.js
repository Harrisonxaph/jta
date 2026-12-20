import {MeshBasicMaterial,Vector3} from 'three'
const {abs,sin,cos,min,max,hypot,PI}=Math
export function flight({S,dog,car,vehicles,group,box,cyl,ball,rod,sign,blocked,jobs,white,dark,gold}){
 const craft=group(S,-39,.19,0),p=craft.position
 const paint=0xff592b
 cyl(S,dark,-39,.064,0,6,.22,6,36)
 cyl(S,white,-39,.18,0,5,.02,5,36)
 cyl(S,dark,-39,.194,0,4.7,.015,4.7,36)
 for(const i of [-1,1])box(S,white,-39+i*1.35,.206,0,.62,.01,4.5)
 box(S,white,-39,.206,0,3,.01,.58)
 ball(craft,paint,0,1.22,0,1.26,.83,2)
 ball(craft,0x235378,0,1.76,.41,1.09,.77,1.34)
 ball(craft,new MeshBasicMaterial({color:0x84e8fa,transparent:true,opacity:.27}),0,1.64,-.83,1.13,1.03,1.27)
 box(craft,dark,0,2.52,.04,1.37,.19,1.9,.09)
 rod(craft,paint,[0,1.5,1.12],[0,2.06,5.9],.57,.14)
 box(craft,white,0,2.43,5.72,.21,1.68,.7).rotation.x=.29
 box(craft,dark,0,2.05,5,2.9,.15,.52)
 const rotor=group(craft,0,3,.05),rear=group(craft,.22,2.38,5.88)
 cyl(craft,dark,0,2.74,.05,.1,.56)
 for(const i of [-1,1]){
  box(craft,dark,i*.99,.129,0,.148,.154,3.8)
  for(const k of [-1,1])rod(craft,white,[i*.99,.145,k],[i*.69,1,k],.069)
  box(rotor,dark,i*2.7,0,0,5.4,.067,.25)
  box(rotor,gold,i*5.25,0,0,.37,.09,.26)
  box(rear,dark,0,i*.49,0,.08,.95,.129)
 }
 sign(craft,'BAY AIR',0,1.46,1.986,1.17,.31,'white','#16283e')
 let mode='parked',vx=0,vz=0,base=.19
 const up=new Vector3(0,1,0)
 function ready(){return mode==='parked'&&dog.position.distanceTo(p)<4.4}
 function pier(){return hypot(p.x+39,p.z)<2.78}
 function safe(){
  return pier()||(!blocked(p.x,p.z,2.55)&&!vehicles.hit(p.x,p.z,2.6)&&car.position.distanceTo(new Vector3(p.x,0,p.z))>5)
 }
 function board(){
  craft.rotation.y=-PI/2;craft.add(dog);dog.position.set(0,1.18,-.99);dog.rotation.y=0
  mode='rise';jobs.toast('Bay Air · Move to fly, release to hover')
 }
 function land(){
  if(mode==='land'){mode='rise';return}
  if(!safe()){jobs.toast('Find a clear road or runway');return}
  base=pier()?.21:.03;mode='land';vx=vz=0
 }
 function reset(){
  if(mode!=='parked')S.add(dog)
  mode='parked';vx=vz=0;base=.19
  craft.rotation.set(0,0,0);p.set(-39,base,0)
 }
 function update(dt,f,s,cam,t){
  if(mode==='parked')return
  rotor.rotation.y+=dt*31;rear.rotation.x+=dt*43
  if(mode==='land'){
   craft.rotation.x=0; p.y=max(base,p.y-dt*min(21,3+(p.y-base)*1.6))
   if(p.y<=base){
    if(!safe()){mode='rise';return}
    mode='parked';S.add(dog)
    dog.position.set(p.x+1.91,0,p.z)
    dog.rotation.y=craft.rotation.y
   }
   return
  }
  p.y=min(62+sin(t*2)*.48,p.y+dt*19)
  if(p.y<60)return
  mode='fly'
  const speed=42/max(1,hypot(s,f))
  const blend=1-Math.exp(-dt*5)
  vx+=((-sin(cam)*f-cos(cam)*s)*speed-vx)*blend
  vz+=((-cos(cam)*f+sin(cam)*s)*speed-vz)*blend
  p.x=max(-60,min(1380,p.x+vx*dt));p.z=max(-326,min(174,p.z+vz*dt))
  if(hypot(vx,vz)>1){
   const delta=Math.atan2(-vx,-vz)-craft.rotation.y
   craft.rotation.y+=Math.atan2(sin(delta),cos(delta))*blend
  }
  craft.rotation.order='YXZ'
  craft.rotation.x=-hypot(vx,vz)*.0042
 }
 function draw(m){
  m.save();m.fillStyle='#ff682a';m.beginPath();m.arc(p.x,p.z,6,0,7);m.fill()
  m.textAlign='center';m.font='bold 10px sans-serif';m.fillStyle='white';m.fillText('H',p.x,p.z+3.4);m.restore()
 }
 return {craft,draw,board,ready,land,reset,update,get active(){return mode!=='parked'},get label(){return mode==='land'?'Abort landing':safe()?'Land':'Find open ground'}}
}
