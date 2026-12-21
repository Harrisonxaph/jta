import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,InstancedMesh,Object3D,PlaneGeometry,TorusGeometry,MeshPhongMaterial} from 'three'
import {causeway} from './airport.js'

const {PI,abs,cos,sin,hypot,min,max,exp}=Math
const seaLevel=-.42
export const docks=[
 {name:'Ferry Pier',walk:[-29,1.8],berth:[-29,8],heading:PI},
 {name:'Container Port',walk:[150,153.6],berth:[150,162],heading:PI},
 {name:'Airport',walk:[-5.8,-219],berth:[-14,-219],heading:PI/2},
 {name:'Eastport',walk:[800,153.6],berth:[800,162],heading:PI},
 {name:'Paradise Island',walk:[1000,153.6],berth:[1000,162],heading:PI}
]
export const circuit=[
 [-33,27],[-52,70],[-31,116],[16,149],[96,134],[150,178],[230,197],[305,173],
 [457,188],[604,174],[733,192],[856,182],[988,194],[1100,178],[1220,192],[1360,188],[1390,112],[1380,0],[1395,-120],[1356,-187],[1190,-198],[1020,-182],
 [864,-181],[760,-202],[633,-178],[527,-217],[424,-247],[354,-328],
 [256,-341],[168,-320],[72,-343],[-10,-329],[-42,-281],[-24,-220],[-62,-138],
 [-60,-53],[-62,2],[-46,24]
]

export function archHeading(i){
 const [x,z]=circuit[i],[u,v]=i?circuit[i-1]:docks[0].berth
 return Math.atan2(x-u,z-v)
}
export function throughArch(i,p){
 const [x,z]=circuit[i],a=archHeading(i)
 const dx=p.x-x,dz=p.z-z
 return abs(dx*sin(a)+dz*cos(a))<=2.4&&abs(dx*cos(a)-dz*sin(a))<=10
}

// Clearance around the hull, moored sailboats, bridge decks and seawalls.
export function seaEdge(x,z,r=0){
 return x< -205+r||x>1510-r||z< -425+r||z>310-r
}
export function openWater(x,z,sails=[]){
 const r=2.7
 if(seaEdge(x,z,r))return false
 if(x>=944-r&&x<=1356+r&&abs(z)<=156+r||x>=856&&x<=944&&abs(z)<=6+r)return false
 if(x>=-24.5-r&&x<=110+r&&abs(z)<=115+r)return false
 if(x>=144-r&&x<=856+r&&abs(z)<=156+r)return false
 if(x>=-8-r&&x<=356+r&&z>=-306-r&&z<=-206+r)return false
 if(z<=-106&&z>=-206&&(abs(x-causeway(z))<7+r||abs(x-350)<6+r))return false
 if(x>110&&x<144&&[-100,0,100].some(a=>abs(z-a)<6+r))return false
 if(x> -46.5-r&&x< -24&&abs(z)<3.5+r||hypot(x+39,z)<6+r)return false
 if(hypot(x+24,z+82)<11+r||hypot(x+24,z-79)<11+r)return false
 for(const [a,b] of sails)if(abs(x-a)<1+r&&abs(z-b)<2.8+r)return false
 return true
}

// Short integration steps keep steering and shore contact consistent on slower phones.
export function helm(craft,sails,jet=false){
 const p=craft.position
 let speed=0,rudder=0,slip=0
 function stop(){speed=rudder=slip=0;craft.rotation.x=craft.rotation.z=0}
 function update(dt,throttle,steer,brake){
  const n=Math.ceil(dt*60)
  for(let i=0;i<n;i++){
   const h=dt/n
   const power=throttle*speed<0?27:throttle>0?(jet?22:16):9
   speed=brake?speed*exp(-h*4.6):(speed+throttle*h*power)*exp(-h*((throttle?.13:.81)+abs(speed)*.01))
   speed=max(-9,min(jet?38:34,speed))
   if(abs(speed)<.12&&(!throttle||brake))speed=0
   rudder+=(steer-rudder)*(1-exp(-h*9))
   const yaw=rudder*(jet?1.32:1)*(speed<-.4?-1:1)*(1.36+min(abs(speed)*.13,.97))/(1+abs(speed)*.026)
   craft.rotation.y+=yaw*h
   slip=(slip+speed*yaw*h)*exp(-h*5.5)
   const a=craft.rotation.y
   const dx=(-sin(a)*speed+cos(a)*slip)*h,dz=(-cos(a)*speed-sin(a)*slip)*h
   const freeX=openWater(p.x+dx,p.z,sails)
   if(freeX)p.x+=dx
   const freeZ=openWater(p.x,p.z+dz,sails)
   if(freeZ)p.z+=dz
   if((!freeX&&abs(dx)>abs(dz))||(!freeZ&&abs(dz)>=abs(dx))){
    speed*=-.18;slip=0
   }
   craft.rotation.z+=(-rudder*speed*.0065-craft.rotation.z)*(1-exp(-h*6))
   craft.rotation.x+=((speed*.0029+(throttle>0&&!brake?.032:0))-craft.rotation.x)*(1-exp(-h*5))
  }
 }
 return {get speed(){return speed},stop,update}
}

function speedboat({S,group,box,cyl,rod,sign,white,dark,gold,batch}){
 const craft=group(S),red=0xed3829,teal=0x0096ae,metal=0xaec6d5
 craft.rotation.order='YXZ'
 // Each station describes the bow-to-stern profile as [z, half-beam, sheer].
 const stations=[[-3.48,.04,.32],[-3.03,.59,.22],[-2.15,1.04,.08],[-1.02,1.29,0],[1.3,1.31,0],[2.43,1.19,.04]]
 function strip(color,edge){
  const positions=[],indices=[]
  for(const [z,w,h] of stations){
   const n=positions.length/3
   for(const [x,y] of edge)positions.push(x*w,y+h,z)
   if(n)indices.push(n-2,n,n-1,n-1,n,n+1)
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new Float32BufferAttribute(new Float32Array(positions.length/3*2),2))
  geo.setIndex(indices);geo.computeVertexNormals()
  craft.add(new Mesh(geo,new MeshPhongMaterial({color})))
 }
 for(let side of [-1,1]){
  const rail=[[0,-.55],[.81,-.15],[.93,.16],[.955,.26],[1,.59],[1,.68],[.96,.76]]
  for(const [i,color] of [dark,teal,white,red,dark,white].entries()){
   const edge=rail.slice(i,i+2).map(([x,y])=>[x*side,y])
   strip(color,side>0?edge.reverse():edge)
  }
 }
 strip(white,[[-.96,.76],[.96,.76]])
 strip(red,[[-.48,.772],[.48,.772]])
 strip(gold,[[-.075,.78],[.075,.78]])
 box(craft,red,0,.365,2.4,2.31,.86,.17,.08)
 box(craft,dark,0,.79,.43,2.14,.11,2.82,.05)
 box(craft,0xbc7751,0,.85,.39,1.93,.04,2.58)
 for(let i=-3;i<=3;i++)box(craft,0x854433,i*.25,.877,.37,.017,.01,2.4)
 box(craft,dark,0,1.01,-.74,2,.41,.38,.07)
 for(const i of [-1,1]){
  box(craft,red,1.1*i,.88,.46,.24,.31,2.96,.08)
  box(craft,white,1.1*i,1.03,.47,.23,.065,2.87,.03)
  rod(craft,metal,[1.09*i,.96,-1.23],[.96*i,1.62,-.69],.048)
  rod(craft,metal,[.96*i,1.62,-.69],[1.1*i,1.03,.36],.044)
  rod(craft,metal,[1.09*i,.83,-1.01],[.69*i,1.06,-2.36],.032)
  rod(craft,metal,[.69*i,1.06,-2.36],[0,1.11,-3.28],.032)
  box(craft,i<0?red:0x00ee7f,i*1.14,1.09,-.41,.15,.08,.28,.04)
  box(craft,white,.49*i,.94,.46,.91,.16,.92,.07)
  box(craft,teal,.49*i,1.19,.92,.91,.64,.18,.08).rotation.x=.16
  box(craft,white,.49*i,1.48,.96,.82,.16,.21,.07)
  box(craft,white,.49*i,.97,1.61,.91,.19,.77,.08)
  const motor=group(craft,.66*i,0,2.66)
  box(motor,dark,0,.1,0,.31,1.1,.38)
  box(motor,dark,0,.72,0,.61,.8,.76,.14)
  box(motor,teal,0,.77,0,.62,.18,.77,.06)
  box(motor,metal,0,1.1,0,.41,.04,.44)
  for(let k=0;k<3;k++)box(motor,metal,0,.91+k*.048,.372,.33,.017,.02)
 }
 rod(craft,metal,[-.96,1.62,-.69],[.96,1.62,-.69],.043)
 const wheel=new Mesh(new TorusGeometry(.205,.023,6,22),new MeshPhongMaterial({color:dark}))
 wheel.position.set(-.48,1.28,-.38);wheel.rotation.x=.64;craft.add(wheel)
 cyl(craft,metal,-.48,1.26,-.39,.06,.15).rotation.x=PI/2
 box(craft,new MeshBasicMaterial({color:0x69cbe7,opacity:.44,transparent:true}),0,1.26,-.96,1.99,.85,.03).rotation.x=.69
 sign(craft,'SALTY',0,.56,2.502,.71,.24,'#142d4b','#ffca28')
 batch(craft,true)
 return craft
}

// Recycle a single instanced mesh of foam streaks fixed to the water as the hull turns.
export function wake(S){
 const count=140,foam=new InstancedMesh(new PlaneGeometry(1,1),new MeshBasicMaterial({color:0xe6ffff,transparent:true,opacity:.78,depthWrite:false}),count)
 const mark=new Object3D(),drops=Array.from({length:count},()=>({age:2}))
 foam.frustumCulled=false;foam.visible=false;S.add(foam)
 let index=0,travel=0
 return function(dt,craft,speed){
  if(!foam.visible&&!speed)return
  const p=craft.position,a=craft.rotation.y
  travel+=dt*abs(speed)
  while(travel>.63){
   travel-=.63
   for(const side of [-1,0,1]){
    const d=drops[index]
    d.seed=sin(index*41.42);d.age=0;d.a=a;d.side=side;d.power=min(1,abs(speed)/19)
    d.x=p.x+sin(a)*(2.2-travel)*Math.sign(speed)+cos(a)*side
    d.z=p.z+cos(a)*(2.2-travel)*Math.sign(speed)-sin(a)*side
    index=(index+1)%count
   }
  }
  let n=0
  for(const d of drops){
   d.age+=dt
   if(d.age>=1)continue
   const f=d.age,spread=d.side*f*(1.9+d.power*2.7+.47*d.seed),scale=(1-f)*d.power
   mark.position.set(d.x+cos(d.a)*spread,seaLevel+.038+sin(f*PI)*.035,d.z-sin(d.a)*spread)
   mark.rotation.set(-PI/2,d.a+d.side*.24+.21*d.seed,0,'YXZ')
   mark.scale.set((d.side?.51:1.54)*scale*(.86+.28*d.seed),.37+scale*(.87+.28*d.seed),1)
   mark.updateMatrix();foam.setMatrixAt(n++,mark.matrix)
  }
  foam.count=n;foam.visible=n>0
  if(n)foam.instanceMatrix.needsUpdate=true
 }
}

export function marina(options){
 const {S,dog,car,vehicles,box,group,cyl,batch,sign,white,dark,gold,sails,jobs,blocked}=options
 const salty=speedboat(options),ski=group(S),trail=wake(S)
 box(ski,0x103152,0,.19,0,1.08,.44,2.77,.2)
 box(ski,0x1de4ba,0,.44,-.15,1.14,.28,2.69,.13)
 box(ski,dark,0,.62,.34,.57,.23,1.54,.1)
 box(ski,white,0,.71,-.68,.78,.62,.82,.16).rotation.x=.32
 box(ski,dark,0,1.01,-.54,1,.08,.08)
 batch(ski,true);ski.visible=false
 let craft=salty,motor=helm(craft,sails)
 function swap(){
  if(aboard)return
  craft.visible=false;craft=craft===salty?ski:salty;craft.visible=true
  motor=helm(craft,sails,craft===ski);park(port)
 }
 let aboard=false,port=docks[0]
 const bases=group(S)
 for(const [i,dock] of docks.entries()){
  const [x,z]=dock.walk
  const stand=group(bases,x,0,z)
  stand.rotation.y=i===2?-PI/2:0
  for(let k=0;k<4;k++)box(stand,k%2?0xa76635:0xc2844c,0,.06,1.3+k*.68,5.6,.18,.65)
  for(const side of [-1,1]){
   cyl(stand,dark,2.61*side,.06,3.3,.16,2)
   cyl(stand,gold,2.61*side,.95,3.3,.17,.29)
  }
  const post=group(stand,3.82,0,1.54)
  cyl(post,0x106482,0,1.03,0,.115,3.6)
  box(post,dark,0,2.54,0,3.04,.83,.16)
  for(const side of [-1,1])sign(post,'SPEEDBOAT',0,2.54,side*.09,2.94,.69,'#ffe453','#142e45',side===1?0:PI)
 }
 batch(bases)
 function park(dock){
  port=dock;aboard=false;motor.stop()
  craft.position.set(dock.berth[0],seaLevel,dock.berth[1])
  craft.rotation.y=dock.heading
 }
 function reset(){if(aboard)S.add(dog);park(docks[0])}
 reset()
 function ready(){return !aboard&&hypot(dog.position.x-port.walk[0],dog.position.z-port.walk[1])<4.2}
 function board(){
  aboard=true;craft.add(dog)
  dog.position.set(craft===ski?0:-.49,craft===ski?.74:1.01,.36);dog.rotation.y=0
  jobs.toast('Brake near an anchor to dock')
 }
 function nearby(){return docks.find(({berth:[x,z]})=>hypot(x-craft.position.x,z-craft.position.z)<11)}
 function dock(){
  const target=nearby()
  if(!target){jobs.toast('Find an anchor on the map');return}
  if(abs(motor.speed)>5){jobs.toast('Brake before docking');return}
  const [x,z]=target.walk
  for(const offset of [0,1.75,-1.75,3.4,-3.4]){
   const a=x+(target===docks[2]?0:offset),b=z+(target===docks[2]?offset:0)
   if(blocked(a,b,.37)||vehicles.hit(a,b,.38)||hypot(a-car.position.x,b-car.position.z)<2.82)continue
   park(target);S.add(dog);dog.position.set(a,0,b);dog.rotation.y=target.heading+PI
   jobs.toast(target.name+' · Docked')
   return true
  }
  jobs.toast('Landing blocked')
 }
 function update(dt,f,s,brake,time){
  if(aboard)motor.update(dt,f,s,brake)
  craft.position.y=seaLevel+.048*sin(time*2.7)+min(1,abs(motor.speed)/24)*(.11+.035*sin(time*10))
  trail(dt,craft,motor.speed)
 }
 function draw(m){
  m.save()
  for(const dock of docks){
   const [x,z]=dock.berth
   m.save();m.translate(x,z)
   m.beginPath();m.arc(0,0,7,0,7)
   m.fillStyle=dock===port&&!aboard?'#124b39':'#103957';m.fill()
   m.strokeStyle=dock===port&&!aboard?'#63ffe0':'#fff';m.lineWidth=1.3;m.stroke()
   m.beginPath();m.arc(0,-3,1.45,0,7);m.moveTo(0,-1.5);m.lineTo(0,4)
   m.moveTo(-2.2,-.4);m.lineTo(2.2,-.4);m.moveTo(-4,.85);m.quadraticCurveTo(0,7,4,.85)
   m.stroke();m.restore()
  }
  m.restore()
 }
 return {swap,get jet(){return craft===ski},get craft(){return craft},board,dock,ready,reset,update,draw,get active(){return aboard},get speed(){return motor.speed},
  get port(){return port},get label(){return nearby()?(abs(motor.speed)>5?'Brake to dock':'Dock') : ''}}
}
