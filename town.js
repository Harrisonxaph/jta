export function town({footprints=[],G,box,cyl,ball,rod,group,sign,posts,blocks,palm,white,stone,dark,gold,glass,red,P,colors}){
 const green=0x70bd56,wood=0xb36a40
 function tree(x,z){
  posts.push([x,z]);cyl(G,wood,x,1.5,z,.23,3)
  cyl(G,0x297749,x,3,z,1.6,2,.77,8)
  cyl(G,0x58a640,x,4.2,z,1.3,1.7,.35,8)
 }
 function lot(x,z,w,d,c=stone){
  const plot=[x,z,w/2,d/2];plot.walkable=true;blocks.push(plot);box(G,c,x,.01,z,w+.6,.24,d+.6)
 }
 for(let i of [-1,1]){
  box(G,white,i<0?56:49,.55,i*106,i<0?99:114,.25,.3)
  for(let x=i<0?8:-7;x<=106;x+=4)box(G,wood,x,.4,i*106,.25,1.3,.25)
 }
 // Boardwalk and ferry landing
 for(let i=0;i<38;i++)box(G,i%2?0xb7774c:0xc98958,-9-i,.055,0,.98,.17,7)
 for(let j of [-1,1]){
  for(let i=0;i<=9;i++)if(j<0||i!==5)cyl(G,wood,-9-i*4,.14,j*3.48,.21,2.4)
  if(j<0)box(G,white,-27,1,j*3.48,36,.12,.16)
  else{
   box(G,white,-39,1,3.48,12,.12,.16)
   box(G,white,-17,1,3.48,16,.12,.16)
  }
  box(G,glass,-9,2,j*3.18,.19,4,.19)
 }
 box(G,glass,-9,3.8,0,.32,1,6.6)
 sign(G,'FERRY PIER',-8.82,3.8,0,6,.86,'white','#126585',P/2)
 // Two landscaped squares with drivable paths between gardens
 for(let [x,z] of [[25,-25],[75,75]]){
  box(G,0xd69c78,x,.016,z,40,.04,40)
  for(let i of [-1,1])for(let j of [-1,1]){
   let a=x+i*12,b=z+j*12
   lot(a,b,13,13,green)
   footprints.push([a,b-j*6,2,.45],[a,b-j*4,4.7,.67])
   for(let k of [-1,1])tree(a+k*4,b+3*j)
   for(let k=-4;k<=4;k+=2)cyl(G,k%4?0xf66e92:gold,a+k,.46,b-j*4,.7,.62,.42,7)
   box(G,wood,a,.58,b-j*6,4,.25,.78)
   box(G,wood,a,.91,b-j*5.7,4,.85,.16)
  }
  blocks.push([x,z,2.8,2.8])
  cyl(G,white,x,.4,z,3,.78)
  cyl(G,0x22c9de,x,.83,z,2.77,.12)
  if(x===25){
   cyl(G,white,x,1.7,z,.68,2,.33)
   cyl(G,white,x,2.6,z,.43,.6,1.55)
   ball(G,0x5fdfff,x,3,z,1.42,.27,1.42)
   for(let i=0;i<8;i++)rod(G,0x88ebff,[x+1.39*Math.sin(i*P/4),3,z+1.39*Math.cos(i*P/4)],[x+2*Math.sin(i*P/4),.84,z+2*Math.cos(i*P/4)],.068)
  }else{
   box(G,white,x,6,z,3.6,11,3.6)
   cyl(G,red,x,13,z,3.6,4,0,4).rotation.y=P/4
   for(let i=0;i<4;i++){
    let g=group(G,x,9,z);g.rotation.y=i*P/2
    cyl(g,dark,0,0,1.82,1.43,.15).rotation.x=P/2
    cyl(g,white,0,0,1.91,1.29,.08).rotation.x=P/2
    box(g,dark,0,.47,1.98,.14,1,.1);box(g,dark,.37,0,1.98,.8,.14,.1)
   }
  }
 }
 // Cottage rows flanking two narrower side streets
 for(let z of [-25,25])for(let j of [-1,1]){
  lot(75,z+j*12,36,13,green)
  for(let i=0;i<4;i++){
   let x=61.5+9*i,g=group(G,x,0,z+j*13)
   footprints.push([x,z+j*13,3.54,4.18])
   if(j===1)g.rotation.y=P
   box(g,colors[(i+(j+1)*2)%6],0,2.2,0,7,4.4,8)
   for(let k of [-1,1]){
    box(g,z<0?0xab4935:glass,0,5.25,k*2.15,7.8,.33,5).rotation.x=k*.43
    box(g,white,k*2,2.25,4,1.76,1.84,.2)
    box(g,glass,k*2,2.25,4.14,1.48,1.54,.12)
    box(g,white,k*2,2.25,4.23,.09,1.64,.11)
   }
   box(g,wood,0,1.49,4,1.44,2.92,.17)
   box(g,stone,0,.14,5.8,1.8,.05,3.5)
   tree(x+3,z+j*7.7)
  }
 }
 // Beach market
 for(let x of [12,25,38]){
  lot(x,75,6,34)
  for(let i=0;i<5;i++){
   footprints.push([x,61+i*7,2.52,2.52])
   let g=group(G,x,0,61+i*7)
   box(g,wood,0,.68,0,5,1.28,5)
   for(let j of [-1,1])for(let k of [-1,1])cyl(g,white,2*j,2,2*k,.09,3)
   for(let k=-4;k<=4;k++)box(g,k%2?white:[red,gold,0x1aa099][i%3],k*.66,3.23,0,.66,.32,6.1)
   for(let k=-1;k<=1;k++)cyl(g,[gold,green,red][k+1],0,1.52,1.5*k,.81,.65,.57,8)
  }
 }
 // Road paint, zebra crossings and street lamps
 for(let x of [0,50,100])for(let z=-100;z<=100;z+=50){
  for(let j of [-1,1])for(let i=-4;i<=4;i++){
   if(Math.abs(z+j*7)<104)box(G,white,x+i,.028,z+j*7,.52,.014,2.35)
   if(x+j*7>0&&x+j*7<100)box(G,white,x+j*7,.029,z+i,2.35,.014,.52)
  }
  if(x<100&&z<100){
   let a=x+5.6,b=z+5.6
   posts.push([a,b]);cyl(G,dark,a,2.25,b,.103,4.5)
   cyl(G,white,a,4.63,b,.23,.7,.39)
   cyl(G,dark,a,5.13,b,.55,.44,.03)
   box(G,glass,a,3.25,b,3,.66,.17)
   sign(G,['Ferry Rd','Palm St','Pier St','Market','Quay'][(z+100)/50],a,3.25,b+.1,2.94,.55,'white','#145772')
  }
 }
 for(let i=-19;i<=19;i++){
  for(let x of [50,100])box(G,gold,x,.013,i*5,.11,.015,2.5)
  for(let z of [-100,-50,0,50,100])if(i>1&&i<19)box(G,white,i*5,.014,z,2.4,.015,.12)
 }
 for(let z of [-105,105])for(let x=10;x<100;x+=10)palm(x,z,5)
}
