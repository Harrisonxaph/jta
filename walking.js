import {InstancedMesh,CircleGeometry,MeshBasicMaterial,Object3D} from 'three'
import {outside} from './island.js'
import {obstacles} from './spatial.js'

export function beach(x,z,r=0){
 return x>=-24.45+r&&x<=-7&&Math.abs(z)<114.9-r&&Math.abs(z)>3.48
}
export function walking(blocks,posts,footprints){
 const lots=blocks.filter(b=>!b.walkable)
 const hit=obstacles([...lots,...footprints],posts)
 return (x,z,r)=>{
  if(beach(x,z,r)){
   if(Math.abs(z)<3.56+r&&x< -8.7+r)return true
   if(Math.hypot(x+24,z+82)<11+r||Math.hypot(x+24,z-79)<11+r)return true
  }else if(outside(x,z,r))return true
  return hit(x,z,r)
 }
}
export function elevation(x,z,blocks){
 if(beach(x,z))return x< -10?-.24:x< -9?0:.11
 if(x<=-8&&Math.abs(z)<3.5)return .14
 if(x<=-5&&x>=-9&&Math.abs(z)<=106)return .11
 if(blocks.some(([a,b,w,d])=>Math.abs(x-a)<w+.3&&Math.abs(z-b)<d+.3))return .13
 return 0
}

// Stamp two alternating pairs of paws at a fixed stride, independent of frame rate.
export function tracks(scene){
 const prints=new InstancedMesh(new CircleGeometry(1,8),new MeshBasicMaterial({color:0xc48e51}),32*4)
 prints.count=0;prints.frustumCulled=false;prints.visible=false
 const stamp=new Object3D()
 stamp.rotation.x=-Math.PI/2
 scene.add(prints)
 let index=0,lastX=Infinity,lastZ=Infinity
 return (p,h,walking)=>{
  prints.visible=p.x<10&&Math.abs(p.z)<135
  if(!walking||p.x>=-10||!beach(p.x,p.z)||Math.hypot(p.x-lastX,p.z-lastZ)<.46)return
  lastX=p.x;lastZ=p.z
  const side=index%2?1:-1
  for(let i=0;i<4;i++){
   const x=side*.15+(i?i-2:0)*.061,z=i?.21:.316
   stamp.position.set(p.x+x*Math.cos(h)+z*Math.sin(h),-.231,p.z+z*Math.cos(h)-x*Math.sin(h))
   stamp.scale.setScalar(i?.033:.076);stamp.updateMatrix()
   prints.setMatrixAt(index*4+i,stamp.matrix)
  }
  prints.count=Math.min(128,prints.count+4);index=(index+1)%32
  prints.instanceMatrix.needsUpdate=true
 }
}
