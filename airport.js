import {MeshBasicMaterial} from 'three'
export function causeway(z){
 const t=Math.max(0,Math.min(1,(-z-106)/100))
 return 17*Math.sin(Math.PI*t)**2
}
export function airport({G,S,box,cyl,ball,rod,group,batch,blocks,sign,white,red,dark,glass,gold,stone,palm,P}){
 const asphalt=0x505568
 const edge=new MeshBasicMaterial({color:0x5deaff})
 const signal=new MeshBasicMaterial({color:0xff4438})
 box(G,asphalt,174,-.3,-256,364,.6,100)
 for(let z=-106;z>-206;z-=2){
  const x=causeway(z-1),h=Math.atan2(causeway(z)-causeway(z-2),2)
  box(G,asphalt,x,-.21,z-1,13,.4,2.1)
  box(G,white,x,.023,z-1,.16,.012,1.35).rotation.y=h
  for(const i of [-1,1]){
   const a=x+i*6.48
   box(G,stone,a,.32,z-1,.36,.83,2.36).rotation.y=h
   if(z%6===0)box(G,edge,a,.78,z-1,.24,.14,.53)
  }
 }
 box(G,asphalt,350,-.21,-181,12,.42,50)
 for(const i of [-1,1]){
  box(G,stone,350+6*i,.32,-181,.37,.79,50)
  for(let z=-160;z>=-202;z-=5)box(G,edge,350+6*i,.78,z,.3,.19,.61)
 }
 // Runway, parallel taxiway, approach lights and barriers.
 box(G,0x35384a,174,.006,-286,356,.015,28)
 for(let i of [-1,1]){
  box(G,white,174,.029,-286+13*i,350,.01,.23)
  for(let x=0;x<=350;x+=5){
   box(G,x<25||x>325?signal:edge,x,.14,-286+13*i,.33,.23,.33)
   if(x%10===0)box(G,white,x,.028,-286,5,.018,.35)
   if(x%10===0)box(G,gold,x,.023,-216,5,.01,.15)
  }
  for(let j=0;j<7;j++){
   box(G,white,16,.035,-286+i*(2+j*1.52),16,.013,.78)
   box(G,white,332,.035,-286+i*(2+j*1.52),16,.013,.78)
  }
 }
 box(G,stone,174,.43,-306,364,1,1)
 box(G,stone,174,.43,-206,332,1,1)
 box(G,stone,356,.43,-256,1,1,100)
 box(G,stone,-8,.43,-263.75,1,1,84.5)
 box(G,stone,-8,.43,-211.25,1,1,10.5)
 for(let x=10;x<345;x+=20)palm(x,-208,5)
 function block(x,z,w,d){blocks.push([x,z,w/2,d/2])}
 for(let i=0;i<3;i++){
  const x=35+i*42
  block(x,-247,34,32)
  box(G,0x94afc2,x,6,-247,34,12,32)
  box(G,glass,x,5,-263,28,10,.4)
  for(let j=-2;j<=2;j++)box(G,dark,x+j*6,5,-263.24,.19,10,.16)
  for(const j of [-1,1])box(G,white,x+j*8.6,14,-247,18.3,.51,33).rotation.z=-j*.23
  sign(G,'HANGAR 0'+(i+1),x,8,-230.91,17,3,'#f8f6df','#173650')
  for(let j=-1;j<=1;j++)box(G,white,x+j*6,.024,-226,.19,.018,7)
 }
 for(let x of [154,299]){
  block(x,-247,10,10)
  cyl(G,white,x,12,-247,4,24,2.6)
  cyl(G,glass,x,25,-247,5.4,4,6.6,10)
  cyl(G,dark,x,27.1,-247,7,.55,7,10)
  cyl(G,white,x,30,-247,.19,6)
  ball(G,signal,x,33,-247,.61)
 }
 block(223,-244,98,25)
 box(G,glass,223,6,-244,98,12,25)
 for(let x=175;x<=272;x+=6)box(G,white,x,6,-244,.33,12,25.5)
 box(G,white,223,12,-244,102,1,29)
 box(G,stone,223,4,-231,101,.48,6)
 sign(G,'BARKSIDE INTERNATIONAL',223,8.35,-231.36,62,4.1,'#ffec80','#14293e')
 for(const x of [318,328,338]){
  block(x,-247,7,7)
  cyl(G,white,x,5,-247,4.3,10)
  cyl(G,red,x,8,-247,4.35,1.45)
 }
 batch(G)
 function jet(x,z,paint){
  const g=group(S,x,0,z)
  ball(g,white,0,2.8,0,12.5,1.64,1.63)
  ball(g,glass,10.38,3.38,0,1.49,.62,1.22)
  for(let i of [-1,1]){
   box(g,white,-1.7,2.6,5*i,4,.34,11).rotation.y=-i*.29
   box(g,paint,-9,3.26,i*2.9,2,.26,6).rotation.y=-i*.32
   cyl(g,paint,.4,1.9,4.7*i,.94,3.7).rotation.z=P/2
   cyl(g,dark,2.25,1.9,4.7*i,.73,.11).rotation.z=P/2
   for(let j=-6;j<=7;j+=1.3)box(g,glass,j,3.3,i*(1.56-.004*j*j),.59,.48,.19)
   cyl(g,dark,-2,.54,1.37*i,.56,.47).rotation.x=P/2
  }
  box(g,paint,-9,5,0,3.15,5.6,.34).rotation.z=.34
  cyl(g,dark,8,.55,0,.56,.5).rotation.x=P/2
  batch(g,true)
  return g
 }
 jet(195,-263,0x18aeb1);jet(252,-263,red)
 for(const x of [195,252])block(x,-263,24,15)
 const flying=jet(0,-286,gold)
 return t=>{
  const x=(t*33)%780-200
  flying.position.set(x,Math.max(0,Math.abs(x-170)-96)*.23,-286)
  flying.rotation.z=x>266?.18:x<74?-.08:0
 }
}
