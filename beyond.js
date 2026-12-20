export const regions=[
 ['Barkshire Mountains',1000,-100,0x487964],['Metro City',1150,-100,0x354c73],['Dusty Plains',1300,-100,0xe39352],
 ['Paradise Island',1000,100,0xffdc89],['Smuggler’s Cove',1150,100,0x347379],['Motorsport Park',1300,100,0x505568]
]
export const sprint={name:'Redline GP',brief:'Cross Eastport Bridge and hit the first gate at Motorsport Park to start the clock.',reward:2200,trial:true,limit:48,
 points:[[1250,0],[1350,0],[1350,100],[1300,100],[1300,50],[1250,50],[1250,150],[1350,150],[1350,100],[1350,0],[1250,0]]}
export function region(x,z){
 return regions[(z>=0?3:0)+(x<1100?0:x<1250?1:2)]
}
export function regionalMap(m){
 m.fillStyle='#ffcb59';m.fillRect(856,-6,88,12)
 m.fillStyle='#fff5df';m.fillRect(944,-156,412,312)
 for(let x=975;x<1350;x+=50)for(let z=-125;z<150;z+=50){
  m.fillStyle='#'+region(x,z)[3].toString(16)
  m.fillRect(x-19,z-19,38,38)
 }
}
// Register collision before GPS builds its graph. Build scenery in strips as the camera approaches.
export function beyond({G,box,cyl,rod,palm,sign,batch,blocks,white,dark,gold}){
 const pending=[]
 const road=0x424957
 box(G,road,900,-.4,0,88,.8,12)
 for(const side of [-1,1]){
  box(G,white,900,.5,side*5.9,88,1,.28)
  for(const x of [870,930]){
   box(G,0xe74830,x,10,side*5.9,1,21,1)
   for(const dx of [-13,-7,7,13])rod(G,white,[x,19,side*5.9],[x+dx,1,side*5.9],.12)
  }
 }
 for(let x=859;x<944;x+=6)box(G,gold,x,.02,0,3,.02,.17)
 sign(G,'BEYOND THE BAY',870,7,0,11,2,'white','#095467',-Math.PI/2)
 batch(G)
 for(let x=975;x<1350;x+=50){
  for(let z=-125;z<150;z+=50){
   const kind=regions.indexOf(region(x,z))
   const r=[16,14,13,10,15,12][kind]
   blocks.push([x,z,r,r])
   const area=region(x,z)
   if(x===area[1]+25&&Math.abs(z)===75)blocks.push([x,z-Math.sign(z)*17,8,.2])
   if(kind===3)for(const d of [-16,16])blocks.push([x+d,z+13,.4,.4])
  }
  pending.push({x,build(){
   const left=x===975?944:x-25,right=x===1325?1356:x+25
   box(G,road,(left+right)/2,-.45,0,right-left,.9,312)
   if(x===1275){
    for(let i=0;i<3;i++)for(let j=-7;j<7;j++)
     box(G,(i+j)%2?white:dark,1249.2+i*.8,.055,(j+.5)*.8,.8,.02,.8)
    for(const side of [-1,1])box(G,0xdd293d,1250,3,side*6,.45,6,.45)
    sign(G,'REDLINE GP',1250,6,0,13,2,'white','#c02637',-Math.PI/2)
   }
   for(let z=-150;z<=150;z+=50){
    for(let i=-16;i<=16;i+=8){
     box(G,z?white:gold,x+i,.015,z,3,.017,.16)
     if(z<150)box(G,white,x-25,.015,z+25+i,.16,.017,3)
    }
    if(z===150)break
    lot(x,z+25)
   }
   batch(G)
  }})
 }
 function lot(x,z){
  const area=region(x,z),kind=regions.indexOf(area),n=Math.abs(x*7+z*11)%23
  const slab=(c,y,w,h,d,dx=0,dz=0)=>box(G,c,x+dx,y,z+dz,w,h,d)
  const drum=(c,y,r,h,t,dx=0,dz=0)=>cyl(G,c,x+dx,y,z+dz,r,h,t,8)
  slab(area[3],.056,39,.11,39)
  for(const side of [-1,1]){
   slab(white,.047,38,.012,.14,0,side*20.4)
   slab(white,.047,.14,.012,38,side*20.4)
  }
  if(kind===0){
   const h=21+n
   drum(0x647378,h/2,16,h,0)
   drum(white,h*.86,4.9,h*.31,0)
   for(const i of [-12,12])for(const j of [-12,12]){
    drum(0x734330,1,.42,2,.42,i,j)
    drum(0x124b44,4,3,6,0,i,j)
   }
  }else if(kind===1){
   const h=21+n*1.35
   slab(0x213356,h/2,27,h,27)
   for(let y=3;y<h;y+=3)slab(y%2?0x4abbd5:0x6888bb,y,27.2,1.5,27.2)
   for(let i=-12;i<=12;i+=4){
    slab(0x293449,h/2,.36,h,27.4,i)
    slab(0x293449,h/2,27.4,h,.36,0,i)
   }
   for(let i=-4;i<=4;i++)slab(white,.05,.52,.014,2,25+i,17)
   slab(0x16213b,2,27.5,4,27.5)
   slab(0x4afed5,4,28,.32,28)
   for(const side of [-1,1]){
    sign(G,['NOVA','K9 RADIO','VOLT'][n%3],x,2,z+side*13.8,9,2,'#83fff2','#16213b',side>0?0:Math.PI)
   }
   slab(n%2?0xfa4775:0x50fcd1,h,28,.7,28)
   slab(0x435476,h+2,15,4,15)
  }else if(kind===2){
   for(let i=0;i<4;i++)drum([0xb55231,0xe38b4e,0xb35434,0xf6b16c][i],2+i*4,13-i*2,4,11-i*2)
   for(const i of [-11,11]){
    drum(0x298454,2,.53,4,.53,i,11)
    slab(0x298454,2,2,.55,.55,i,11)
    drum(0x298454,2.5,.28,1,.28,i+1,11)
   }
  }else if(kind===3){
   slab(white,2,19,4,18);slab(0x2a97ba,2,19.1,2.7,18.1)
   slab(n%2?0xff6464:0x0ccbaa,4.4,21,.8,20)
   for(let i=-8;i<=8;i+=4)slab(white,2,.28,4,18.3,i)
   slab(0x47d8ed,.13,20,.05,6,0,14)
   for(const i of [-16,16])palm(x+i,z+13,6+n*.13)
  }else if(kind===4){
   slab(0x203745,4,29,8,28)
   for(const i of [-10,0,10]){
    slab(0x677583,3,8,6,28.2,i)
    slab(0xffaa34,6.6,8,.35,28.4,i)
   }
   for(let i=-2;i<=2;i++)slab(i%2?0xdd5843:0x249597,9.5,5,3,15,i*5)
  }else{
   for(let i=0;i<6;i++)slab(i%2?0xee3a39:white,.55+i*.9,24,1,3,0,8-i*3)
   slab(dark,7,24,.5,12,0,-5)
   for(const i of [-11,11])slab(white,3.5,.48,7,.48,i,-9)
   for(let i=-18;i<20;i+=4)for(const d of [-19,19]){
    slab(i%8===2?white:0xed382f,.14,4,.06,1,i,d)
   }
  }
  if(x===area[1]+25&&Math.abs(z)===75){
   const side=-Math.sign(z)
   slab(dark,2,16,4,.4,0,side*17)
   sign(G,area[0].toUpperCase(),x,2,z+side*17.24,15,3,'white','#0d3852',side>0?0:Math.PI)
  }
 }
 return cameraX=>{
  const i=pending.findIndex(a=>Math.abs(a.x-cameraX)<400)
  if(i>=0)pending.splice(i,1)[0].build()
 }
}
