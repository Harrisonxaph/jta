import {models} from './fleet.js'

// Follow the line actually driven, including the bends in a turn.
export function convoyPath(){
 const points=[]
 return p=>{
  if(!p){points.length=0;return}
  const last=points[0],distance=last?Math.hypot(p.x-last.x,p.z-last.z):Infinity
  if(distance>5)points.length=0
  if(distance>.22)points.unshift({x:p.x,z:p.z})
  let left=8
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)
   if(d>=left){
    points.length=i+1
    return {x:a.x+dx*left/d,z:a.z+dz*left/d,h:Math.atan2(dx,dz)}
   }
   left-=d
  }
 }
}
export function escort({vehicles,S,box,blocked,people,music}){
 const path=convoyPath()
 let car,cool=0,flash=0
 const trace=box(S,0xffcb41,0,0,0,.033,.033,1)
 trace.visible=false
 function guard(p){
  if(cool>0)return
  let nearest,range=14
  for(const w of people.crowd){
   if(!w.rival||w.lookout||w.down||w.defeated||w.retired||w.inside)continue
   const q=w.root.position,d=q.distanceTo(p)
   if(d>=range)continue
   let clear=true
   for(let f=.3;f<d;f+=.35)if(blocked(p.x+(q.x-p.x)*f/d,p.z+(q.z-p.z)*f/d,.12)){clear=false;break}
   if(clear){nearest=w;range=d}
  }
  if(!nearest)return
  const q=nearest.root.position,h=Math.atan2(q.x-p.x,q.z-p.z)
  trace.position.set((p.x+q.x)/2,1.12,(p.z+q.z)/2)
  trace.rotation.y=h;trace.scale.z=range;trace.visible=true;flash=.09
  people.knock(nearest,h,2.7);music.note(170,.09,.13,'sawtooth',.16);cool=2.6
 }
 function tick(dt,p,active,armed){
  cool-=dt;flash-=dt;trace.visible=flash>0
  if(!active){path(null);if(car)car.visible=false;return}
  if(!car){
   car=vehicles.display(models.find(m=>m.name==='Ranger'),0x172b44)
   for(const side of [-1,1])box(car,0xffbb33,side*1.03,.86,0,.04,.12,3.54)
   S.add(car)
  }
  const q=path(p)
  car.visible=!!q&&p.y<.3&&Math.hypot(q.x-p.x,q.z-p.z)>5&&!blocked(q.x,q.z,1)&&!vehicles.hit(q.x,q.z,1)
  if(!car.visible)return
  car.position.set(q.x,0,q.z);car.rotation.y=q.h
  if(armed)guard(car.position)
 }
 return {tick,guard,get car(){return car}}
}
