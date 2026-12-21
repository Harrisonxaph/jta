import {Mesh,RingGeometry,BoxGeometry,MeshPhongMaterial,IcosahedronGeometry,MeshBasicMaterial,Object3D,InstancedMesh,Group} from 'three'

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
  const burst=new Mesh(geo,new MeshBasicMaterial({color:0xffefad,transparent:true,depthWrite:false}))
  const ring=new Mesh(new RingGeometry(.92,1,40),new MeshBasicMaterial({color:0xffc639,transparent:true,depthWrite:false,side:2}))
  const shards=new InstancedMesh(new BoxGeometry(1,1,1),new MeshPhongMaterial({color:0x352937}),10)
  shards.frustumCulled=false
  ring.rotation.x=-Math.PI/2;ring.position.y=.22;burst.position.y=1.12
  root.add(sparks,cloud,burst,ring,shards);S.add(root);root.visible=false
  pool.push({root,husk,sparks,cloud,burst,ring,shards})
 }
 // bare leaves no burnt-out husk: a blast that hit open ground.
 function explode(p,yaw,bike,bare=false){
  const w=pool[pointer++%pool.length]
  w.root.position.copy(p);w.root.rotation.y=yaw
  w.husk.visible=!bare
  w.husk.scale.set(bike?.38:1,bike?.55:1,bike?.55:1)
  w.root.visible=true;w.t=0
  w.husk.position.y=0;w.sparks.visible=w.shards.visible=w.cloud.visible=false
  w.burst.visible=true;w.burst.scale.setScalar(.8);w.burst.material.opacity=1
  w.ring.visible=false
  effects.onBlast?.(p,bike,bare)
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
   const {burst,ring,shards}=w
   burst.visible=t<.46;burst.scale.setScalar(.85+Math.sin(Math.min(1,t/.46)*Math.PI)*2.8)
   burst.material.opacity=Math.max(0,1-t/.46)
   ring.visible=t<.65;ring.scale.setScalar(1+8*(1-Math.exp(-t*3)))
   ring.material.opacity=Math.max(0,1-t/.65)
   shards.visible=t<2.6
   if(shards.visible){
    for(let i=0;i<10;i++){
     const a=i*2.4,v=5+i%5,landing=(v+Math.sqrt(v*v+24))/15
     const u=Math.min(t,landing+.42),bounce=Math.max(0,u-landing)
     const r=(1.3+i%4)*u
     const y=bounce?bounce*(3.15-7.5*bounce):.8+u*(v-7.5*u)
     pose.position.set(r*Math.cos(a),.17+y,r*Math.sin(a))
     pose.rotation.set(u*6,a+u*4,u*9)
     pose.scale.set(.35+i%2*.14,.12,.25).multiplyScalar(Math.min(1,(2.6-t)*3))
     pose.updateMatrix();shards.setMatrixAt(i,pose.matrix)
    }
    shards.instanceMatrix.needsUpdate=true
   }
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
   cloud.visible=true
   for(let i=0;i<12;i++){
    const u=(t*.48+i/12)%1
    pose.position.set(Math.sin(i*4)*.83+u*.8,.9+u*5,Math.cos(i*3))
    pose.scale.setScalar(Math.min(1,t*2,7-t)*(.32+u*.75))
    pose.updateMatrix();cloud.setMatrixAt(i,pose.matrix)
   }
   cloud.instanceMatrix.needsUpdate=true
  }
 }
 const effects={tick,explode}
 return effects
}

// Shared models keep the number of draw calls proportional to the visible block.
export function furniture({S,group,box,cyl,batch,blocked,note}){
 const items=[],models=[]
 for(let i=0;i<3;i++){
  const g=group(S),dark=0x273948
  if(!i){
   g.name='hydrant'
   cyl(g,0xd73429,0,.55,0,.19,.92,.17,10)
   cyl(g,0xf74c34,0,1.06,0,.23,.28,.069,10)
   cyl(g,0xf1cd45,0,.78,0,.23,.085)
   cyl(g,0xf75030,0,.62,0,.12,.64).rotation.z=Math.PI/2
  }else if(i===1){
   g.name='street bin'
   cyl(g,0x1d856d,0,.59,0,.34,.97,.37,10)
   cyl(g,dark,0,1.09,0,.39,.14,.36,10)
   cyl(g,0x58e7ad,0,.84,0,.38,.085,.38,10)
  }else{
   g.name='mailbox'
   box(g,dark,0,.58,0,.23,1,.24)
   box(g,0x2665ab,0,1.15,0,.73,.75,.65,.09)
   box(g,0xffce3b,0,1.18,0,.75,.18,.66)
   box(g,dark,0,1.25,.335,.5,.068,.032)
  }
  batch(g,true);S.remove(g);models.push(g)
 }
 for(const x of [0,50,100,150,200,250,300,350,400,450,500,550,600,650,700,750,800,850]){
  for(let z=x<150?-89:-139;z<=(x<150?95:145);z+=25){
   const a=x+(z%2?4.72:-4.72)
   if(blocked(a,z,.47))continue
   const i=items.length%3,g=models[i].clone()
   g.position.set(a,.08,z);S.add(g);g.visible=false
   items.push({g,x:a,z,age:-1})
  }
 }
 let lastX,lastZ
 return (dt,p,drive,speed)=>{
  const deltaX=p.x-lastX,deltaZ=p.z-lastZ,travel=Math.hypot(deltaX,deltaZ)
  lastX=p.x;lastZ=p.z
  const moving=travel>.005&&travel<5
  const vx=moving?deltaX/travel:0,vz=moving?deltaZ/travel:0
  for(const item of items){
   const {g,x,z}=item,dx=x-p.x,dz=z-p.z,d=dx*dx+dz*dz
   if(item.age>=0){
    const t=item.age+=dt
    if(t>34&&d>16){item.age=-1;g.position.set(x,.08,z);g.rotation.set(0,0,0);g.scale.setScalar(1)}
    else{
     g.visible=t<3&&d<60**2
     if(g.visible){
      const u=Math.min(1,t),r=(1-(1-u)**2)*item.travel
      g.position.set(x+item.dx*r,.08+u*(1-u)*6.5+.3*u,z+item.dz*r)
      g.rotation.set(7.85*u,item.dx*u*5,0)
      g.scale.setScalar(Math.min(1,3-t))
     }
     continue
    }
   }
   g.visible=d<60**2
   if(!drive||Math.abs(speed)<3||d>5.8||p.y>.55)continue
   if(moving&&Math.abs(dx*vz-dz*vx)>1.33)continue
   const h=Math.hypot(dx,dz)||1
   item.dx=moving?vx:dx/h;item.dz=moving?vz:dz/h
   item.travel=Math.min(8,Math.abs(speed)*.4);item.age=0
   note(238,.16,.12,'sawtooth',.18)
  }
 }
}
