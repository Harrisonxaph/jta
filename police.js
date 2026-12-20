import {MeshBasicMaterial,MeshPhongMaterial} from 'three'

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
export function police({S,car,box,sign,blocked,$,red,white,dark}){
 const route=roads(blocked)
 const unit=car.clone(),paint=new MeshPhongMaterial({color:0x102243})
 unit.traverse(o=>{if(o.material?.color.getHex()===red)o.material=paint})
 S.add(unit);unit.visible=false
 box(unit,0x18344b,0,1.32,.22,1.77,.76,1.82,.19)
 box(unit,white,0,1.71,.22,1.83,.13,1.68,.06)
 box(unit,dark,0,1.82,.22,1.52,.11,.35)
 const lamps=[]
 for(const i of [-1,1]){
  const lamp=new MeshBasicMaterial()
  lamps.push(lamp)
  box(unit,lamp,i*.37,1.95,.22,.71,.18,.33,.06)
  box(unit,white,i*1.025,.79,0,.03,.43,1.85)
  sign(unit,'POLICE',i*1.05,.8,0,1.64,.38,'#102243','white',i*Math.PI/2)
 }
 sign(unit,'POLICE',0,1.35,1.145,1.37,.35,'white','#122138')
 const pos=unit.position
 let wanted=0,node,refresh=0,arrest=0,clock=0,notice=0
 function report(){wanted=Math.min(3,Math.ceil(wanted)+1)}
 function stop(message=''){
  unit.visible=false;wanted=arrest=refresh=0
  $('heat').textContent=message
  notice=message?2:0
 }
 function update(dt,p,drive,speed){
  clock+=dt
  if(!wanted){
   if(notice>0&&(notice-=dt)<=0)$('heat').textContent=''
   return false
  }
  if((refresh-=dt)<=0){
   const queue=route(p)
   refresh=.32
   if(!unit.visible){
    node=queue.find(n=>n.steps>=15&&Math.hypot(n.x-p.x,n.z-p.z)>22)||queue.at(-1)
    pos.set(node.x,0,node.z);unit.visible=true
   }
  }
  const level=Math.ceil(wanted)
  const dist=Math.hypot(pos.x-p.x,pos.z-p.z)
  const clearance=drive?4.1:2.55
  if(dist>clearance&&node){
   let travel=dt*((drive?13:5.25)+level*(drive?2.8:.95))
   while(travel>0&&node){
    const dx=node.x-pos.x,dz=node.z-pos.z,d=Math.hypot(dx,dz)
    if(d<.001){if(!node.next)break;node=node.next;continue}
    const angle=Math.atan2(-dx,-dz)-unit.rotation.y
    unit.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*11)
    const step=Math.min(d,travel)
    pos.x+=dx*step/d;pos.z+=dz*step/d;travel-=step
   }
  }
  const blink=Math.floor(clock*6)%2
  lamps[0].color.set(blink?0xff152f:0x54000b)
  lamps[1].color.set(blink?0x09245e:0x198bff)
  let hidden=false
  for(let i=1;i<dist-1;i+=.8){
   if(blocked(pos.x+(p.x-pos.x)*i/dist,pos.z+(p.z-pos.z)*i/dist,.01)){hidden=true;break}
  }
  if(dist>34||hidden)wanted=Math.max(0,wanted-dt/3)
  else if(dist>12)wanted=Math.max(0,wanted-dt/14)
  if(!wanted){stop('ESCAPED');return false}
  arrest=!hidden&&dist<clearance+1.6&&Math.abs(speed)<4?arrest+dt:0
  $('heat').textContent=arrest>.25?'GET AWAY!':'★'.repeat(level)+'  '+Math.round(dist)+' m'
  if(arrest>2.25){stop('BUSTED!');return true}
  return false
 }
 function draw(m){
  if(!unit.visible)return
  m.beginPath();m.arc(pos.x,pos.z,3.8,0,7);m.fillStyle=Math.floor(clock*6)%2?'#ff2635':'#0756ef';m.fill()
  m.strokeStyle='white';m.stroke()
 }
 return {report,update,draw,stop,get wanted(){return wanted>0},get level(){return Math.ceil(wanted)}}
}
