import {MeshBasicMaterial,MeshPhongMaterial,Mesh,BufferAttribute} from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// The town layout is fixed once loaded. Build connectivity once, but keep the
// police and GPS search state separate so each can follow its own destination.
const graphs=new WeakMap()
function streetGraph(blocked){
 if(graphs.has(blocked))return graphs.get(blocked)
 const index=new Map(),vertices=[]
 for(let x=-44;x<=354;x+=2)for(let z=-304;z<=154;z+=2){
  if(blocked(x,z,1.56))continue
  index.set(x*512+z,vertices.length)
  vertices.push({x,z,links:[]})
 }
 for(const [key,i] of index){
  const node=vertices[i]
  for(const step of [1024,2]){
   const j=index.get(key+step)
   if(j===undefined)continue
   const other=vertices[j]
   if(blocked((node.x+other.x)/2,(node.z+other.z)/2,1.56))continue
   node.links.push(j)
   other.links.push(i)
  }
 }
 // Keep the original direction priority for deterministic cruiser dispatch.
 const rank=new Map([[1024,0],[-1024,1],[2,2],[-2,3]])
 const key=n=>n.x*512+n.z
 for(const n of vertices)n.links.sort((a,b)=>rank.get(key(vertices[a])-key(n))-rank.get(key(vertices[b])-key(n)))
 graphs.set(blocked,vertices)
 return vertices
}
export function roads(blocked){
 const graph=streetGraph(blocked)
 const cells=graph.map(({x,z},i)=>({x,z,i,next:null,steps:Infinity}))
 const queue=[]
 let previous
 return p=>{
  let goal,dist=Infinity
  for(const n of cells){
   const d=(p.x-n.x)**2+(p.z-n.z)**2
   if(d<dist){dist=d;goal=n;if(d<1)break}
  }
  if(goal===previous)return queue
  previous=goal
  for(const n of queue){n.steps=Infinity;n.next=null}
  goal.steps=0
  queue.length=0;queue.push(goal)
  for(const n of queue)for(const id of graph[n.i].links){
   const m=cells[id]
   if(m.steps===Infinity){m.next=n;m.steps=n.steps+1;queue.push(m)}
  }
  return queue
 }
}
// Bake the car's opaque paint and wheels once. All patrol cars share this
// geometry, the glazing and the door decals. Only the flashers are independent.
function cruiser({car,box,sign,red,white,dark}){
 const unit=car.clone(),paint=new MeshPhongMaterial({color:0x102243})
 unit.position.set(0,0,0);unit.rotation.set(0,0,0)
 unit.traverse(o=>{if(o.material?.color.getHex()===red)o.material=paint})
 box(unit,0x18344b,0,1.32,.22,1.77,.76,1.82,.19)
 box(unit,white,0,1.71,.22,1.83,.13,1.68,.06)
 box(unit,dark,0,1.82,.22,1.52,.11,.35)
 for(const i of [-1,1]){
  box(unit,white,i*1.025,.79,0,.03,.43,1.85)
  sign(unit,'POLICE',i*1.05,.8,0,1.64,.38,'#102243','white',i*Math.PI/2)
 }
 sign(unit,'POLICE',0,1.35,1.145,1.37,.35,'white','#122138')
 const opaque=[],detail=[]
 unit.updateMatrixWorld(true)
 unit.traverse(o=>{
  if(!o.isMesh)return
  const mat=o.material
  if(mat.map||mat.transparent){detail.push(o);return}
  const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  geo.applyMatrix4(o.matrixWorld)
  if(!geo.attributes.color){
   const colors=new Float32Array(geo.attributes.position.count*3)
   for(let i=0;i<colors.length;i+=3)mat.color.toArray(colors,i)
   geo.setAttribute('color',new BufferAttribute(colors,3))
  }
  opaque.push(geo)
 })
 if(opaque.length){
  const shell=new Mesh(mergeGeometries(opaque),new MeshPhongMaterial({vertexColors:true}))
  shell.castShadow=shell.receiveShadow=true
  unit.clear();unit.add(shell,...detail)
 }
 return unit
}

export function police(options){
 const {S,box,blocked,$}=options
 const model=cruiser(options)
 const chase=roads(blocked),cutoff=roads(blocked)
 const squad=[0,1,2].map(i=>{
  const car=i?model.clone():model
  const lamps=[new MeshBasicMaterial(),new MeshBasicMaterial()]
  car.visible=false;car.name='cruiser';S.add(car)
  return {car,lamps,pos:car.position,age:0,delay:0,node:null}
 })
 // Add lights after cloning so each car has its own alternating pattern.
 for(const {car,lamps} of squad)for(const [i,lamp] of lamps.entries())
  box(car,lamp,i?.37:-.37,1.95,.22,.71,.18,.33,.06)
 let wanted=0,refresh=0,arrest=0,clock=0,notice=0
 let lastX,lastZ,vx=0,vz=0
 function report(){
  const i=Math.ceil(wanted)
  if(i<squad.length&&!squad[i].car.visible)squad[i].delay=i*1.45
  wanted=Math.min(3,i+1)
 }
 function stop(message=''){
  for(const unit of squad){unit.car.visible=false;unit.node=null;unit.delay=0}
  wanted=arrest=refresh=vx=vz=0;lastX=lastZ=undefined
  $('heat').textContent=message
  notice=message?2:0
 }

 // Dispatch from different approaches on the player's connected road network.
 // Never fall back to a point-blank spawn in a small isolated area.
 function dispatch(unit,i,p,drive,streets,intercept){
  const radius=drive?42+i*7:28+i*5
  const v=Math.hypot(vx,vz)
  let best=Infinity,spawn
  for(const n of streets){
   if(n.steps>radius*1.3)break
   const dx=n.x-p.x,dz=n.z-p.z,d=Math.hypot(dx,dz)
   if(d<radius||d>radius+14)continue
   let score=d-radius+n.steps*.12
   if(v>2){
    const along=(dx*vx+dz*vz)/(v*d)
    score+=18*(i===1?-along:i===2?Math.abs(along):along)
   }
   for(const other of squad)if(other.car.visible){
    const gap=Math.hypot(n.x-other.pos.x,n.z-other.pos.z)
    score+=gap<18?Infinity:Math.max(0,52-gap)
   }
   if(score<best){spawn=n;best=score}
  }
  if(!spawn)return
  unit.node=i===1?intercept.find(n=>n.i===spawn.i):spawn
  if(!unit.node)return
  unit.pos.set(spawn.x,0,spawn.z)
  const next=unit.node.next||p
  unit.car.rotation.y=Math.atan2(spawn.x-next.x,spawn.z-next.z)
  unit.car.visible=true;unit.age=0
 }
 function pursue(unit,i,dt,p,drive,level){
  const {car,pos,lamps}=unit
  const clearance=drive?4.1:2.55
  unit.age+=dt
  let travel=dt*((drive?13:5.25)+level*(drive?2.8:.95))
  while(travel>0&&unit.node&&Math.hypot(pos.x-p.x,pos.z-p.z)>clearance){
   const node=unit.node,dx=node.x-pos.x,dz=node.z-pos.z,d=Math.hypot(dx,dz)
   if(d<.001){if(!node.next)break;unit.node=node.next;continue}
   const angle=Math.atan2(-dx,-dz)-car.rotation.y
   car.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*11)
   const step=Math.min(d,travel),x=pos.x+dx*step/d,z=pos.z+dz*step/d
   // Queue behind a partner on narrow roads instead of stacking cars.
   if(squad.some(o=>o!==unit&&o.car.visible&&(x-o.pos.x)**2+(z-o.pos.z)**2<20))break
   pos.x=x;pos.z=z;travel-=step
  }
  const blink=(Math.floor(clock*6)+i)%2
  lamps[0].color.set(blink?0xff152f:0x54000b)
  lamps[1].color.set(blink?0x09245e:0x198bff)
 }
 function seen(pos,p,d){
  if(d>34)return false
  for(let i=1;i<d-1;i+=.8)
   if(blocked(pos.x+(p.x-pos.x)*i/d,pos.z+(p.z-pos.z)*i/d,.01))return false
  return true
 }
 function update(dt,p,drive,speed){
  clock+=dt
  if(!wanted){
   if(notice>0&&(notice-=dt)<=0)$('heat').textContent=''
   return false
  }
  const level=Math.ceil(wanted)
  // Lead the target by up to a second, stopping the projection at walls.
  if(lastX!==undefined&&dt>0){
   const dx=(p.x-lastX)/dt,dz=(p.z-lastZ)/dt
   if(Math.hypot(dx,dz)<46){
    const response=1-Math.exp(-dt*6)
    vx+=(dx-vx)*response;vz+=(dz-vz)*response
   }else vx=vz=0
  }
  lastX=p.x;lastZ=p.z
  for(let i=0;i<level;i++)squad[i].delay-=dt
  if((refresh-=dt)<=0){
   const streets=chase(p)
   refresh=.32
   let intercept
   if(level>=2||squad[1].car.visible){
    let x=p.x,z=p.z
    for(let k=1;k<=10;k++){
     const a=p.x+vx*k*.1,b=p.z+vz*k*.1
     if(blocked(a,b,1.55))break
     x=a;z=b
    }
    intercept=cutoff({x,z})
   }
   for(let i=0;i<level;i++){
    const unit=squad[i]
    if(!unit.car.visible&&unit.delay<=0)dispatch(unit,i,p,drive,streets,intercept)
   }
  }
  let closest=Infinity,caught=false
  for(const [i,unit] of squad.entries()){
   if(!unit.car.visible)continue
   pursue(unit,i,dt,p,drive,level)
   const d=Math.hypot(unit.pos.x-p.x,unit.pos.z-p.z)
   if(!seen(unit.pos,p,d)){
    if(i>=level)unit.car.visible=false
    continue
   }
   closest=Math.min(closest,d)
   if(unit.age>1&&d<(drive?5.7:4.15))caught=true
  }
  if(closest===Infinity)wanted=Math.max(0,wanted-dt/3)
  else if(closest>12)wanted=Math.max(0,wanted-dt/14)
  if(!wanted){stop('ESCAPED');return false}
  arrest=caught&&Math.abs(speed)<4?arrest+dt:0
  if(arrest>=2.25){stop('BUSTED!');return true}
  const status=arrest>.15?'MOVE '+(2.25-arrest).toFixed(1)+'s':
   closest===Infinity?'SEARCH '+Math.ceil(wanted*3)+'s':Math.round(closest)+' m'
  $('heat').textContent='★'.repeat(Math.ceil(wanted))+' '+status
  return false
 }
 function draw(m){
  for(const [i,{car,pos}] of squad.entries())if(car.visible){
   m.beginPath();m.arc(pos.x,pos.z,3.8,0,7)
   m.fillStyle=(Math.floor(clock*6)+i)%2?'#ff2635':'#0756ef';m.fill()
   m.strokeStyle='white';m.stroke()
  }
 }
 return {report,update,draw,stop,get wanted(){return wanted>0},get level(){return Math.ceil(wanted)}}
}
