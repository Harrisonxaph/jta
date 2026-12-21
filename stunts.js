import {IcosahedronGeometry,InstancedMesh,PlaneGeometry,MeshBasicMaterial,Object3D,Vector3} from 'three'

// Each jump has a mirrored approach so it works from either direction.
export const jumps=[[352.4,-72,0],[248,152.4,1],[202,-151.9,1],[97.8,24,0],[127,-102.6,1]]
export function ramp(x,z){
 for(const [a,b,side] of jumps){
  const u=Math.abs(side?x-a:z-b),v=Math.abs(side?z-b:x-a)
  if(u<5&&v<2)return (5-u)*.25*Math.min(1,(2-v)*3)
 }
 return 0
}
export function stunts({S,G,box,group,batch,car,jobs,music,$}){
 for(const [x,z,side] of jumps){
  const base=group(G,x,0,z)
  base.rotation.y=side?Math.PI/2:0
  for(const direction of [-1,1]){
   const g=group(base,0,.564,direction*2.5)
   g.rotation.x=direction*Math.atan(.25)
   box(g,0x243644,0,0,0,3.98,.12,5.15)
   for(const i of [-1,1]){
    box(g,0xff9632,1.79*i,.07,0,.22,.04,5.15)
    for(const k of [-1.6,0,1.6])box(g,0xffde30,i*.68,.083,k,1.61,.045,.36).rotation.y=-direction*i*.45
   }
  }
  box(base,0x243644,0,.31,0,3.9,.61,4.9)
 }
 batch(G)
 const tracks=new InstancedMesh(new PlaneGeometry(.21,1),new MeshBasicMaterial({color:0x15141a,opacity:.57,transparent:true,depthWrite:false}),360)
 tracks.frustumCulled=false;tracks.count=0;S.add(tracks)
 const mark=new Object3D(),last=new Vector3()
 const tyre=new Vector3(),previous=[new Vector3(),new Vector3()]
 let marking=false
 const mist=new InstancedMesh(new IcosahedronGeometry(1),new MeshBasicMaterial({
  color:0xd9e4ed,opacity:.23,transparent:true,depthWrite:false
 }),24)
 mist.frustumCulled=false;mist.visible=false;S.add(mist)
 const clouds=Array.from({length:24},()=>({p:new Vector3(),age:1}))
 let cloud=0,wait=0
 function smoke(dt){
  wait-=dt
  mist.count=0
  for(const puff of clouds){
   if(puff.age>=1)continue
   const age=puff.age+=dt*1.6
   if(age>=1)continue
   mark.position.copy(puff.p)
   mark.position.y+=age*.65
   mark.scale.setScalar((.13+age*.48)*Math.min(1,(1-age)*3))
   mark.rotation.set(age*2,age*4,age)
   mark.updateMatrix()
   mist.setMatrixAt(mist.count++,mark.matrix)
  }
  mist.visible=mist.count>0
  if(mist.visible)mist.instanceMatrix.needsUpdate=true
 }
 let index=0,vy=0,flying=false,metres=0,drift=0,above=0,grace=0,launch=-1
 function clear(){marking=flying=false;vy=above=drift=metres=grace=0;car.position.y=0;last.copy(car.position)}
 function update(dt,drive,speed,slide){
  const p=car.position,h=car.rotation.y,d=Math.hypot(p.x-last.x,p.z-last.z)
  smoke(dt)
  const ground=ramp(p.x,p.z)
  if(!drive||d>4){clear();p.y=ground;return}
  const rate=(ground-above)/Math.max(dt,.001)
  if(!flying){
   if(vy>2.65&&rate<0&&above>.84){flying=true;metres=0;launch=jumps.findIndex(([a,b])=>Math.hypot(p.x-a,p.z-b)<9)}
   else{p.y=ground;vy=rate;car.rotation.x+=Math.sign(speed)*Math.atan(rate/Math.max(3,Math.abs(speed)))}
  }
  if(flying){
   vy-=14*api.gravity*dt
   p.y+=vy*dt
   metres+=d
   car.rotation.x=Math.sign(speed)*Math.atan(vy/Math.max(8,Math.abs(speed)))
   if(p.y<=ground||d<.01){
    if(metres>6&&Math.abs(speed)>6){
     const cash=Math.floor(metres)*5
     jobs.earn(cash);jobs.toast('Jump  '+Math.round(metres)+'m  +$'+cash)
     api.onJump?.(metres,launch)
     music.note(480,.34,.15,'sine',2)
    }
    flying=false;p.y=ground;vy=0
   }
  }
  const skid=!flying&&!ground&&Math.abs(slide)>2.1&&Math.abs(speed)>6&&d>.01
  if(skid){
   drift+=d;grace=.32
   for(const i of [-1,1]){
    const start=previous[i===1?1:0]
    tyre.set(p.x+Math.sin(h)*1.41+i*.91*Math.cos(h),.048,p.z+Math.cos(h)*1.41-i*.91*Math.sin(h))
    if(wait<=0){
     const puff=clouds[cloud++%clouds.length]
     puff.p.copy(tyre);puff.age=0
    }
    if(!marking){start.copy(tyre);continue}
    mark.position.lerpVectors(start,tyre,.5)
    mark.rotation.set(-Math.PI/2,Math.atan2(tyre.x-start.x,tyre.z-start.z),0,'YXZ')
    mark.scale.set(1,start.distanceTo(tyre)+.03,1)
    start.copy(tyre);mark.updateMatrix()
    tracks.setMatrixAt(index,mark.matrix);index=(index+1)%360;tracks.count=Math.min(360,tracks.count+1)
   }
   if(wait<=0)wait=.055
   tracks.instanceMatrix.needsUpdate=true
  }else if(drift&&(grace-=dt)<=0){
   if(drift>5&&Math.abs(speed)>3){
    const cash=Math.floor(drift)*2
    jobs.earn(cash);jobs.toast('Drift  '+Math.floor(drift)+'m  +$'+cash)
    api.onDrift?.(drift)
   }
   drift=0
  }
  marking=skid;last.copy(p);above=ground
 }
 const api={update,clear,gravity:1,get flying(){return flying},get drifting(){return marking}}
 return api
}
