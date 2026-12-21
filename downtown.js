import {MeshBasicMaterial} from 'three'

export const shops=[
 {name:'Pier Snacks',x:-5.8,z:22,cash:350,stars:1},
 {name:'Vinyl Vault',x:375,z:-9,cash:650,stars:2},
 {name:'Gold Rush',x:475,z:41,cash:1350,stars:4},
 {name:'High Roller',x:525,z:-109,cash:1900,stars:5}
]
export const crews=[
 {name:'Coral Kings',x:375,z:25,color:0xff5059,cash:800},
 {name:'Velvet Claws',x:475,z:-75,color:0xb258ff,cash:1200},
 {name:'Sunset Jacks',x:525,z:75,color:0xff8b25,cash:1600}
]
export function downtown({G,box,cyl,sign,glass,blocks,white,dark,batch,palm}){
 const pink=new MeshBasicMaterial({color:0xff3d87}),mint=new MeshBasicMaterial({color:0x46ffe0})
 const colors=[0xdf927a,0x578899,0x9dbdca,0x656495,0xf0c485,0x72969e]
 const asphalt=0x42495a
 box(G,asphalt,456,-.24,0,200,.48,312)
 box(G,white,456,.35,-156,200,.7,.45)
 // Low launch aprons leave the southern lawns open to the sea.
 for(let x=375;x<=525;x+=50){
  box(G,0xecc17e,x,.012,154,26,.046,4)
  for(const side of [-1,1])box(G,white,x+side*9,.042,154,.25,.02,3.8)
 }
 for(let x=350;x<=550;x+=50)for(let z=-150;z<=150;z+=50){
  if(x<550)for(let k=9;k<45;k+=6)box(G,z===0?0xffcb37:white,x+k,.022,z,3,.015,.15)
  if(x>350&&z<150)for(let k=9;k<45;k+=6)box(G,white,x,.022,z+k,.15,.015,3)
  if(x>350&&x<550&&z<150&&z%100!==0){
   for(let i=-4;i<=4;i++)box(G,white,x+i,.025,z+6,.47,.018,2)
  }
 }
 // The eastbound gateway also frames the waterfront from the return lane.
 for(const s of [-1,1]){
  const z=8.6*s
  box(G,0x223757,361,4,z,1.36,8,1.12)
  for(const a of [-1,1])box(G,pink,361+a*.69,4,z,.08,8,.34)
  for(let k=0;k<3;k++)box(G,mint,361,5.7+k*.54,z,1.52,.11,1.26)
 }
 box(G,0x223757,361,8.3,0,1.12,2.7,19)
 for(const a of [-1,1]){
  box(G,pink,361,8.3+1.37*a,0,1.3,.13,19.4)
  sign(G,a===-1?'DOWNTOWN':'BARKSIDE BAY',361+a*.58,8.3,0,15.6,2.45,'#fff1ad','#223757',a*Math.PI/2)
 }
 const block=(x,z,w,d)=>blocks.push([x,z,w/2,d/2])
 for(let x=375;x<550;x+=50)for(let z=-125;z<150;z+=50){
  const i=(x-375)/50,j=(z+125)/50,n=(i*17+j*11+i*j*3)%23
  const color=colors[n%6],glow=n%2?mint:pink
  const area=crews.find(c=>c.x===x&&c.z===z)
  const shop=shops.find(s=>s.x===x&&s.z===z+16)
  box(G,0xe8cdb2,x,.03,z,39,.12,39)
  for(const a of [-1,1]){
   box(G,0xffe0be,x,.1,z+a*19.35,39,.18,.35)
   if(a===1||area)palm(x+a*17,z-17,5+n%4)
   const q=x+a*18
   box(G,dark,q,2.3,z+18,.13,4.6,.13)
   box(G,glow,q,4.63,z+18,1.32,.19,.63)
  }
  if(z===125||z===75&&(x===425||x===475)){
   const meadow=[x,z,19.5,19.5]
   meadow.walkable=true;blocks.push(meadow)
   box(G,0x76bd61,x,.107,z,39,.047,39)
   for(let i=-3;i<=3;i++)box(G,i%2?0x79c460:0x84cd6a,x+i*5,.134,z,5,.008,38)
   if(x===425&&z===125){
    // Full pitch markings with open goals at each end.
    for(const side of [-1,1]){
     box(G,white,x+side*11,.15,z,.14,.02,31)
     box(G,white,x,.15,z+side*15.5,22,.02,.14)
     for(const edge of [-1,1]){
      box(G,white,x+edge*3,1.28,z+side*15.5,.15,2.56,.15)
      block(x+edge*3,z+side*15.5,.15,.15)
     }
     box(G,white,x,2.56,z+side*15.5,6.14,.15,.15)
    }
    cyl(G,white,x,.147,z,4.4,.015,4.4,40)
    cyl(G,0x7ac45d,x,.157,z,4.22,.012,4.22,40)
    box(G,white,x,.17,z,22,.01,.14)
   }else{
    for(const side of [-1,1]){
     palm(x+side*15,z+side*14,6.7)
     for(let k=0;k<8;k++)cyl(G,k%2?0xffdb56:0xfff0f3,x+side*16,.24,z+k*.65-4,.19,.25,.27,6)
    }
    box(G,0xf1cd92,x,.15,z,38,.016,3.8)
    box(G,0xf1cd92,x,.152,z,3.8,.019,38)
   }
   if(x===475&&z===125){
    for(const side of [-1,1]){
     box(G,dark,x+side*6,2.6,z-18,.33,5.2,.33)
     block(x+side*6,z-18,.33,.33)
     sign(G,'SUNSET COMMONS',x,4.58,z-18+side*.1,13,1.65,'#ffe473','#154957',side===1?0:Math.PI)
    }
   }
   continue
  }
  if(area){
   box(G,0x304e5e,x,.11,z,30,.05,30)
   for(const s of [-1,1]){
    box(G,area.color,x+s*14,.15,z,.25,.02,28)
    box(G,area.color,x,.15,z+s*14,28,.02,.25)
    box(G,dark,x+s*7,2.6,z-14,.55,5.2,.55)
    block(x+s*7,z-14,.55,.55)
   }
   box(G,dark,x,5,z-14,17,3,.55)
   // Striped court and two baskets identify the turf even from a helicopter.
   box(G,white,x,.16,z,.11,.01,28)
   for(const side of [-1,1]){
    box(G,area.color,x+side*11,.163,z,5.7,.015,8.5)
    box(G,dark,x+side*14,1.6,z,.18,3.2,.18)
    box(G,white,x+side*13.9,3.26,z,.19,1.28,2.16)
    box(G,0xec613b,x+side*13.5,2.98,z,.8,.1,.78)
    block(x+side*14,z,.25,.25)
   }
   sign(G,area.name.toUpperCase(),x,5,z-13.7,16,2.5,'#ffffff','#1a263a')
   continue
  }
  // The ground floor opens onto a covered arcade on the south side.
  const d=shop?22:29
  const center=z+(shop?-4:0)
  box(G,color,x,2.5,center,30,5,d);block(x,center,30,d)
  box(G,glass,x,2.34,center,30.2,3.7,d+.2)
  for(const k of [-14,-9,-4,4,9,14])box(G,white,x+k,2.6,center,1,5.2,d+.36)
  box(G,dark,x,5,z,32,.7,32)
  box(G,glow,x,5.35,z,32.2,.16,32.2)
  const h=13+n*1.7,w=18+n%4*3
  box(G,glass,x,h/2+5.5,z,w,h,25)
  for(let y=6.2;y<h+5.5;y+=3.6)box(G,color,x,y,z,w+.5,.62,25.5)
  for(const a of [-1,1]){
   for(const k of [-1,0,1])box(G,color,x+a*w*.5,h/2+5.5,z+k*12,.8,h,1.5)
   box(G,glow,x+a*(w/2-.8),h/2+5.5,z,.3,h,25.6)
  }
  for(const a of [-1,1]){
   // Recessed shop windows and doors face the north/south avenues.
   for(let k=-2;k<=2;k++)box(G,white,x+a*15.15,2.4,center+k*(d-2)/4,.24,4.1,.36)
   box(G,dark,x+a*15.25,1.64,center,.22,3,2.8)
   box(G,glow,x+a*15.5,3.49,center,1.92,.24,6.9)
   for(const j of [-1,1])box(G,0xf2af44,x+a*15.4,1.48,center+j*.22,.09,.72,.08)
  }
  if(i===1&&j===2){
   for(let k=0;k<3;k++){
    box(G,color,x,h+7+k*2,z,16-k*4,2.4,16-k*4)
    box(G,mint,x,h+8+k*2,z,16.3-k*4,.21,16.3-k*4)
   }
   cyl(G,pink,x,h+16,z,.53,8,.1,8)
  }
  box(G,white,x,h+5.5,z,w+1,.7,26)
  box(G,dark,x,h+6.5,z,w*.68,1.7,18)
  if(shop){
   const accent=shop.stars>2?pink:mint
   for(const s of [-1,1]){
    box(G,color,x+s*13,2.5,z+11,4,5,8);block(x+s*13,z+11,4,8)
    box(G,accent,x+s*11.2,2.5,z+15,.25,5,.22)
    for(let k=0;k<4;k++){
     box(G,dark,x+s*7,.55+k*.7,z+8,6,.15,1)
     for(let l=0;l<5;l++)box(G,k%2?0xffae35:0x51dbc8,x+s*(5+l),.87+k*.7,z+8,.63,.51,.5)
    }
   }
   box(G,0x422e50,x,.6,z+12,7,1.2,1.6);block(x,z+12,7,1.6)
   box(G,accent,x,1.19,z+12,7.2,.14,1.7)
   box(G,dark,x,1.62,z+12,1,.78,.61)
   box(G,mint,x,1.73,z+12.32,.8,.35,.04)
   sign(G,shop.name.toUpperCase(),x,4.59,z+16.2,17,2.1,'#fff9d7','#501f52')
  }else{
   const label=['ORBIT','BAY LOFTS','OCEAN CLUB','NOVA','REGENT','SKYLINE'][n%6]
   sign(G,label,x,3.4,z+14.85,12,1.65,'white','#172b43')
  }
 }
 // Beach kiosk at the start, clear of Ocean Drive.
 box(G,0x198d99,-8.35,1.35,22,2.2,2.7,4.7)
 box(G,dark,-7.22,1.61,22,.16,1.32,4)
 box(G,white,-7,1.05,22,.75,.18,4.4)
 box(G,0xff7657,-8,2.85,22,3.8,.3,5)
 sign(G,'PIER SNACKS',-6.05,2.83,22,4.85,.79,'white','#ec5443',Math.PI/2)
 block(-8.35,22,2.2,4.7)
 batch(G)
}
