import {Mesh,MeshBasicMaterial,RingGeometry,InstancedMesh,IcosahedronGeometry,Object3D} from 'three'

// Drive-through gantries. Each entry is [x, z, axis]. Axis 1 spans a road
// that runs east to west.
export const washes=[[0,-25,0],[250,25,0],[450,25,0],[625,50,1],[1000,25,0]]
export const palette=[0xe51e21,0x13c2ab,0xffcd28,0x8e55ff,0x162338,0xf67b21,0x56b6ff,0xfa4f94,0xf4f1e6,0x2e9b4f]
export function quote(level,damage=0){return level?150+150*level:damage?90:40}
// One visit: stop inside the ring, stay unseen and hold for the full cycle.
export function booth(duration=1.6){
 let hold=0,cool=0
 return {
  get hold(){return hold},get cool(){return cool},
  step(dt,{inside,speed,level,seen,cash,damage}){
   cool=Math.max(0,cool-dt)
   if(!inside){hold=0;return null}
   if(cool)return {hint:''}
   const price=quote(level,damage)
   if(Math.abs(speed)>1.5){hold=0;return {hint:'Stop for a respray · $'+price}}
   if(level&&seen){hold=0;return {hint:'Police are watching'}}
   if(cash<price){hold=0;return {hint:'Respray costs $'+price}}
   hold+=dt
   if(hold<duration)return {hint:'Spraying · '+Math.floor(100*hold/duration)+'%',working:true}
   hold=0;cool=12
   return {paid:price,cleared:level}
  }
 }
}
export function nextPaint(current,pick=Math.random()){
 const options=palette.filter(c=>c!==current)
 return options[Math.min(options.length-1,Math.floor(pick*options.length))]
}
export function respray({S,group,box,cyl,sign,batch,white,dark}){
 const teal=0x18b7a4,pink=0xff5f9e
 const rollers=[]
 for(const [x,z,axis] of washes){
  const g=group(S,x,0,z)
  g.rotation.y=axis?Math.PI/2:0
  for(const side of [-1,1]){
   box(g,teal,side*6.3,2.6,0,.5,5.2,.9,.1)
   box(g,white,side*6.3,.35,0,.8,.7,1.3,.1)
   box(g,pink,side*6.3,4.1,0,.56,.4,.96)
  }
  box(g,teal,0,5.35,0,13.6,.7,1,.12)
  box(g,white,0,5.02,0,13.2,.14,.7)
  for(const face of [-1,1])sign(g,'WAG & WAX',0,6.05,face*.12,6.4,1.15,'#ffffff','#ff5f9e',face<0?Math.PI:0)
  box(g,dark,0,6.05,0,6.6,1.3,.16)
  for(let i=-5;i<=5;i++)box(g,i%2?pink:white,i*1.08,4.45,0,.5,.95,.12)
  batch(g,true)
  for(const side of [-1,1]){
   const roller=cyl(g,side>0?pink:0x56d8ff,side*5.35,2.35,0,.52,4.1,.52,10)
   rollers.push(roller)
  }
  const ring=new Mesh(new RingGeometry(3.6,3.9,44),new MeshBasicMaterial({color:0xff7eb3}))
  ring.rotation.x=-Math.PI/2;ring.position.y=.2;g.add(ring)
 }
 const foam=new InstancedMesh(new IcosahedronGeometry(1,1),new MeshBasicMaterial({color:0xf4fbff,transparent:true,opacity:.8,depthWrite:false}),18)
 foam.frustumCulled=false;foam.visible=false;S.add(foam)
 const pose=new Object3D(),desk=booth()
 let bubbles=0
 function near(p){
  let best=null,d=Infinity
  for(const w of washes){
   const gap=Math.hypot(p.x-w[0],p.z-w[1])
   if(gap<d){d=gap;best=w}
  }
  return {wash:best,distance:d}
 }
 function tick(dt,t,p,drive,speed,state){
  for(const [i,r] of rollers.entries())r.rotation.y=t*(i%2?5:-5)
  const {wash,distance}=near(p)
  const result=desk.step(dt,{...state,inside:drive&&distance<3.9,speed})
  if(result?.working||result?.paid)bubbles=.9
  bubbles=Math.max(0,bubbles-dt)
  foam.visible=bubbles>0
  if(foam.visible){
   for(let i=0;i<18;i++){
    const u=(t*1.3+i/18)%1,a=i*2.4
    pose.position.set(wash[0]+Math.cos(a)*(1.1+u*1.3),.5+u*2.6,wash[1]+Math.sin(a)*(1.6+u*1.2))
    pose.scale.setScalar((.16+.22*u)*Math.min(1,bubbles*3))
    pose.updateMatrix();foam.setMatrixAt(i,pose.matrix)
   }
   foam.instanceMatrix.needsUpdate=true
  }
  return result
 }
 function draw(m){
  for(const [x,z] of washes){
   m.fillStyle='#ff5f9e';m.beginPath();m.arc(x,z,4.6,0,7);m.fill()
   m.fillStyle='white';m.font='bold 7px sans-serif';m.textAlign='center';m.fillText('W',x,z+2.6)
  }
 }
 return {tick,draw,nearest:p=>near(p).wash}
}
