import {Mesh,MeshBasicMaterial,TorusGeometry,RingGeometry} from 'three'

// Thirty lost tennis balls sit in tucked-away corners of the map. They never
// show on the radar. A dog's nose warms up as one gets close.
export const balls=[
 [726,-42],[84,-40],[590,-122],[1014,-58],[180,-258],[1166,-58],[332,-244],[-14,86],[424,10],[1312,30],
 [258,-86],[840,128],[22,-230],[568,122],[210,92],[1016,136],[844,-110],[710,118],[382,-110],[428,138],
 [834,22],[-14,-88],[1166,58],[522,-40],[608,22],[1262,136],[1086,-142],[310,24],[164,-142],[1236,-140]
]
export const words=['','Faint scent','Warm scent','Hot scent']
// 0 none, 1 faint, 2 warm, 3 hot
export function scent(metres){return metres<9?3:metres<22?2:metres<46?1:0}
// Every ball pays a finder's fee. Every fifth pays a bonus and the last one pays the jackpot.
export const fee=100
export function prize(count,total=balls.length){return count>=total?10000:count%5?0:count*100}
// Every tenth ball also refills every weapon, health and armour.
export function perk(count,total=balls.length){return count<total&&count&&count%10===0?'kit':''}
// The closest ball that is still out there, as {index,x,z,distance}, or null.
export function nearest(spots,found,x,z){
 let best=null
 spots.forEach(([a,b],index)=>{
  if(found(index))return
  const distance=Math.hypot(a-x,b-z)
  if(!best||distance<best.distance)best={index,x:a,z:b,distance}
 })
 return best
}
export function hunt({S,group,ball,batch,spots=balls,found=()=>false}){
 const template=group(S)
 ball(template,0xcfe83a,0,0,0,.6);batch(template,true)
 for(const tilt of [.55,-.55]){
  const seam=new Mesh(new TorusGeometry(.3,.024,6,26),new MeshBasicMaterial({color:0xffffff}))
  seam.rotation.set(Math.PI/2+tilt,0,tilt);template.add(seam)
 }
 const glow=new Mesh(new RingGeometry(.42,.5,24),new MeshBasicMaterial({color:0xe9ff7a,side:2}))
 glow.rotation.x=-Math.PI/2;glow.position.y=-.28;template.add(glow)
 S.remove(template)
 const items=spots.map(([x,z],index)=>{
  const g=template.clone()
  g.position.set(x,.62,z);g.scale.setScalar(1.45);g.visible=false;S.add(g)
  return {g,x,z,index}
 })
 return {
  items,
  nearest:(x,z)=>nearest(spots,found,x,z),
  // Returns the distance to the closest remaining ball so the nose can read it.
  tick(t,p,reach,take){
   let near=Infinity
   for(const item of items){
    const {g}=item
    if(found(item.index)){g.visible=false;continue}
    const d=Math.hypot(p.x-item.x,p.z-item.z)
    g.visible=d<64
    if(d<reach){take(item);g.visible=false;continue}
    near=Math.min(near,d)
    if(!g.visible)continue
    g.rotation.y=t*1.5+item.index
    g.position.y=.62+.2*Math.abs(Math.sin(t*2.2+item.index))
   }
   return near
  }
 }
}
