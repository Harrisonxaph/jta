import {InstancedMesh,PlaneGeometry,MeshBasicMaterial,Object3D,Vector3} from 'three'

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
 let index=0,vy=0,flying=false,metres=0,drift=0,above=0,grace=0
 function clear(){flying=false;vy=above=drift=metres=grace=0;car.position.y=0;last.copy(car.position)}
 function update(dt,drive,speed,slide){
  const p=car.position,h=car.rotation.y,d=Math.hypot(p.x-last.x,p.z-last.z)
  const ground=ramp(p.x,p.z)
  if(!drive||d>4){clear();p.y=ground;return}
  const rate=(ground-above)/Math.max(dt,.001)
  if(!flying){
   if(vy>2.65&&rate<0&&above>.84){flying=true;metres=0}
   else{p.y=ground;vy=rate;car.rotation.x+=Math.sign(speed)*Math.atan(rate/Math.max(3,Math.abs(speed)))}
  }
  if(flying){
   vy-=14*dt
   p.y+=vy*dt
   metres+=d
   car.rotation.x=Math.sign(speed)*Math.atan(vy/Math.max(8,Math.abs(speed)))
   if(p.y<=ground||d<.01){
    if(metres>6&&Math.abs(speed)>6){
     const cash=Math.floor(metres)*5
     jobs.earn(cash);jobs.toast('Jump  '+Math.round(metres)+'m  +$'+cash)
     music.note(480,.34,.15,'sine',2)
    }
    flying=false;p.y=ground;vy=0
   }
  }
  if(!flying&&!ground&&Math.abs(slide)>2.1&&Math.abs(speed)>6&&d>.01){
   drift+=d;grace=.32
   for(const i of [-1,1]){
    mark.position.set(p.x+Math.sin(h)*1.41+i*.91*Math.cos(h),.048,p.z+Math.cos(h)*1.41-i*.91*Math.sin(h))
    mark.rotation.set(-Math.PI/2,h,0,'YXZ')
    mark.scale.y=d+.25;mark.updateMatrix()
    tracks.setMatrixAt(index,mark.matrix);index=(index+1)%360;tracks.count=Math.min(360,tracks.count+1)
   }
   tracks.instanceMatrix.needsUpdate=true
  }else if(drift&&(grace-=dt)<=0){
   if(drift>5&&Math.abs(speed)>3){
    const cash=Math.floor(drift)*2
    jobs.earn(cash);jobs.toast('Drift  '+Math.floor(drift)+'m  +$'+cash)
   }
   drift=0
  }
  last.copy(p);above=ground
 }
 return {update,clear,get flying(){return flying}}
}
