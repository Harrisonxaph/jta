import {IcosahedronGeometry,MeshBasicMaterial,Object3D,InstancedMesh,Group} from 'three'

// Shared, bounded particles for fire, soot and tumbling wreckage.
export function wrecks({S,box,cyl,batch,note}){
 const pool=[]
 const fire=new MeshBasicMaterial({color:0xffad25})
 const soot=new MeshBasicMaterial({color:0x393541,transparent:true,opacity:.55,depthWrite:false})
 const geo=new IcosahedronGeometry(1,0)
 const pose=new Object3D()
 let pointer=0
 for(let k=0;k<3;k++){
  const root=new Group(),husk=new Group()
  root.add(husk)
  box(husk,0x38343a,0,.51,0,1.89,.63,4,.15)
  box(husk,0x19191e,0,.88,.1,1.52,.5,1.85)
  for(const i of [-1,1])for(const j of [-1,1])
   cyl(husk,0x161620,i*.9,.34,j*1.26,.32,.28,.32,10).rotation.z=Math.PI/2
  batch(husk,true)
  const sparks=new InstancedMesh(geo,fire,25),cloud=new InstancedMesh(geo,soot,12)
  sparks.frustumCulled=cloud.frustumCulled=false
  root.add(sparks,cloud);S.add(root);root.visible=false
  pool.push({root,husk,sparks,cloud})
 }
 function explode(p,yaw,bike){
  const w=pool[pointer++%pool.length]
  w.root.position.copy(p);w.root.rotation.y=yaw
  w.husk.scale.set(bike?.38:1,bike?.55:1,bike?.55:1)
  w.root.visible=true;w.t=0
  note(155,.75,.36,'sawtooth',.08)
  note(75,1,.3,'triangle',.18)
 }
 function tick(dt){
  for(const w of pool){
   const {root,sparks,cloud,husk}=w
   if(!root.visible)continue
   const t=w.t+=dt
   if(t>=7){root.visible=false;continue}
   husk.position.y=-Math.max(0,t-6)*1.6
   sparks.visible=t<2.3
   if(sparks.visible){
    for(let i=0;i<25;i++){
     const a=i*2.4,r=i<10?.75:t*(1+i%5)
     const y=i<10?.6+Math.sin(a+t*4)*.5:t*(6+i%7)-8*t*t
     pose.position.set(r*Math.sin(a),.55+y,r*Math.cos(a))
     pose.rotation.set(a,t*5,a+t)
     pose.scale.setScalar(i<10?.94*Math.min(1,t*6)*(1-t/2.3):.12)
     pose.updateMatrix();sparks.setMatrixAt(i,pose.matrix)
     sparks.setColorAt(i,fire.color.setHex([0xff5516,0xffc736,0xffffa5][i%3]))
    }
    fire.color.set(0xffffff);sparks.instanceColor.needsUpdate=sparks.instanceMatrix.needsUpdate=true
   }
   for(let i=0;i<12;i++){
    const u=(t*.48+i/12)%1
    pose.position.set(Math.sin(i*4)*.83+u*.8,.9+u*5,Math.cos(i*3))
    pose.scale.setScalar(Math.min(1,t*2,7-t)*(.32+u*.75))
    pose.updateMatrix();cloud.setMatrixAt(i,pose.matrix)
   }
   cloud.instanceMatrix.needsUpdate=true
  }
 }
 return {tick,explode}
}
