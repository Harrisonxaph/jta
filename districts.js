import {DoubleSide,MeshBasicMaterial,BufferGeometry,Float32BufferAttribute,Mesh,MeshPhongMaterial} from 'three'

const {PI,sin,cos,abs,min,max}=Math
export function passZ(x){
 const u=PI*(x-700)/150
 return -100+22*sin(u)*sin(2*u)
}
export function eastDistrict(x,z){
 if(z>50)return 'Eastport'
 if(z< -50)return x>700?'Timber Pass':'Riviera Heights'
 return x>700?'Windmill Farms':'Casino Strip'
}
export function districtMap(m){
 m.fillStyle='#fff5df';m.fillRect(556,-156,300,312)
 for(let x=575;x<850;x+=50)for(let z=-125;z<=125;z+=50){
  m.fillStyle=z>50?'#b4bcc5':z< -50?'#8ebc80':x>700?'#c0cb73':'#f2b6ca'
  m.fillRect(x-19,z-19,38,38)
 }
 m.fillStyle='#7b9b76';m.fillRect(706,-144,138,88)
 m.beginPath()
 for(let x=700;x<=850;x+=3)m.lineTo(x,passZ(x))
 m.lineWidth=13;m.strokeStyle='#fff5df';m.stroke();m.lineWidth=1
}

export function districts({S,G,box,cyl,rod,group,sign,batch,blocks,palm,white,stone,dark,gold,glass,red}){
 const pink=new MeshBasicMaterial({color:0xff3099})
 const mint=new MeshBasicMaterial({color:0x50ffde})
 const yellow=new MeshBasicMaterial({color:0xffdf57})
 const asphalt=0x414758,lawn=0x82b95d,wood=0x985537,cream=0xffe4b8
 const lot=(x,z,w,d)=>blocks.push([x,z,w/2,d/2])
 function structure(color,x,z,w,d,h){
  box(G,color,x,h/2,z,w,h,d);lot(x,z,w,d)
 }
 function door(x,z){
  box(G,dark,x,1.65,z+.12,3.65,3.3,.23)
  for(const i of [-1,1]){
   box(G,glass,x+i*.83,1.71,z+.25,1.51,2.95,.09)
   box(G,gold,x+i*.24,1.53,z+.38,.075,.78,.09)
  }
 }
 function pine(x,y,z,h){
  cyl(G,wood,x,y+h*.19,z,.29,h*.4,.24,6)
  for(let j=0;j<2;j++)cyl(G,j?0x31704c:0x235746,x,y+h*(.49+j*.24),z,h*(.26-j*.07),h*.58,.04,6)
 }
 box(G,asphalt,706,-.29,0,300,.58,312)
 box(G,stone,706,.26,-156,300,.65,.35)
 for(const side of [-1,1])box(G,stone,856,.26,81*side,.35,.65,150)
 // Open seawall at the water taxi slip on Pier 8.
 box(G,stone,676.5,.26,156,241,.65,.35)
 box(G,stone,829.5,.26,156,53,.65,.35)
 for(let x=550;x<850;x+=50)for(let z=-150;z<=150;z+=50){
  if(z!==-100||x<700)for(let i=8;i<45;i+=6)box(G,z?white:gold,x+i,.023,z,3,.013,.16)
  if(x>550&&z<150&&(x!==750&&x!==800||z>=-50))
   for(let i=8;i<45;i+=6)box(G,white,x,.023,z+i,.16,.013,3)
 }
 for(let z=-150;z<150;z+=50)for(let i=8;i<45;i+=6)box(G,white,850,.023,z+i,.16,.013,3)

 // Theatre marquees, curved hotel towers and a turning roulette wheel.
 const roulette=group(S,625,14.6,-10.72)
 for(const [i,x] of [575,625,675].entries())for(const side of [-1,1]){
  const z=25*side,face=-side,edge=12*side,light=[mint,pink,yellow][i]
  const wall=[0x583773,0x331e4a,0x14656b][i]
  box(G,0xdabec0,x,.01,z,39,.16,39)
  structure(wall,x,z,32,26,8)
  box(G,glass,x,2.41,z,32.14,3.92,26.1)
  const height=side<0?[18,33,13][i]:[27,17,22][i]
  box(G,glass,x,8+height/2,z+side*5,22,height,14)
  for(let y=8;y<height+8;y+=3.6)box(G,wall,x,y,z+side*5,22.48,.7,14.4)
  box(G,light,x,8+height,z+side*5,22.7,.32,14.66)
  for(const j of [-1,1]){
   const tx=x+j*12.28
   cyl(G,wall,tx,5.9,z+face*9,3.65,11.8,3.65,12)
   for(const y of [1,5.5,9.88,11.75])cyl(G,light,tx,y,z+face*9,3.74,.24,3.74,12)
   box(G,light,x+j*10.5,8+height/2,z+side*5,.29,height,14.64)
   for(const k of [2,5,8])box(G,cream,x+j*k,2.28,edge,.32,4.56,.43)
   palm(x+j*17.8,z+face*16,6.4)
   for(const k of [-1,1])box(G,light,x+j*16.2,2.56,z+k*7,.15,4.9,.73)
  }
  const label=(side<0?['NEON CLUB','LUCKY STAR CASINO','PALM MARKET']:['MOONLIGHT','THE ROYALE','VAULT 88'])[i]
  box(G,wall,x,5.56,edge+face*1.11,19,2.83,3.5)
  for(const y of [4.16,6.96])box(G,light,x,y,edge+face*1.1,19.3,.18,3.74)
  for(let k=-9;k<=9;k++)box(G,yellow,x+k,3.99,edge+face*2.8,.25,.21,.24)
  sign(G,label,x,5.53,edge+face*2.89,17.6,2.21,'#fff3bc','#40134b',side<0?0:PI)
  if(side<0)door(x,edge)
  box(G,0x9d184c,x,.109,side*9,5.85,.045,6)
 }
 cyl(G,0x391747,625,14.6,-11.8,7.6,.7,7.6,32).rotation.x=PI/2
 for(let i=0;i<24;i++){
  const a=2*PI*i/24
  box(roulette,i===0?mint:i%2?red:dark,5.6*sin(a),5.6*cos(a),0,1.33,2.6,.42).rotation.z=-a
  box(roulette,yellow,7.15*sin(a),7.15*cos(a),0,.39,.38,.5)
 }
 cyl(roulette,gold,0,0,0,2.12,.81,2.12,16).rotation.x=PI/2
 for(let i=0;i<4;i++)box(roulette,cream,0,0,.38,8.5,.24,.18).rotation.z=i*PI/4
 batch(roulette,true)
 batch(G)

 // Hillside homes with terraced balconies, private pools and striped parasols.
 for(let x=575;x<700;x+=50)for(let z of [-125,-75]){
  const classic=x===625,paint=classic?cream:x===575?white:0xfce2d3
  box(G,lawn,x,.002,z,39,.12,39)
  box(G,stone,x,.071,z,34,.055,32)
  structure(paint,x,z-5,29,17,7.6)
  box(G,glass,x,2.5,z-5,29.08,3.67,17.08)
  box(G,glass,x,6,z-5,29.1,2.5,17.1)
  for(const y of [4.25,7.7])box(G,white,x,y,z-4.1,30.6,.48,19.75)
  for(const k of [-13,-7,-2,2,7,13]){
   if(classic)cyl(G,white,x+k,3.93,z+4.87,.45,7.86,.38,10)
   else box(G,paint,x+k,3.93,z+4.87,.56,7.86,.54)
   lot(x+k,z+4.87,.8,.8)
  }
  for(let i=-1;i<=1;i++){
   box(G,paint,x+i*9,1.83,z+3.68,.43,3.66,.31)
   box(G,paint,x+i*9,6.1,z+3.68,.31,2.75,.21)
  }
  if(classic){
   for(const i of [-1,1])box(G,0xb35d3b,x,9.16,z-4+i*5,31,.48,10.6).rotation.x=i*.26
  }else box(G,wood,x+5,8.23,z-6,16,.78,10)
  // Recessed entrance under a portico at the end of the driveway.
  structure(paint,x,z+8.25,7.8,9.5,4.14)
  box(G,white,x,4.24,z+8.25,8.46,.32,10.07)
  door(x,z+13)
  box(G,0xe5d2bc,x,.09,z+16.5,7.8,.065,6.5)
  for(const j of [-1,1]){
   palm(x+j*17,z+13,5.8)
   box(G,0x387b45,x+j*18.6,.7,z-4,1.14,1.4,27)
   lot(x+j*18.6,z-4,1.14,27)
   box(G,white,x+j*10.63,.61,z+17.8,13.5,1.22,.47)
   lot(x+j*10.63,z+17.8,13.5,.47)
  }
  const px=x-10.8
  box(G,white,px,.126,z+11.6,10.9,.13,9.03)
  box(G,0x10c4db,px,.195,z+11.6,10,.035,8.1)
  for(let k=-2;k<=2;k++)box(G,0x8af8f9,px+sin(k)*2,.22,z+11.6+k*1.4,3,.015,.11)
  lot(px,z+11.6,10,8.1)
  cyl(G,white,x+10,1.45,z+11,.078,2.9)
  cyl(G,x===575?red:0xf78934,x+10,2.95,z+11,2.56,1.06,.1,8)
  for(let i of [-1,1])box(G,white,x+10+i*2.48,.36,z+11,1.54,.59,4)
  lot(x+10,z+11,6.25,4)
  if(x===625&&z===-125)sign(G,'RIVIERA VILLA',x,3.78,z+13.14,7,.81,'#693c2c','#fce8ba')
 }
 batch(G)

 // Mixed fields, corrugated barns and a windmill with four moving sails.
 for(let x=725;x<850;x+=50)for(const z of [-25,25]){
  const barn=(x===775&&z<0)||(x!==775&&z>0)
  box(G,0x88ad55,x,.013,z,39,.1,39)
  if(!barn){
   box(G,0x9b6443,x,.078,z,35,.05,34)
   // Leave a cross-shaped dirt trail between the crop beds.
   const plot=[x,z,17,16.5]
   plot.walkable=true
   plot.beds=[]
   blocks.push(plot)
   for(const side of [-1,1]){
    for(const end of [-1,1]){
     plot.beds.push([x+side*9.1,z+end*8.95,7.7,7.55])
     for(let k=1;k<=7;k++){
      const a=x+side*k*2.25,b=z+end*8.95
      box(G,x===775?0x529447:0xe4bb54,a,.48,b,1.65,.86,15.1)
      box(G,x===775?0x97c94c:0xffda69,a,.99,b,.74,.28,14.7)
     }
     box(G,wood,x+end*8.75,.87,z+side*17.5,13.5,.25,.2)
     plot.beds.push([x+end*8.75,z+side*17.5,6.75,.1])
     for(let k=2;k<=15;k+=4.3)box(G,wood,x+end*k,.64,z+side*17.5,.22,1.28,.22)
    }
   }
  }else{
   structure(0xb93327,x,z+1,17,24,6.44)
   box(G,wood,x,2.47,z+13.12,6.6,4.94,.32)
   for(const i of [-1,1]){
    const roof=box(G,dark,x+i*4.56,8.13,z+1,10,.59,25)
    roof.rotation.z=-i*.41
    rod(G,white,[x+i*3,.21,z+13.38],[x-i*3,4.8,z+13.38],.106)
    box(G,white,x+i*3.3,2.61,z+13.31,.22,5.22,.16)
    box(G,white,x+i*8.42,3.13,z+13,.39,6.26,.48)
    box(G,0xb93327,x+i*2.12,7.18,z+1,4.24,1.68,24)
   }
   for(let j=0;j<2;j++){
    const X=x+13.7,Z=z-10+j*8
    cyl(G,0xa0b8c2,X,5,Z,3.1,10,3.1,12)
    cyl(G,0x465f69,X,11.1,Z,3.18,2.28,.31,12)
    for(let y of [1,8.7])cyl(G,dark,X,y,Z,3.18,.31,3.18,12)
    lot(X,Z,6.2,6.2)
   }
   for(let j=0;j<3;j++)cyl(G,0xe4ab44,x+12+j%2*3,1+Math.floor(j/2)*2.1,z+9,1.36,3.5,1.36,10).rotation.x=PI/2
   lot(x+13.5,z+9,6,3.5)
   if(x===775)sign(G,'WINDMILL FARM',x,5.84,z+13.23,13,1.43,'#df2228','#fff2ba')
   else for(const i of [-1,1])pine(x-14,0,z+i*10,9)
   lot(x-14,z,5.7,28)
  }
 }
 const sails=group(S,761,12,-17.5)
 cyl(G,cream,761,5.65,-22,3.85,11.3,2.68,12)
 cyl(G,0xa14333,761,12.93,-22,3.39,3.36,.29,12)
 rod(G,dark,[761,12,-22],[761,12,-17.5],.29)
 for(let k=0;k<4;k++){
  const blade=group(sails)
  blade.rotation.z=k*PI/2
  box(blade,wood,0,4.85,0,.35,9.7,.32)
  box(blade,cream,.87,6.36,0,1.56,6.62,.18).rotation.y=.27
  for(let j=0;j<4;j++)box(blade,wood,.84,3.29+j*2,.06,1.84,.14,.22).rotation.y=.27
 }
 cyl(sails,red,0,0,0,.79,.84,.79,10).rotation.x=PI/2
 batch(sails,true)

 // A continuous folded rock face follows each winding edge of the pass.
 // The open ribbon is at road level so the physics and the route grid agree.
 const peaks=[],tones=[]
 function point(i,side,k){
  const x=706+6*i,z=passZ(x)+side*9,far=side===1?-56:-144
  const w=far-z
  const t=[0,.26,.56,.81,1][k]
  const h=min(1,i/2,(23-i)/2)*abs(w)*[0,.33,.72,.39,0][k]*(.88+.18*sin(i*1.72+k*4+side))
  return [x,h-.04,z+t*w]
 }
 for(const side of [-1,1]){
  for(let i=0;i<23;i++){
   for(let k=0;k<4;k++){
    const a=point(i,side,k),b=point(i+1,side,k),c=point(i,side,k+1),d=point(i+1,side,k+1)
    for(const v of [a,b,c,b,d,c]){
     peaks.push(...v)
     const col=v[1]>22?[.84,.85,.81]:v[1]>6?[.33,.31,.29]:[.16,.32,.13]
     tones.push(...col)
    }
   }
   const x=709+i*6,edge=passZ(x)+side*9,outer=side>0?-56:-144
   lot(x,(edge+outer)/2,6,abs(edge-outer))
   if(i%2===0){
    const [u,y,v]=point(i+1,side,1)
    pine(u,y-1,v,7.2+2*sin(i))
   }
  }
 }
 const cliff=new BufferGeometry()
 cliff.setAttribute('position',new Float32BufferAttribute(peaks,3))
 cliff.setAttribute('color',new Float32BufferAttribute(tones,3))
 cliff.computeVertexNormals()
 const mountain=new Mesh(cliff,new MeshPhongMaterial({vertexColors:true,side:DoubleSide,flatShading:true}))
 mountain.castShadow=mountain.receiveShadow=true;S.add(mountain)
 for(let x=700;x<850;x+=3){
  const a=passZ(x),b=passZ(x+3)
  const angle=-Math.atan2(b-a,3),width=Math.hypot(3,b-a)
  if(x%2===0)box(G,gold,x+1.5,.021,(a+b)/2,width,.014,.22).rotation.y=angle
  for(const side of [-1,1]){
   box(G,white,x+1.5,.024,(a+b)/2+side*6.6,width+.065,.016,.15).rotation.y=angle
   if(x<706||x>=844)continue
   box(G,0x8496a2,x+1.5,.64,(a+b)/2+side*8.86,width+.09,.36,.18).rotation.y=angle
   if(x%2===0)box(G,gold,x,.61,a+side*8.86,.27,1.22,.27)
  }
 }
 for(const x of [706,844]){
  for(const i of [-1,1]){
   const z=-100+i*7.6
   box(G,wood,x,3.47,z,.58,6.94,.58);lot(x,z,.58,.58)
  }
  box(G,0x11483e,x,6.36,-100,.66,1.91,16.3)
  for(const i of [-1,1])sign(G,'TIMBER PASS',x+i*.34,6.36,-100,14.7,1.66,'#fff5b5','#11483e',i*PI/2)
 }
 batch(G)

 // Eastport has cross-aisles between freight stacks and twin gantry cranes.
 function stack(x,z,h,n){
  lot(x,z,6.3,13.1)
  for(let k=0;k<h;k++){
   const color=[0xa14226,0x198e94,0x174476,0xd5a12b][(n+3*k)%4],y=1.61+3.18*k
   box(G,color,x,y,z,6.2,3.1,13)
   for(let i=-2;i<=2;i++)box(G,dark,x+i*1.22,y,z+6.52,.1,2.9,.09)
   for(const i of [-1,1]){
    box(G,0x394b53,x+i*3.12,y+1.48,z,.16,.16,13.1)
    box(G,white,x+i*3.12,y,z-4,.06,.74,1.21)
   }
  }
 }
 for(let x=575;x<=825;x+=50){
  box(G,0x7d878f,x,.024,75,39,.11,39)
  box(G,0x677784,x,.024,125,39,.11,39)
  structure(x%100===25?0x516885:0x436c79,x,76,32,24,9.32)
  for(let i of [-1,1]){
   box(G,0x243d50,x+i*8.38,10.73,76,17.24,.57,26.4).rotation.z=-i*.19
   box(G,0x1b2839,x+i*9.7,2.8,88.11,7.52,5.61,.4)
   for(let j=1;j<=5;j++)box(G,0x738698,x+i*9.7,j*.91,88.34,7.28,.14,.09)
   box(G,glass,x+i*16.04,7.22,76,.14,1.84,22)
   for(let j=-2;j<=2;j++)box(G,dark,x+i*16.12,4.7,76+j*5.75,.25,9.4,.31)
   for(const k of [-1,1])box(G,gold,x+i*10+k*3.99,.098,91.7,.21,.024,7)
  }
  door(x,88)
  sign(G,x===675?'DOCK 9':'EASTPORT',x,7.5,88.27,16,2.64,'#fff1b7','#123245')
  if(x===625||x===775){
   for(let i of [-1,1])for(let j of [-1,1]){
    const a=x+i*13,b=125+j*8
    structure(gold,a,b,1.82,1.82,22)
    box(G,dark,a,2.08,b,2.1,1.3,2.1)
    rod(G,gold,[a,8,b],[x+i*13,21,125-j*8],.39)
   }
   for(const i of [-1,1]){
    box(G,0xe2971d,x+i*13,22.6,130,2.1,1.63,50)
    box(G,gold,x,21.2,125+i*8,28,1.41,1.61)
    box(G,dark,x+i*11,.114,125,.37,.09,37)
   }
   box(G,gold,x,24,142,28,2.21,3.71)
   box(G,glass,x+7,21,142,4.46,3.9,4.2)
   for(const i of [-1,1])rod(G,dark,[x+i*4,23,142],[x+i*4,12.6,142],.1)
   box(G,0xf1692e,x,12,142,12.2,3.28,5.8)
  }else{
   for(let i=-1;i<=1;i++)for(let j=0;j<2;j++)stack(x+i*11,116+j*18,1+((x+i+j)%3),i+j+x)
  }
 }
 batch(G)
 return t=>{roulette.rotation.z=t*.37;sails.rotation.z=-t*.73}
}
