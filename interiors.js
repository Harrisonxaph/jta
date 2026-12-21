import {shade,stride} from './visuals.js'
import {Scene,Color,MeshBasicMaterial,HemisphereLight,DirectionalLight,PointLight,Mesh,RingGeometry,CanvasTexture,SRGBColorSpace,PlaneGeometry} from 'three'

export const venues=[
 {name:'Neon Club',x:575,z:-9,kind:'bar'},
 {name:'Lucky Star Casino',x:625,z:-9,kind:'casino'},
 {name:'Palm Market',x:675,z:-9,kind:'shop'},
 {name:'Dock 9',x:675,z:91,kind:'hideout'},
 {name:'Riviera Villa',x:625,z:-109,kind:'villa'}
]

const {sin,cos,abs,min,max,PI}=Math
const glow=color=>new MeshBasicMaterial({color})
const sides=[-1,1]

export function interiors({gallery=()=>[],S,R,C,dog,body,legs,head,tail,group,box,cyl,ball,sign,batch,white,dark}){
 const rooms=new Map()
 let current=null,streetPosition,streetRotation,streetEye,streetView,clock=0,steps=0
 const mint=glow(0x53ffda),entryRing=new RingGeometry(.96,1.08,36)
 const markers=group(S)
 for(const {x,z} of venues){
  const ring=new Mesh(entryRing,mint)
  ring.rotation.x=-PI/2;ring.position.set(x,.21,z)
  markers.add(ring)
  for(const a of sides)box(markers,mint,x+a*.22,.23,z,.6,.05,.15).rotation.y=-a*.64
 }
 batch(markers,true)
 function draw(m){
  m.save();m.fillStyle='#53ffda';m.strokeStyle='#182d42';m.lineWidth=.9
  for(const {x,z} of venues){
   m.beginPath();m.moveTo(x,z-3.7);m.lineTo(x+3.3,z-.8);m.lineTo(x+2.7,z-.8)
   m.lineTo(x+2.7,z+2.8);m.lineTo(x-2.7,z+2.8);m.lineTo(x-2.7,z-.8)
   m.lineTo(x-3.3,z-.8);m.closePath();m.fill();m.stroke()
   m.fillStyle='#182d42';m.fillRect(x-.82,z+.3,1.64,2.55);m.fillStyle='#53ffda'
  }
  m.restore()
 }

 // Build each space only on the first visit. Every solid prop registers its
 // footprint here so the floor plan and collision map stay in sync.
 const decor=new Map()
 function furnish(v,name){
  if(!decor.has(v))decor.set(v,new Set())
  if(decor.get(v).has(name))return
  decor.get(v).add(name)
  if(rooms.has(v))addPiece(rooms.get(v),name)
 }
 function addPiece({room,solids},name){
  const g=group(room)
  if(name==='Velvet lounge'){
   const wine=0x9b264e
   box(g,wine,-2.3,.42,5.9,3.54,.63,1.3,.13)
   box(g,wine,-2.3,1,6.45,3.54,.99,.31,.12)
   for(const i of [-1,1]){
    box(g,wine,-2.3+i*1.6,.89,5.92,.38,.53,1.26,.11)
    box(g,0xffcb65,-2.3+i*.96,1.02,6.05,.61,.62,.27,.11).rotation.z=i*.18
   }
   solids.push([-2.3,5.9,2.13,1.05])
  }else{
   box(g,0x263059,3,1,5.88,1.45,2.02,.92,.07)
   box(g,0xb53369,3,1.8,5.33,1.52,1.58,.27,.05)
   sign(g,'BAY 88',3,2.3,5.17,1.36,.37,'#ffe791','#341937',Math.PI)
   sign(g,'▲  ●  ▲',3,1.72,5.17,1.2,.69,'#7affe4','#131537',Math.PI)
   box(g,0x272339,3,1.21,5.13,1.46,.17,.6)
   for(const i of [-1,1])ball(g,0xff5447,3+i*.37,1.36,5,.098)
   solids.push([3,5.75,1.11,1.25])
  }
  batch(g,true)
 }
 function build({name,kind}){
  const room=new Scene(),g=group(room),solids=[],animate=[]
  const bar=kind==='bar',casino=kind==='casino',shop=kind==='shop',villa=kind==='villa'
  const [wall,floor,trim,light,sky]={
   bar:[0x222048,0x292241,0x943777,0xff4f9d,0xadacff],
   casino:[0x48213a,0x992737,0xe4ab56,0xffdc75,0xffdbce],
   shop:[0xd3e8db,0xf8edd7,0x118c7c,0xffde53,0xfffbf3],
   hideout:[0x45505c,0x616974,0xe3912c,0xffb044,0xc5dff9],
   villa:[0xf8e4c6,0xb97951,0x177c80,0xffedbf,0xffefdb]
  }[kind]
  const accent=glow(light),lamp=glow(0xfff7cd),wood=0x865039,gold=0xe6ae51
  const B=(...args)=>box(g,...args),D=(...args)=>cyl(g,...args)
  const block=(x,z,w,d)=>solids.push([x,z,w/2+.36,d/2+.36])
  const label=(text,x,y,z,w,h,fg='#fff9da',bg='#16283c',a=0)=>sign(g,text,x,y,z,w,h,fg,bg,a)
  room.background=new Color(wall)
  room.add(new HemisphereLight(sky,0xf8c1ab,bar?1.1:1.72))
  const sun=new DirectionalLight(sky,bar?1.24:1.65)
  sun.position.set(-3,10,4);sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:.05,far:28})
  sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.018
  room.add(sun)
  for(const a of sides){
   const fill=new PointLight(bar&&a===1?0x28efff:light,bar?32:13,10,1.65)
   fill.position.set(a*3.4,3.1,-3.9);room.add(fill)
  }

  // Plank flooring in the villa, checkerboard in the market, woven red
  // carpet in the casino. The roof never blocks the interior shadow pass.
  B(floor,0,-.1,0,14.2,.19,16.2)
  if(villa){
   for(let i=0;i<28;i++)for(let j=0;j<4;j++)
    B([0xcf9260,0xdba978,0xe1b481,0xe4b581][(i*7+j)%4],i*.5-6.75,0,j*4-6,.492,.01,3.99)
  }else for(let x=-6.5;x<7;x++)for(let z=-7.5;z<8;z++){
   if(casino)B(0xd48154,x,.001,z,.17,.012,.17).rotation.y=PI/4
   else if((x+z)%2)B(shop?0xd5dfd5:bar?0x332e4d:0x58616b,x,.001,z,.99,.012,.99)
  }
  box(room,bar||casino?dark:white,0,5.1,0,14.4,.2,16.4).castShadow=false
  for(const a of sides){
   B(wall,7.1*a,2.5,0,.2,5,16.2);B(wall,0,2.5,8.1*a,14,5,.2)
   for(const y of [.14,4.74]){
    B(trim,6.94*a,y,0,.12,.26,16);B(trim,0,y,7.94*a,14,.26,.12)
    B(accent,6.87*a,y+.06,0,.04,.055,16);B(accent,0,y+.06,7.87*a,14,.055,.04)
   }
   for(const z of [-6.4,-2.3,2.3,6.4]){
    B(trim,a*6.91,2.5,z,.18,5,.19)
    B(lamp,a*6.78,3.08,z,.16,.64,.15)
   }
   for(const z of [-5,0,5]){
    B(dark,a*3.7,4.93,z,2.4,.13,.62);B(lamp,a*3.7,4.85,z,2.24,.05,.5)
   }
   // Matching double doors, brass handles and a lit exit sign.
   B(dark,.76*a,1.54,7.89,1.5,3.08,.16)
   B(0x36637b,.76*a,1.98,7.78,1.25,1.72,.08)
   B(gold,a*.18,1.32,7.71,.07,.66,.1)
  }
  label('EXIT',0,3.48,7.82,1.8,.51,'white','#00856a',PI)
  if(!villa){
   B(dark,0,3.77,-7.83,7.22,1.24,.24)
   label(name.toUpperCase(),0,3.77,-7.69,6.94,1,bar?'#ff85bf':casino?'#ffd683':'#fff3d6','#172338')
   for(const a of sides)B(accent,0,3.77+a*.62,-7.68,7.16,.068,.08)
  }
  function plant(x,z){
   block(x,z,.87,.87)
   D(white,x,.38,z,.35,.76,.5);D(wood,x,.78,z,.46,.055)
   for(let i=0;i<8;i++){
    const a=i*2.4
    const leaf=ball(g,[0x3c9f65,0x167464,0x77b54f][i%3],x+sin(a)*.31,1.5+i%3*.15,z+cos(a)*.31,.16,.69+i%3*.1,.14)
    leaf.rotation.x=cos(a)*.49;leaf.rotation.z=-sin(a)*.49
   }
  }
  function sofa(x,z,a,color){
   const couch=group(g,x,0,z);couch.rotation.y=a
   block(x,z,a?1.35:4.25,a?4.25:1.35)
   box(couch,dark,0,.19,0,4,.35,1.22)
   box(couch,color,0,.84,-.53,4.15,1.27,.34,.11)
   for(const i of [-1,0,1])box(couch,color,i*1.23,.55,.05,1.2,.44,1.18,.1)
   for(const i of sides){
    box(couch,color,i*1.96,.69,.03,.34,.86,1.38,.11)
    box(couch,trim,i*1.55,1,-.12,.56,.62,.29,.07).rotation.z=i*.24
   }
  }
  function drinks(x,y,z,n){
   for(let i=0;i<n;i++){
    const q=x+(i-(n-1)/2)*.45,c=[0x5cc47e,0xff894b,0x458eb7,0xd34764][i%4]
    D(c,q,y+.17,z,.11,.34);D(c,q,y+.38,z,.105,.08,.046)
    D(c,q,y+.47,z,.046,.1);D(white,q,y+.18,z,.116,.12)
   }
  }
  function counter(x,z,w){
   block(x,z,w,1.16)
   B(wood,x,.64,z,w,1.28,1);B(dark,x,1.33,z,w+.22,.16,1.16)
   for(const y of [.16,1.19])B(accent,x,y,z+.51,w,.08,.04)
   for(let i=-w/2+.16;i<w/2;i+=.35)B(trim,x+i,.68,z+.51,.11,.94,.04)
  }
  if(bar){
   counter(0,-4.82,8.4)
   for(const a of sides){
    sofa(a*5.92,1.4,-a*PI/2,0xb43573);plant(a*5.86,5.9)
    for(const y of [.66,1.49,2.32]){
     B(wood,a*2.41,y,-7.49,4.51,.13,.76)
     B(mint,a*2.41,y,-7.08,4.51,.05,.04)
     drinks(a*2.41,y+.07,-7.38,9)
    }
    drinks(a*3,1.41,-4.88,3)
    for(let j=0;j<2;j++){
     const x=a*(1.13+j*2.1)
     block(x,-3.55,.74,.74)
     D(dark,x,.06,-3.55,.38,.12);D(gold,x,.48,-3.55,.075,.87)
     D(0xc03474,x,.94,-3.55,.41,.21)
    }
    for(const z of [-4.3,4.86]){
     B(dark,a*6.56,1.4,z,.7,2.8,1.3);block(a*6.56,z,.7,1.3)
     for(const y of [.77,1.96]){
      D(mint,a*6.17,y,z,.465,.1).rotation.z=PI/2
      D(dark,a*6.1,y,z,.402,.1).rotation.z=PI/2
     }
    }
   }
   const dance=[0x8c2875,0x4357bf,0x199599,0x6540a9].map(glow)
   for(let i=0;i<6;i++)for(let j=0;j<6;j++)
    B(dance[(i+2*j+i*j)%4],i-2.5,.011,j-1.5,.94,.014,.94)
   animate.push(t=>dance.forEach((m,i)=>m.color.setHSL((i*.095+.5+.055*sin(t*2+i))%1,.66,.36+.085*sin(t*3+i))))
   const disco=ball(room,new MeshBasicMaterial({color:0xb2ebff,wireframe:true}),0,3.68,.55,.49)
   ball(g,0x8381c4,0,3.68,.55,.48);D(dark,0,4.56,.55,.036,.89)
   animate.push(t=>disco.rotation.y=t)
  }else if(casino){
   for(let i=-2;i<=2;i++){
    const x=i*2.25
    block(x,-6.95,1.81,1.36)
    B(dark,x,1.4,-6.95,1.76,2.8,1.23,.1)
    B(gold,x,1.95,-6.29,1.62,1.43,.12)
    label('★  JACKPOT  ★',x,2.38,-6.21,1.53,.4,'#ffe594','#a8183f')
    label(['7 ★ 7','★ 7 ★','7 7 7','7 7 ★','★ ★ 7'][i+2],x,1.75,-6.21,1.46,.72,'#ab153f','#fff9dc')
    B(trim,x,1.11,-6.13,1.76,.11,.63)
    for(const a of sides)D(a<0?mint:accent,x+a*.45,1.22,-6,.13,.1)
    for(let j=-3;j<=3;j++)ball(g,accent,x+j*.23,2.79,-6.34,.066)
   }
   for(const a of sides){
    const x=a*3.82
    block(x,-.58,3.62,3.62)
    D(wood,x,.58,-.58,1.16,1.16,.8)
    D(gold,x,1.16,-.58,1.85,.25,1.85,40)
    D(0x107459,x,1.31,-.58,1.68,.08,1.68,40)
    for(let i=0;i<8;i++){
     const q=i*PI/4
     const bx=x+sin(q)*1.13,bz=-.58+cos(q)*1.13
     B(white,bx,1.37,bz,.28,.025,.4).rotation.y=q
     D(i%2?dark:0xb61336,bx,1.39,bz,.064,.02)
     D(i%2?0xe1395b:gold,bx+sin(q)*.33,1.45,bz+cos(q)*.33,.085,.2)
    }
    D(dark,x,1.4,-.58,.71,.11)
    for(let i=0;i<18;i++){
     const q=i*PI/9
     B(i%2?0xe8253d:dark,x+sin(q)*.55,1.47,-.58+cos(q)*.55,.16,.06,.26).rotation.y=q
    }
    D(gold,x,1.61,-.58,.39,.33,.08)
    plant(a*5.8,5.95)
    B(gold,a*1.47,.013,0,.063,.011,15.75)
    for(let j=0;j<3;j++)D(accent,x,4.7-j*.27,-.58,.85-j*.21,.18)
   }
  }else if(shop){
   counter(0,-5.32,5.6)
   B(dark,1.38,1.68,-5.31,.91,.63,.52)
   label('OPEN',1.38,1.73,-5.03,.78,.33,'#85ffbe','#132135')
   drinks(-1.53,1.41,-5.25,3)
   for(const a of sides){
    plant(a*5.95,6.58)
    for(const z of [-2.33,2.84]){
     const x=a*4.1
     block(x,z,3.88,1.32)
     B(trim,x,.88,z,3.85,1.76,.44)
     for(let j=0;j<3;j++){
      const y=.22+j*.55
      B(white,x,y,z,3.95,.094,1.36)
      for(const side of sides)for(let i=0;i<9;i++){
       const q=x+(i-4)*.415,sz=z+side*.435
       const color=[0xff8050,0x5bbf7a,0x52a0ef,0xf0c452,0xcf515d,0xdf8ac7][(Math.floor(i/3)+j+(z>0?2:0))%6]
       B(color,q,y+.25,sz,.337,.4,.33)
       B(white,q,y+.25,sz+side*.169,.235,.131,.014)
      }
     }
     B(trim,x,1.98,z,2.72,.48,.16)
     for(const side of sides)label(z<0?'FRESH':'SNACKS',x,1.98,z+side*.09,2.6,.39,'#fffaef','#116d56',side<0?PI:0)
    }
    for(let j=0;j<3;j++){
     const x=a*(3.96+j*1.1)
     B(trim,x,1.44,-7.38,1.08,2.88,1.1)
     B(0x60afbd,x,1.41,-6.81,.94,2.43,.06)
     B(white,x+.35,1.48,-6.74,.055,.59,.07)
     block(x,-7.32,1.08,1.28)
    }
   }
  }else if(villa){
   // A painted panorama keeps the villa's coastline visible from any angle.
   const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=384
   const ctx=canvas.getContext('2d'),skyline=ctx.createLinearGradient(0,0,0,384)
   for(const [h,c] of [[0,'#6396e7'],[.54,'#ffaf92'],[.62,'#ffde9d'],[.63,'#1494b8'],[1,'#39d7ce']])skyline.addColorStop(h,c)
   ctx.fillStyle=skyline;ctx.fillRect(0,0,1024,384)
   ctx.fillStyle='#fff6bf';ctx.beginPath();ctx.arc(663,171,58,0,2*PI);ctx.fill()
   ctx.fillStyle='#416288'
   for(let i=0;i<24;i++)ctx.fillRect(i*19,242,21,-15-abs(58*sin(i*31)))
   for(let i=0;i<98;i++){
    ctx.fillStyle=i%3?'#a4eae6':'#ffebc8'
    ctx.fillRect(i*317%1024,248+i*79%134,23+i%42,2)
   }
   const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace
   const view=new Mesh(new PlaneGeometry(12.4,4.23),new MeshBasicMaterial({map}))
   view.position.set(0,2.48,-7.85);room.add(view)
   for(let i=-2;i<=2;i++)B(wood,i*3.1,2.49,-7.77,.107,4.43,.12)
   for(const a of sides){
    plant(a*5.7,-6.3);plant(a*5.67,6.09)
    sofa(a*4.62,-1.48,-a*PI/2,white)
    for(let i=0;i<4;i++)B(0x57afa6,a*(5.57+i*.32),2.45,-7.42,.38,4.7,.23+(i%2)*.25)
    D(gold,a*5.71,1.28,2.25,.069,2.56);D(white,a*5.71,2.45,2.25,.65,.82,.44)
    D(gold,a*5.71,.075,2.25,.46,.15);block(a*5.71,2.25,.88,.88)
   }
   B(trim,0,.018,-1.65,7.55,.02,5.23);B(0xede0bb,0,.036,-1.65,7.26,.02,4.99)
   D(wood,0,.37,-1.65,.76,.68,.5);D(white,0,.74,-1.65,1.26,.14,1.26,32)
   block(0,-1.65,2.55,2.55)
   D(trim,.51,.98,-1.56,.16,.34,.3)
   for(let i=0;i<5;i++)ball(g,i%2?gold:0xff8a4a,.51+sin(i*1.3)*.15,1.15,-1.56+cos(i*1.3)*.15,.115)
   for(const a of sides)B(0xd54c51,-.51,.86,-1.65+a*.18,.52,.097,.32).rotation.y=.18
   for(let i=-2;i<=2;i++){
    const y=3.73+.13*abs(i)
    D(gold,i*.78,(5+y)/2,-1.65,.027,5-y);ball(g,lamp,i*.78,y,-1.65,.33)
   }
  }else{
   counter(0,-5.7,5.38)
   for(let i=-1;i<=1;i++){
    B(dark,i*1.55,2.14,-5.97,1.46,1.05,.23)
    label(['PIER','PORT','BAY'][i+1],i*1.55,2.13,-5.84,1.29,.8,'#7af7c7','#13363b')
    B(dark,i*1.55,1.44,-5.39,1.04,.062,.33)
   }
   for(const a of sides){
    B(dark,a*6.8,2.03,0,.19,4.06,6)
    for(let i=0;i<12;i++)B(0x798591,a*6.65,.23+i*.311,0,.14,.26,5.76)
    for(const z of [-4.72,4.8]){
     for(let i=0;i<3;i++){
      const x=a*(4.2+(i%2)*1.6),y=.81+Math.floor(i/2)*1.6
      B(wood,x,y,z,1.56,1.57,1.53)
      for(const k of sides){
       B(0xcc935b,x+k*.65,y,z,.15,1.59,1.58)
       B(0xcc935b,x,y+k*.68,z,1.57,.15,1.58)
       B(0xe2ae6d,x,y,z+k*.8,.14,1.75,.07).rotation.z=.76
      }
     }
     block(a*5,z,3.21,1.58)
    }
    for(let i=0;i<13;i++)B(trim,a*5.74,.02,i*.45-2.7,.59,.02,.23).rotation.y=.53
    for(let j=0;j<3;j++){
     D(j%2?0x8e3a33:0x266181,a*4.83,.67,j*1.12-1.12,.5,1.34)
     for(const y of [.21,1.08,1.32])D(dark,a*4.83,y,j*1.12-1.12,.528,.07)
    }
    block(a*4.83,0,1.09,3.28)
   }
  }
  batch(g,true)
  for(const [x,z,w,d] of solids)shade(room,x,.028,z,w*3.1,d*3.1,.49)
  return {room,solids,animate}
 }

 function displayCars(space){
  const cars=gallery()
  const key=cars.map(v=>v.name+v.paint).join('/')
  if(!cars.length||key===space.key)return
  if(!space.display){
   const deck=group(space.room)
   space.display=group(space.room)
   for(const side of sides){
    const x=side*2.52
    box(deck,dark,x,.063,0,2.95,.11,5.46)
    for(const edge of sides){
     box(deck,mint,x+edge*1.43,.13,0,.052,.04,5.36)
     box(deck,mint,x,.13,edge*2.66,2.9,.04,.05)
    }
    space.solids.push([x,0,1.56,2.88])
   }
   sign(deck,'DOCK 9   /   THE PACK',0,3.54,-6.8,5.7,.76,'#53ffda','#142637')
   batch(deck,true)
  }
  space.display.traverse(o=>o.geometry?.dispose())
  space.display.clear();space.key=key
  cars.forEach(({name,build},i)=>{
   const model=build()
   model.name=name;model.position.set(i?2.52:-2.52,.13,0);model.rotation.y=PI
   space.display.add(model)
  })
 }
 function enter(venue){
  if(current||!venues.includes(venue))return false
  if(!rooms.has(venue)){
   rooms.set(venue,build(venue))
   for(const name of decor.get(venue)||[])addPiece(rooms.get(venue),name)
  }
  if(venue.kind==='hideout')displayCars(rooms.get(venue))
  streetPosition=dog.position.clone();streetRotation=dog.rotation.clone()
  streetEye=C.position.clone();streetView=C.quaternion.clone()
  current=venue
  rooms.get(venue).room.add(dog)
  dog.position.set(0,.04,2.6);dog.rotation.set(0,0,0)
  return true
 }
 function leave(){
  if(!current)return
  S.add(dog);dog.position.copy(streetPosition);dog.rotation.copy(streetRotation)
  C.position.copy(streetEye);C.quaternion.copy(streetView);C.updateMatrixWorld()
  current=null
 }
 function tick(dt,f,s,cam,run=false,zoom=false){
  if(!current)return
  const {room,solids,animate}=rooms.get(current)
  clock+=dt
  const p=dog.position,oldX=p.x,oldZ=p.z
  const clear=(x,z)=>abs(x)<6.22&&abs(z)<7.15&&!solids.some(([a,b,w,d])=>abs(a-x)<w&&abs(b-z)<d)
  if(f||s){
   const heading=cam+Math.atan2(s,f),delta=heading-dog.rotation.y
   dog.rotation.y+=Math.atan2(sin(delta),cos(delta))*(1-Math.exp(-dt*14))
   const distance=dt*(run?6.2:3.8)*min(1,Math.hypot(s,f))
   const dx=-sin(heading)*distance,dz=-cos(heading)*distance
   if(clear(p.x+dx,p.z))p.x+=dx
   if(clear(p.x,p.z+dz))p.z+=dz
  }
  const walk=Math.hypot(p.x-oldX,p.z-oldZ)
  steps+=walk*3
  if(legs)stride(legs,steps,walk,run)
  if(body)body.position.y=walk?.07*abs(cos(steps)):sin(clock*3)*.011
  if(tail)tail.rotation.z=.55*sin(clock*10)
  if(head){head.rotation.z=.09*sin(clock*2);head.rotation.y=0}
  for(const update of animate)update(clock)
  // Keep the lens inside the room. Lift it when a wall shortens the boom
  // so the player remains in frame, including in the corners.
  const x=sin(cam),z=cos(cam)
  const limit=(q,a,r)=>abs(a)<.0001?Infinity:(r-Math.sign(a)*q)/abs(a)
  const pull=(zoom?5.58:4.15)*max(1,min(1.35,.86/C.aspect))
  let d=min(pull,limit(p.x,x,6.65),limit(p.z,z,7.58))
  // Lift over close foreground furniture when orbiting around the dog.
  for(let q=.24;q<d;q+=.16){
   if(solids.some(([a,b,w,h])=>abs(p.x+x*q-a)<w-.2&&abs(p.z+z*q-b)<h-.2)){
    d=min(d,q*1.4+.4)
    break
   }
  }
  C.position.set(p.x+x*d,min(4.52,2.55+.48*(pull-d)+(zoom?.55:0)),p.z+z*d)
  C.lookAt(p.x-x*.72,1.02,p.z-z*.72)
  R.shadowMap.needsUpdate=true
  R.render(room,C)
 }
 function near(p){
  // Keep the action available all the way from the marker to the door.
  if(current)return null
  return venues.find(v=>Math.hypot(v.x-p.x,v.z-p.z)<2.25||
   (abs(v.x-p.x)<1.86&&p.z>=v.z-3&&p.z<v.z))||null
 }
 return {furnish,get active(){return current},near,enter,tick,leave,draw}
}
