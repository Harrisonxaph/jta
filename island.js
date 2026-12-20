import {region} from './beyond.js'
import {causeway} from './airport.js'
import {MeshBasicMaterial,MeshPhongMaterial,InstancedMesh,BoxGeometry,Object3D,Color} from 'three'
import {districts,eastDistrict} from './districts.js'
import {harbor} from './harbor.js'

export const bridges=[-100,0,100]
export function outside(x,z,r){
 if(x>856-r)return x<944+r?Math.abs(z)>5.7-r:x>1356-r||Math.abs(z)>156-r
 if(z<=-206-r)return x< -8+r||x>356-r||z< -306+r
 if(z<-106+r&&x<106)return Math.abs(x-causeway(z))>6.26-r
 if(z<-156+r&&x>106)return Math.abs(x-350)>5.8-r
 if(x<=106-r)return x<(Math.abs(z)+r<3.38?-45:-8)+r||Math.abs(z)>106-r
 if(x>=144+r)return x>856-r||Math.abs(z)>156-r
 return !bridges.some(center=>Math.abs(center-z)<5.9-r)
}
export function district(x,z){
 if(x>856)return x<944?'Eastport Bridge':region(x,z)[0]
 if(z<=-206)return z<-271?'Runway 09':x<142?'Hangar Row':'Barkside International'
 if(z<-106&&x<106)return 'Gull Causeway'
 if(z<-156&&x>=106)return 'Airport Express'
 if(x<106)return ''
 if(x<144)return z<-50?'North Span':z>50?'Freight Bridge':'Sunset Bridge'
 if(x>=556)return eastDistrict(x,z)
 if(x>=356)return x>540?'Skyline Quay':z< -54?'North Heights':z>54?'Sunset Gardens':'Downtown'
 if(z<-100)return 'Coconut Heights'
 if(z>100)return 'Container Port'
 if(x<200)return z<0?'Wonder Pier':'Yacht Club'
 if(x>300)return 'Pacific Highway'
 if(z<-50)return 'Studio Row'
 if(z>50)return 'Motor Mile'
 return x>250?'Exchange Square':'Neon Strip'
}
export function island({S,G,box,ball,cyl,rod,group,sign,batch,blocks,palm,white,stone,dark,gold,glass,red,P,colors,rand}){
 const neon=new MeshBasicMaterial({color:0xff4782})
 const bulb=new MeshBasicMaterial({color:0xffed78})
 const asphalt=0x485267
 box(G,asphalt,250,-.34,0,212,.68,312)
 for(const z of bridges){
  box(G,asphalt,127,-.19,z,42,.38,12)
  for(const i of [-1,1]){
   box(G,white,126,.56,z+6*i,42,.25,.29)
   for(let x=106;x<=146;x+=2)box(G,dark,x,.35,z+6*i,.11,.87,.13)
   const paint=z?white:0xf5573f
   for(const x of [114,136]){
    box(G,paint,x,6,z+6*i,.87,13,.83)
    for(let k=-2;k<=2;k++)rod(G,paint,[x,11.8,z+6*i],[x+k*4,.6,z+6*i],.074)
   }
  }
  for(const x of [114,136])box(G,z?white:0xf5573f,x,10,z,.86,1.35,12.7)
  sign(G,z===0?'SUNSET BAY':z>0?'FREIGHT':'NORTH',113.53,10,z,9,1.12,'white','#173448',-P/2)
  for(let x=107;x<145;x+=5)box(G,gold,x,.023,z,2.4,.01,.15)
 }
 for(let i of [-1,1]){
  const spans=i<0?[[244,200]]:[[145.75,3.5],[254.25,203.5]]
  for(const [x,w] of spans){
   box(G,stone,x,.1,i*156,w,.26,1)
   box(G,white,x,.78,i*156,w,.26,.26)
  }
 }

 for(let z=-150;z<=150;z+=50){
  for(let x=157;x<350;x+=5)if(x%50>5&&x%50<45)box(G,white,x,.023,z,2.7,.01,.12)
  for(let x=150;x<=350;x+=50){
   if(z<150)for(let k=8;k<45;k+=5)box(G,gold,x,.023,z+k,.14,.01,2.65)
   for(let k=-4;k<=4;k++)if(x<350)box(G,white,x+7,.024,z+k,2.15,.01,.49)
  }
 }
 for(let z=-154;z<156;z+=4)if(bridges.every(b=>Math.abs(z-b)>7))box(G,stone,144,.29,z,.5,.72,3.98)
 // Keep the original PRNG sequence for the buildings after removing water strips.
 for(let k=0;k<520*3;k++)rand()
 batch(G)
 function lot(x,z,w,d){blocks.push([x,z,w/2,d/2])}
 function tower(x,z,w,d,h,c,label){
  lot(x,z,w,d)
  box(G,c,x,h/2,z,w,h,d)
  const trim=h>20?0xb5e1ed:white
  for(let y=2;y<h-1;y+=3){
   box(G,glass,x,y,z,w+.14,1.88,d+.14)
   box(G,trim,x,y+1,z,w+.43,.21,d+.43)
  }
  for(let i of [-1,1])for(let j of [-1,1])box(G,trim,x+i*w*.48,h/2,z+j*d*.48,.86,h,.84)
  box(G,trim,x,h,z,w+.55,.48,d+.55)
  box(G,dark,x,h+.64,z,w*.55,1.2,d*.6)
  if(label){
   for(const i of [-1,1]){
    box(G,neon,x,4.14,z+i*(d/2+.63),w+.2,.24,1.75)
    sign(G,label,x,5.4,z+i*(d/2+.26),w*.85,2.02,'#fff1c6','#29355c',i<0?P:0)
   }
  }
 }
 for(let x=175;x<=325;x+=50)for(let z=-125;z<=125;z+=50){
  const n=(x-175)/50
  box(G,z===-125?0x83b860:stone,x,.018,z,39,.2,39)
  if(z===125){
   for(let j=-1;j<=1;j++){
    lot(x+j*12,z,6,30)
    for(let i=-1;i<=1;i++)for(let y=0;y<1+((i+j+n+4)%3);y++){
     const a=x+j*12,b=z+i*10,h=1.61+y*3
     box(G,[red,glass,gold,0x337070][(i+j+y+n+4)%4],a,h,b,6,2.94,9.72)
     for(let k=-2;k<=2;k++)box(G,dark,a+k*1.17,h,b+4.9,.09,2.85,.1)
    }
   }
   box(G,gold,x,16,z,2,32,2)
   box(G,gold,x,31,z+9,2,1.6,53)
   rod(G,dark,[x,36,z],[x,31,z+32],.15)
   box(G,dark,x,35,z,1,6,1)
   box(G,gold,x,21,z+31,.22,19,.22)
   box(G,dark,x,11,z+31,1,.8,1)
  }else if(z===-125){
   for(const i of [-1,1])for(const j of [-1,1]){
    const a=x+i*10,b=z+j*10
    tower(a,b,13,12,6,colors[n+1])
    cyl(G,0xae4a39,a,7,b,10.6,2.7,1,4).rotation.y=P/4
    box(G,0x27cede,a,.17,b-j*7.8,11,.12,3)
   }
   palm(x,z-16,6)
  }else if(x===175&&z===-25){
   lot(x,z,10,34)
   box(G,0xf56b56,x,1,z,10,2,34)
   for(const i of [-1,1])for(const j of [-1,1])rod(G,white,[x+i*4,.2,z+j*13],[x+i*1.5,17,z],.41)
   sign(G,'WONDER PIER',x-5.1,1.4,z,15,1.9,'white','#c02654',-P/2)
  }else if(x===175&&z===25){
   tower(x,z,22,22,9,white,'YACHT CLUB')
   for(const i of [-1,1])for(const j of [-1,1])palm(x+i*15,z+j*15,7)
  }else if(z===75){
   tower(x,z+7,34,18,8,[0xff855e,0x506491,white,red][n],['CUSTOMS','TURBO','REPAIRS','CAR WASH'][n])
   for(let j=-1;j<=1;j++){
    box(G,dark,x+j*10,1.98,z-2.26,8,3.88,.17)
    for(let i=0;i<5;i++)box(G,0x6690a0,x+j*10,.55+i*.68,z-2.37,7.8,.11,.09)
   }
   for(let i=-3;i<=3;i++)box(G,white,x+i*4,.13,z-13,.14,.02,8)
  }else if(z===-75){
   tower(x,z,33,26,12,colors[n],['ARCADE','SUNSET FILMS','RADIO 88','BAY STUDIOS'][n])
   box(G,neon,x,12,z,34,.5,27)
   for(let i=-2;i<=2;i++)box(G,bulb,x+i*6,7,z+13.3,.27,9,.23)
  }else{
   const h=21+3*Math.floor(rand()*10)
   tower(x,z,29,30,h,colors[n],['PALACE','CASINO','BAY BANK','GRAND'][n])
   tower(x,z,19,19,h+9,glass)
   cyl(G,white,x,h+14,z,.31,11)
   ball(G,neon,x,h+20,z,.61)
   for(const i of [-1,1])box(G,neon,x+i*14.75,h/2,z, .35,h,.61)
  }
  batch(G)
 }
 // Export yard between the cargo stacks.
 for(const i of [-1,1]){
  box(G,gold,200+i*4,.051,124,.18,.04,13)
  box(G,white,200,.051,124+i*6.4,8,.04,.14)
  box(G,dark,200+i*6,3,118,.19,6,.22)
 }
 box(G,dark,200,6,118,12.4,1.66,.25)
 for(const i of [-1,1])sign(G,'BAY EXPORTS',200,6,118+i*.135,10,1.49,'#ffde48','#192638',i<0?P:0)
 batch(G)
 const east=districts({S,G,box,cyl,rod,group,sign,batch,blocks,palm,white,stone,dark,gold,glass,red})
 const steamer=harbor({S,group,box,cyl,sign,batch,white,dark,gold,glass})
 const wheel=group(S,175,17,-25)
 const count=16
 for(let i=0;i<count;i++){
  const a=i*P/8,b=a+P/8,y=14*Math.sin(a),z=14*Math.cos(a)
  rod(wheel,white,[0,0,0],[0,y,z],.087)
  rod(wheel,i%2?neon:bulb,[0,y,z],[0,14*Math.sin(b),14*Math.cos(b)],.29)
 }
 batch(wheel,true)
 // The cabins stay upright. Instance their windows separately for night lighting.
 const cabins=group(S,175,17,-25)
 const seats=new InstancedMesh(new BoxGeometry(3,1.18,1.83),new MeshPhongMaterial(),count)
 const pane=box(cabins,glass,0,0,0,2.76,.81,1.72)
 const windows=new InstancedMesh(pane.geometry,pane.material,count)
 cabins.clear();cabins.add(seats,windows)
 const node=new Object3D()
 for(let i=0;i<count;i++)seats.setColorAt(i,new Color(colors[i%6]))
 for(const row of [seats,windows])row.castShadow=row.receiveShadow=true
 return t=>{
  steamer(t);east(t)
  wheel.rotation.x=t*.18
  for(let i=0;i<count;i++){
   const angle=i*P/8-wheel.rotation.x
   node.position.set(0,14*Math.sin(angle)-1.3,14*Math.cos(angle))
   node.updateMatrix();seats.setMatrixAt(i,node.matrix)
   node.position.y+=.91
   node.updateMatrix();windows.setMatrixAt(i,node.matrix)
  }
  seats.instanceMatrix.needsUpdate=windows.instanceMatrix.needsUpdate=true
 }
}
