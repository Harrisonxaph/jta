import {MeshBasicMaterial,Vector3} from 'three'
const {abs,sin,cos,min,max}=Math

export function driveFX({S,car,vehicles,group,box,ball,dark,$}){
 const dust=Array.from({length:18},()=>{
  const mesh=ball(S,new MeshBasicMaterial({color:0xd9e1ea,transparent:true,depthWrite:false}),0,0,0,.08)
  mesh.visible=false
  return {mesh,age:1}
 })
 const panel=group(car);box(panel,vehicles.paintMaterial,0,0,.61,.075,.53,1.22,.035)
 box(panel,dark,0,.22,.93,.1,.047,.24)
 const trim=box(car,dark,0,.42,2.24,1.85,.13,.14)
 const loose=box(S,dark,0,0,0,1.85,.13,.14)
 panel.visible=trim.visible=loose.visible=false
 let age=1,side=1,last=0,broken=0,elapsed=0,index=0,previous
 const velocity=new Vector3()
 function open(direction){
  if(vehicles.rider)return
  side=direction;age=0
 }
 function tick(dt,driving,v,slide,burn,view){
  const model=vehicles.model
  if(model!==previous){last=0;previous=model}
  age+=dt
  panel.visible=age<.8&&!vehicles.rider
  if(panel.visible){
   panel.position.set(side*1.025,model.type==='Monster truck'?1.29:.79,-.67)
   panel.rotation.y=side*1.07*sin(age*Math.PI/.8)
  }
  trim.visible=!vehicles.rider&&vehicles.damaged<55
  trim.position.y=model.type==='Monster truck'?.93:.42
  if(!vehicles.rider&&last<55&&vehicles.damaged>=55){
   trim.getWorldPosition(loose.position);loose.rotation.copy(car.rotation)
   velocity.set(sin(car.rotation.y)*4,3.8,cos(car.rotation.y)*4)
   broken=3
  }
  last=vehicles.damaged
  loose.visible=broken>0
  if(loose.visible){
   broken-=dt
   velocity.y-=dt*12
   loose.position.addScaledVector(velocity,dt)
   if(loose.position.y<.15){loose.position.y=.15;velocity.multiplyScalar(.47);velocity.y=abs(velocity.y)}
   loose.rotation.y+=dt*velocity.length()*.45
  }
  if(driving&&car.position.y<.2&&(burn||abs(slide)>4)){
   elapsed+=dt
   if(elapsed>=.075){
    elapsed%=.075
    for(const i of [-1,1]){
     const puff=dust[index++%dust.length]
     puff.age=0
     car.localToWorld(puff.mesh.position.set(i*(vehicles.bike?.12:.94),.17,vehicles.rider?.85:1.41))
    }
   }
  }else elapsed=0
  for(const p of dust){
   p.age+=dt*1.55
   p.mesh.visible=p.age<1
   if(!p.mesh.visible)continue
   p.mesh.position.y+=dt*.77
   p.mesh.scale.setScalar(.18+p.age*.68)
   p.mesh.material.opacity=(1-p.age)*.43
  }
  const gauges=$('cluster')
  gauges.hidden=!driving||view!==2
  if(!gauges.hidden){
   const ratio=abs(v)/(model.maxSpeed||31)
   gauges.firstElementChild.textContent=(burn?'BURN':v<-.3?'R':min(6,1+Math.floor(ratio*6)))+'  ·  '+Math.round(abs(v)*3.6)+' KM/H'
   gauges.lastElementChild.style.width=(burn?100:min(100,ratio*100))+'%'
  }
 }
 return {open,tick}
}
