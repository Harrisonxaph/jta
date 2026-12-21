import {obstacles} from './spatial.js'
import {outside} from './island.js'
import {elevation} from './walking.js'
import {wake,seaEdge} from './boat.js'

// Use the actual shore geometry, independent of the traffic and GPS graph.
export function afloat(x,z){
 if(x>=-24.5&&x<=110&&Math.abs(z)<=115)return false
 if(x>=-46.5&&x< -24.5&&Math.abs(z)<=3.5)return false
 return outside(x,z,0)
}

export function freeTravel(blocks,posts,footprints,sails){
 // Park lawns, flowers, fields and street furniture are not walls.
 const solids=blocks.filter(b=>!b.walkable)
 for(const b of footprints)if(b[2]>=2.5&&b[3]>=2.5&&b[0]<100)solids.push(b)
 for(const [x,z] of sails)solids.push([x,z,.95,2.77])
 for(const z of [-100,0,100])for(const x of [114,136])for(const side of [-1,1])solids.push([x,z+side*6,.44,.44])
 const hit=obstacles(solids,posts)
 return (x,z,r)=>seaEdge(x,z,r)||hit(x,z,r)||
  (x< -11&&(Math.hypot(x+24,z+82)<11+r||Math.hypot(x+24,z-79)<11+r))
}

export function buoyancy({S,group,box,batch,car,vehicles,lawns}){
 const wash=wake(S),floats=group(S)
 const pontoons=[-1,1].map(side=>{
  const g=group(floats)
  box(g,0x183249,0,0,0,.52,.52,4.14,.245)
  box(g,0xff9023,0,.12,0,.49,.32,3.98,.15)
  for(const z of [-1.22,1.22]){
   box(g,0x162336,0,.08,z,.54,.48,.21,.066)
   box(g,0xaed4de,-side*.27,.14,z,.77,.13,.18)
  }
  batch(g,true)
  return g
 })
 floats.visible=false
 return function(dt,time,driving,speed,airborne){
  const p=car.position,water=afloat(p.x,p.z)&&!airborne
  floats.visible=water
  if(water){
   p.y=-.75+.049*Math.sin(time*3.1)
   floats.position.copy(p);floats.position.y+=.39
   floats.rotation.y=car.rotation.y
   const span=vehicles.bike?.55:1.26
   pontoons[0].position.x=-span;pontoons[1].position.x=span
   floats.scale.z=vehicles.bike?.66:1
  }else if(!airborne&&p.y===0)p.y=elevation(p.x,p.z,lawns)
  wash(dt,car,water&&driving?speed:0)
 }
}

// A single static batch per stretch of buoy line. Only nearby lines are drawn.
export function channel({S,group,cyl,batch}){
 const banks=[]
 for(const [x,z,dx,dz,length] of [[-205,-425,1,0,1715],[-205,310,1,0,1715],[-205,-425,0,1,735],[1510,-425,0,1,735]]){
  const line=group(S)
  for(let d=0;d<length;d+=14){
   const a=x+d*dx,b=z+d*dz
   cyl(line,0xff5322,a,-.12,b,.65,.76,.35,8)
   cyl(line,0xfff6d2,a,.39,b,.3,.28,.25,8)
   cyl(line,0xff5322,a,.74,b,.25,.44,.03,8)
  }
  batch(line,true)
  banks.push({line,x,z,dx})
 }
 return p=>{
  for(const {line,x,z,dx} of banks)line.visible=Math.abs(dx?p.z-z:p.x-x)<210
 }
}
