import {BIKE} from './specials.js'

const {sin,cos,hypot,abs,min}=Math
const axles=[-1.12,0,1.12],bikeAxles=[-.72,0,.72]

// Use the same three probes for rotation, wall sliding and pushing.
export function footprint(x,z,h,bike,test){
 const s=sin(h),c=cos(h)
 for(const k of bike?bikeAxles:axles)if(test(x+k*s,z+k*c,bike?.47:1))return true
 return false
}

export function bumpers(others,inside,blocked){
 function touches(o,x,z,h,bike){
  const q=o.g.position
  return abs(x-q.x)<5&&abs(z-q.z)<5&&footprint(x,z,h,bike,
   (a,b)=>inside(o,a,b,bike?.44:.94))
 }
 function contact(x,z,h,bike,from){
  return others.some(o=>{
   if(!touches(o,x,z,h,bike))return false
   // A traffic car can nose into our bumper between physics steps.
   // Always allow motion that separates an existing overlap.
   const q=o.g.position
   return !from||(x-from.x)*(q.x-from.x)+(z-from.z)*(q.z-from.z)>=0||
    !touches(o,from.x,from.z,h,bike)
  })
 }
 // Plan the entire queue before committing. A wall at the far end must
 // stop every bumper, even if the first few cars have room to move.
 function push(p,h,bike,dx,dz,dt){
  const speed=hypot(dx,dz)
  if(!speed||!dt)return 0
  const queue=[]
  function gather(x,z,angle,narrow,sx,sz){
   for(const o of others){
    if(queue.includes(o)||!touches(o,x+sx,z+sz,angle,narrow))continue
    const q=o.g.position
    if((q.x-x)*sx+(q.z-z)*sz<=0)continue
    queue.push(o)
   }
  }
  gather(p.x,p.z,h,bike,dx*dt,dz*dt)
  if(!queue.length)return 0
  const cap=bike?1.4:3.2
  const scale=min(1,cap/speed)*dt
  for(const o of queue){
   const q=o.g.position
   gather(q.x,q.z,o.g.rotation.y,o.bike||o.k===BIKE,dx*scale,dz*scale)
  }
  const pace=min(speed,cap/(1+.38*(queue.length-1)))
  const sx=dx*dt*pace/speed,sz=dz*dt*pace/speed
  if(footprint(p.x+sx,p.z+sz,h,bike,blocked))return 0
  for(const o of queue){
   const q=o.g.position
   if(footprint(q.x+sx,q.z+sz,o.g.rotation.y,o.bike||o.k===BIKE,blocked))return 0
  }
  for(const o of queue){
   const q=o.g.position
   q.x+=sx;q.z+=sz
   if(o.route){o.yieldTime=.65;o.wait=0}
  }
  p.x+=sx;p.z+=sz
  return pace
 }
 return {contact,push}
}

// Recover a displaced traffic car's position along its rectangular route.
export function nearestLane([x,z,w,h],p){
 const a=min(w,Math.max(0,p.x-x)),b=min(h,Math.max(0,p.z-z))
 const lanes=[[x+a,z,a],[x+w,z+b,w+b],[x+a,z+h,2*w+h-a],[x,z+b,2*(w+h)-b]]
 const distance=([u,v])=>(u-p.x)**2+(v-p.z)**2
 return lanes.reduce((best,lane)=>distance(lane)<distance(best)?lane:best)
}
