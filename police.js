import {MeshBasicMaterial,MeshPhongMaterial,Mesh,BufferAttribute} from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// The town layout is fixed once loaded. Build connectivity once, but keep the
// police and GPS search state separate so each can follow its own destination.
const graphs=new WeakMap()
function streetGraph(blocked){
 if(graphs.has(blocked))return graphs.get(blocked)
 const index=new Map(),vertices=[]
 for(let x=-44;x<=1354;x+=2)for(let z=-304;z<=154;z+=2){
  if(x>944&&Math.abs(x-Math.round(x/50)*50)>4&&Math.abs(z-Math.round(z/50)*50)>4)continue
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
 return bake(unit)
}
function bake(unit){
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

// Position a half-road barricade in front of a moving car. All painted pieces
// share one batch; only the two warning lights and sign are separate meshes.
function roadblock({S,car,box,sign,blocked,spike}){
 const gate=car.clone(false),dark=0x15273b,amber=0xff9c16,ivory=0xfff3cf
 gate.name='spike strip';gate.position.set(0,0,0);gate.rotation.set(0,0,0)
 box(gate,dark,0,.066,0,4.4,.115,.63)
 for(let i=-8;i<=8;i++){
  const tooth=box(gate,0xaec1d3,i*.226,.154,0,.183,.183,.37)
  if(tooth)tooth.rotation.z=Math.PI/4
 }
 for(const side of [-1,1]){
  const x=side*1.95
  box(gate,dark,x,.14,0,.48,.23,1.12)
  box(gate,dark,x,.76,0,.19,1.44,.18)
  box(gate,amber,x,1.4,0,.42,.17,.36)
  for(let i=0;i<2;i++){
   const slash=box(gate,amber,side*(1.28+i*.49),.81,.123,.25,.71,.028)
   if(slash)slash.rotation.z=side*.49
  }
  box(gate,ivory,x,.38,0,.22,.14,.21)
  for(let j=0;j<3;j++){
   const marker=box(gate,amber,side*.48,.048,2.6+j*1.8,1.12,.035,.17)
   if(marker)marker.rotation.y=-side*.48
  }
 }
 box(gate,dark,0,.81,0,4.38,.75,.2)
 sign(gate,'SPIKES',0,.81,.13,1.96,.6,'#172538','#ffda38')
 bake(gate)
 const red=new MeshBasicMaterial(),blue=new MeshBasicMaterial()
 box(gate,red,-1.95,1.67,0,.34,.37,.31)
 box(gate,blue,1.95,1.67,0,.34,.37,.31)
 S.add(gate);gate.visible=false
 let age=0,wait=.5,dx=0,dz=0,lastAlong=0,lastAcross=0
 function clear(delay=.5){gate.visible=false;wait=delay}
 function blocks(x,z){
  if(!gate.visible)return false
  x-=gate.position.x;z-=gate.position.z
  return Math.abs(x*dx+z*dz)<3.05&&Math.abs(-x*dz+z*dx)<3.42
 }
 function deploy(p,vx,vz,speed,level){
  const v=Math.hypot(vx,vz)
  if(v<6||speed<8)return
  dx=vx/v;dz=vz/v
  // Snap small steering corrections to the street's axis.
  if(Math.abs(dx)<.15){dx=0;dz=Math.sign(dz)}
  if(Math.abs(dz)<.15){dz=0;dx=Math.sign(dx)}
  const ahead=Math.max(42,speed*(level===5?1.82:2.12))
  const free=(along,across,r)=>!blocked(p.x+dx*along-dz*across,p.z+dz*along+dx*across,r)
  for(let d=3;d<ahead;d+=2)if(!free(d,0,1.16))return
  const nearby=[]
  for(const o of S.children){
   if(!o.visible||!(o.name==='cruiser'||o.name==='traffic'||o.name==='parked'))continue
   const x=o.position.x-p.x,z=o.position.z-p.z
   if(Math.abs(x*dx+z*dz-ahead)<5.5)nearby.push(z*dx-x*dz)
  }
  // Leave a full car-width bypass with space to enter and leave the lane.
  for(const shift of [0,.72,1.44])for(const side of [-1,1]){
   const offset=-shift*side,lane=offset+side*3.95
   if(!free(ahead,offset,1.2)||!free(ahead,offset-1.94,.57)||!free(ahead,offset+1.94,.57))continue
   if(![-6,-3,0,3,6].every(d=>free(ahead+d,lane,1.58)))continue
   if(nearby.some(a=>Math.abs(a-offset)<3.4||Math.abs(a-lane)<2.4))continue
   gate.position.set(p.x+dx*ahead-dz*offset,0,p.z+dz*ahead+dx*offset)
   gate.rotation.y=Math.atan2(-dx,-dz)
   lastAlong=-ahead;lastAcross=-offset
   gate.visible=true;age=0
   return
  }
 }
 function update(dt,p,drive,speed,level,vx,vz){
  // Boats, helicopters and pedestrians never trigger a spike strip.
  if(level<4||!drive||speed>36||p.y<-.1){clear();return}
  if(!gate.visible&&(wait-=dt)<=0){
   wait=.34
   if(!(p.y>.5))deploy(p,vx,vz,speed,level)
  }
  if(!gate.visible)return
  age+=dt
  const blink=Math.floor(age*7)%2
  red.color.set(blink?0xff2520:0x5d0c10);blue.color.set(blink?0x10204e:0x009aff)
  const x=p.x-gate.position.x,z=p.z-gate.position.z
  const along=x*dx+z*dz,across=-x*dz+z*dx
  const distance=Math.hypot(x,z),cooldown=level===5?2.7:5
  // Sweep across the strip so a low frame rate can't skip a hit. A driver
  // may dodge through the open lane or clear the spikes during a jump.
  if(lastAlong<0&&along>=0){
   const at=lastAcross+(across-lastAcross)*(-lastAlong)/(along-lastAlong)
   clear(cooldown)
   if(age>.95&&Math.abs(at)<3.05&&!(p.y>.36))spike?.()
   return
  }
  lastAlong=along;lastAcross=across
  if(age>11||distance>85||Math.abs(across)>23){clear(cooldown);return}
  return Math.ceil(distance)
 }
 function draw(m){
  if(!gate.visible)return
  m.save();m.translate(gate.position.x,gate.position.z);m.rotate(-gate.rotation.y)
  m.fillStyle='#182538';m.fillRect(-7,-3.2,14,6.4)
  m.fillStyle='#ffda38';m.fillRect(-6,-2,12,4)
  m.fillStyle='#f53323'
  for(let i=-1;i<=1;i++)m.fillRect(i*4-1,-2,2,4)
  m.restore()
 }
 return {update,draw,clear,blocks}
}

export function police(options){
 const {S,box,blocked,$,people}=options
 const model=cruiser(options)
 const chase=roads(blocked),cutoff=roads(blocked)
 const squad=[0,1,2,3,4].map(i=>{
  const car=i?model.clone():model
  const lamps=[new MeshBasicMaterial(),new MeshBasicMaterial()]
  car.visible=false;car.name='cruiser';S.add(car)
  return {car,lamps,pos:car.position,age:0,delay:0,node:null,crew:[],doors:[]}
 })
 // Add lights after cloning so each car has its own alternating pattern.
 for(const {car,lamps} of squad)for(const [i,lamp] of lamps.entries())
  box(car,lamp,i?.37:-.37,1.95,.22,.71,.18,.33,.06)
 if(people)for(const unit of squad)for(const side of [-1,1]){
  const door=unit.car.clone(false)
  door.position.set(side*1.045,.78,-.83);door.rotation.set(0,0,0)
  box(door,options.white,0,0,.56,.081,.51,1.12)
  box(door,0x264661,0,.49,.56,.07,.5,1.12)
  door.visible=false;unit.car.add(door);unit.doors.push(door)
 }
 const barrier=roadblock(options)
 let lit=false,covered=false,spotted=false
 const chaseLimit=25
 let remaining=0,wanted=0,refresh=0,arrest=0,clock=0,notice=0
 let lastX,lastZ,vx=0,vz=0
 function report(){
  // Reinforcements and repeated collisions never extend an active chase.
  if(!wanted)remaining=chaseLimit
  const i=Math.ceil(wanted)
  if(i<squad.length&&!squad[i].car.visible)squad[i].delay=[0,1.45,2.9,3.55,4.2][i]
  wanted=Math.min(squad.length,i+1)
 }
 function recall(unit){
  for(const w of unit.crew)people.retire(w)
  unit.crew.length=0
  for(const door of unit.doors)door.visible=false
 }
 function dismount(unit,level,index){
  const {pos,car}=unit,h=car.rotation.y
  const roles=[level>=3?'tactical':'officer']
  if(level>=2&&(index===0||level>=4))roles.push(index===0?'K9':'tactical')
  for(const [i,role] of roles.entries()){
   const side=i?1:-1
   for(const [across,along] of [[side*1.67,.32],[side*1.52,1.58],[side*.79,2.65],[-side*1.67,.32]]){
    const x=pos.x+Math.cos(h)*across+Math.sin(h)*along
    const z=pos.z-Math.sin(h)*across+Math.cos(h)*along
    if(blocked(x,z,.33)||unit.crew.some(w=>Math.hypot(w.root.position.x-x,w.root.position.z-z)<.85))continue
    unit.crew.push(people.deploy(role,x,z))
    unit.doors[across<0?0:1].visible=true
    break
   }
  }
  unit.opened=clock
 }
 function stop(message=''){
  for(const unit of squad){recall(unit);unit.car.visible=false;unit.node=null;unit.delay=0}
  barrier.clear()
  lit=covered=spotted=false
  remaining=wanted=arrest=refresh=vx=vz=0;lastX=lastZ=undefined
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
   if(d<radius||d>radius+14||barrier.blocks(n.x,n.z))continue
   let score=d-radius+n.steps*.12
   if(v>2){
    const along=(dx*vx+dz*vz)/(v*d)
    const side=(dx*vz-dz*vx)/(v*d)
    score+=18*(i===0?along:i===2?Math.abs(along):i===4?side:-along)
   }
   for(const other of squad)if(other.car.visible){
    const gap=Math.hypot(n.x-other.pos.x,n.z-other.pos.z)
    score+=gap<18?Infinity:Math.max(0,52-gap)
   }
   if(score<best){spawn=n;best=score}
  }
  if(!spawn)return
  unit.node=i===1||i===3?intercept.find(n=>n.i===spawn.i):spawn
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
  while(!unit.crew.length&&travel>0&&unit.node&&Math.hypot(pos.x-p.x,pos.z-p.z)>clearance){
   const node=unit.node,dx=node.x-pos.x,dz=node.z-pos.z,d=Math.hypot(dx,dz)
   if(d<.001){if(!node.next)break;unit.node=node.next;continue}
   const angle=Math.atan2(-dx,-dz)-car.rotation.y
   car.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*11)
   const step=Math.min(d,travel),x=pos.x+dx*step/d,z=pos.z+dz*step/d
   // Queue behind a partner on narrow roads instead of stacking cars.
   if(barrier.blocks(x,z)||squad.some(o=>o!==unit&&o.car.visible&&(x-o.pos.x)**2+(z-o.pos.z)**2<20))break
   pos.x=x;pos.z=z;travel-=step
  }
  const blink=(Math.floor(clock*6)+i)%2
  lamps[0].color.set(blink?0xff152f:0x54000b)
  lamps[1].color.set(blink?0x09245e:0x198bff)
 }
 function seen(pos,p,d,level){
  if(d>34+Math.max(0,level-3)*5)return false
  for(let i=1;i<d-1;i+=.8)
   if(blocked(pos.x+(p.x-pos.x)*i/d,pos.z+(p.z-pos.z)*i/d,.01))return false
  return true
 }
 function update(dt,p,drive,speed,officerDistance=Infinity){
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
   refresh=level>=4?.24:.32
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
  let closest=!drive&&officerDistance<2?officerDistance:Infinity,caught=closest<1.5
  for(const [i,unit] of squad.entries()){
   if(!unit.car.visible)continue
   pursue(unit,i,dt,p,drive,level)
   const d=Math.hypot(unit.pos.x-p.x,unit.pos.z-p.z)
   const visual=seen(unit.pos,p,d,level)
   if(people&&visual&&!unit.crew.length&&d<10&&(!drive||Math.abs(speed)<4)&&!(p.y>.5||p.y<-.1))dismount(unit,level,i)
   if(unit.crew.length){
    const age=clock-unit.opened
    for(const [j,door] of unit.doors.entries()){
     door.rotation.y=(j?1:-1)*Math.min(1.1,age*6,(1-age)*5)
     if(age>=1)door.visible=false
    }
    let alive=false
    for(const w of unit.crew){
     if(w.defeated)continue
     alive=true
     if(age<.25||w.down||p.y>.65||p.y<-.1)continue
     const range=people.chase(w,p,dt,blocked,drive?1.95:.85)
     if(!seen(w.root.position,p,range,level))continue
     closest=Math.min(closest,range)
     if(range<(drive?2.7:1.5)){
      caught=true
      if(!drive&&w.role==='K9')people.hurt?.(12)
      if(!drive&&w.role==='tactical')people.hurt?.(16)
     }
    }
    if(!alive||d>32||drive&&Math.abs(speed)>6&&d>14){
     recall(unit)
     if(!alive){unit.car.visible=false;unit.delay=4}
    }
    continue
   }
   if(!visual){
    if(i>=level)unit.car.visible=false
    continue
   }
   closest=Math.min(closest,d)
   if(!people&&unit.age>1&&d<(drive?5.7:4.15))caught=true
  }
  const exposed=level>=3&&lit&&!covered
  if(exposed)closest=Math.min(closest,11)
  spotted=closest!==Infinity
  if(closest===Infinity)wanted=Math.max(0,wanted-dt/3)
  else if(closest>12)wanted=Math.max(0,wanted-dt/14)
  remaining-=dt
  if(!wanted||remaining<=1e-8){stop('ESCAPED');return false}
  arrest=caught&&Math.abs(speed)<4?arrest+dt:0
  if(arrest>=2.25){stop('BUSTED!');return true}
  const range=barrier.update(dt,p,drive,Math.abs(speed),Math.ceil(wanted),vx,vz)
  const status=arrest>.15?'MOVE '+(2.25-arrest).toFixed(1)+'s':
   range?'SPIKES '+range+'m':closest===Infinity?'SEARCH '+Math.ceil(Math.min(remaining,wanted*3))+'s':
   (exposed?'LIT ':'EVADE ')+Math.ceil(remaining)+'s'
  $('heat').textContent='★'.repeat(Math.ceil(wanted))+'☆'.repeat(squad.length-Math.ceil(wanted))+' '+status
  return false
 }
 function draw(m){
  barrier.draw(m)
  for(const [i,{car,pos,crew}] of squad.entries())if(car.visible){
   for(const w of crew)if(!w.defeated&&!w.down){
    m.fillStyle=w.role==='K9'?'#ffb31c':w.role==='tactical'?'#192648':'#296bef'
    m.beginPath();m.arc(w.root.position.x,w.root.position.z,2,0,7);m.fill()
    m.strokeStyle='white';m.stroke()
   }
   m.beginPath();m.arc(pos.x,pos.z,3.8,0,7)
   m.fillStyle=(Math.floor(clock*6)+i)%2?'#ff2635':'#0756ef';m.fill()
   m.strokeStyle='white';m.stroke()
  }
 }
 // A bribe removes one star without ending the search for the rest.
 function bribe(){
  if(!wanted)return false
  wanted=Math.max(0,Math.ceil(wanted)-1)
  for(const [i,unit] of squad.entries())if(i>=Math.ceil(wanted)&&!unit.crew.length)unit.car.visible=false
  if(!wanted)stop('ESCAPED')
  return true
 }
 return {report,update,draw,stop,bribe,get seen(){return spotted},set lit(value){lit=value},get lit(){return lit},set covered(value){covered=value},get covered(){return covered},get wanted(){return wanted>0},get level(){return Math.ceil(wanted)}}
}
