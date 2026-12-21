import {Mesh,MeshBasicMaterial,RingGeometry,CylinderGeometry} from 'three'

// Side hustles: cab fares, timed frenzies and street pickups. The rules are
// plain state machines so the node tests can run them without a scene.
export function fare(metres){return 20+Math.round(metres*.3)}
// stops are road points as [x, z, axis]; reach(from, to) is the driving
// distance in metres, or Infinity when no road connects them.
export function cabShift({stops,reach,random=Math.random}){
 let state='idle',goal=null,left=0,streak=0,best=0,fares=0,total=0,base=0,wear=0
 function choose(from,min,max){
  const ring=stops.filter(([x,z])=>{
   const d=Math.hypot(x-from[0],z-from[1])
   return d>=min&&d<=max
  })
  for(let tries=0;tries<5&&ring.length;tries++){
   const spot=ring.splice(Math.floor(random()*ring.length),1)[0]
   const metres=reach(from,spot)
   if(metres<=max*2.6)return {spot,metres}
  }
  return null
 }
 function seek(from){
  const next=choose(from,45,190)||choose(from,20,420)
  state=next?'seek':'idle';goal=next?next.spot:null
  return !!next
 }
 return {
  get state(){return state},get goal(){return goal},get left(){return left},
  get streak(){return streak},get best(){return best},get fares(){return fares},get total(){return total},
  start(x,z){streak=best=fares=total=0;return seek([x,z])},
  stop(){
   const summary={fares,total,best}
   state='idle';goal=null
   return summary
  },
  step(dt,{x,z,speed,damage}){
   if(state==='idle')return null
   const near=Math.hypot(x-goal[0],z-goal[1])<6.5,stopped=Math.abs(speed)<1.2
   if(state==='seek'){
    if(!near||!stopped)return null
    const from=goal,trip=choose(from,130,460)||choose(from,60,700)
    if(!trip){state='idle';goal=null;return {event:'none'}}
    state='ride';goal=trip.spot;base=fare(trip.metres);left=trip.metres/9+14;wear=damage
    return {event:'boarded',seconds:left,metres:trip.metres,from}
   }
   left-=dt
   if(left<=0){
    streak=0
    return {event:'lost',more:seek([x,z])}
   }
   if(!near||!stopped)return null
   // A battered cab still gets the fare but never the tip.
   const rough=damage-wear>12,tip=rough?0:Math.round(Math.min(60,left*2))
   streak++;fares++;best=Math.max(best,streak)
   const run=Math.min(100,10*(streak-1)),bonus=streak%5?0:200
   const amount=base+tip+run+bonus,at=goal
   total+=amount
   return {event:'paid',amount,tip,rough,bonus,streak,at,more:seek([x,z])}
  }
 }
}

// Tokens marked foot are picked up walking, the rest from a driver's seat.
export const frenzies=[
 {id:'scrap-quay',name:'Scrap Heap',kind:'wrecks',goal:3,seconds:110,foot:true,brief:'Wreck 3 vehicles',at:[56.2,-38]},
 {id:'scrap-bank',name:'Scrap Heap',kind:'wrecks',goal:4,seconds:120,foot:true,brief:'Wreck 4 vehicles',at:[256.2,38]},
 {id:'skittles-pier',name:'Skittles',kind:'knocked',goal:10,seconds:75,brief:'Bowl over 10 pedestrians',at:[50,25]},
 {id:'skittles-strip',name:'Skittles',kind:'knocked',goal:14,seconds:80,brief:'Bowl over 14 pedestrians',at:[250,-75]},
 {id:'sideways-docks',name:'Sideways',kind:'drift',goal:180,seconds:75,unit:'m',brief:'Drift 180 m',at:[200,75]},
 {id:'sideways-town',name:'Sideways',kind:'drift',goal:260,seconds:80,unit:'m',brief:'Drift 260 m',at:[450,-25]},
 {id:'airmail',name:'Air Mail',kind:'air',goal:2,seconds:120,brief:'Land 2 jumps',at:[300,-75]},
 {id:'flatout',name:'Flat Out',kind:'speed',goal:10,seconds:70,unit:'s',brief:'Hold 120 km/h for 10 s',at:[150,-125]}
]
export function reward(done){return 400+150*done}
export function frenzy(challenge){
 let count=0,left=challenge.seconds,over=''
 return {
  challenge,get count(){return count},get left(){return left},get over(){return over},
  add(kind,amount=1){
   if(over||kind!==challenge.kind||!(amount>0))return
   count=Math.min(challenge.goal,count+amount)
   if(count>=challenge.goal)over='won'
  },
  step(dt){
   if(!over&&(left-=dt)<=0){left=0;over='lost'}
   return over
  },
  get text(){return challenge.name+' · '+Math.floor(count)+'/'+challenge.goal+(challenge.unit?' '+challenge.unit:'')+' · '+Math.ceil(left)+'s'}
 }
}

// Doughnut boxes sit off the road. One box takes one star off.
export const boxes=[[-5.8,-62],[94.2,62],[155.8,-88],[244.2,112],[305.8,-12],[444.2,-62],[605.8,88],[755.8,-12]]
export function wad(random=Math.random){return 4+Math.floor(random()*21)}

export function pickups({S,group,box,cyl,ball,batch}){
 const build={
  cash(g){
   box(g,0x15966e,0,0,0,.58,.26,.38,.04)
   box(g,0xffef88,0,0,0,.15,.29,.4)
  },
  donut(g){
   box(g,0xfff4e2,0,-.16,0,.92,.16,.92,.04)
   box(g,0xff5f9e,0,-.07,0,.96,.05,.96)
   cyl(g,0xd9964a,0,.07,0,.36,.2,.36,14)
   cyl(g,0xff7eb6,0,.18,0,.31,.05,.31,14)
   cyl(g,0xfff4e2,0,.19,0,.1,.06,.1,10)
   for(let i=0;i<6;i++)box(g,[0xffe14d,0x6fe3ff,0xffffff][i%3],Math.cos(i*1.05)*.21,.215,Math.sin(i*1.05)*.21,.07,.025,.03)
  },
  token(g){
   // A squeaky chew toy.
   box(g,0xff3b3b,0,0,0,.7,.2,.2,.08)
   for(const i of [-1,1])for(const j of [-1,1])ball(g,0xff3b3b,i*.38,j*.11,0,.16)
   box(g,0xffe14d,0,0,0,.16,.24,.24,.05)
  }
 }
 const tints={cash:0x7dffb4,donut:0xff8fc0,token:0xff5a4d}
 const templates={}
 for(const type of Object.keys(build)){
  const g=group(S)
  build[type](g);batch(g,true)
  const hoop=new Mesh(new RingGeometry(.74,.88,28),new MeshBasicMaterial({color:tints[type],side:2}))
  hoop.rotation.x=-Math.PI/2;hoop.position.y=-.5;g.add(hoop)
  // Fixed pickups get a soft beam so they read from across the street.
  if(type!=='cash'){
   const beam=new Mesh(new CylinderGeometry(.12,.3,2.6,10,1,true),new MeshBasicMaterial({color:tints[type],transparent:true,opacity:.3,depthWrite:false,side:2}))
   beam.position.y=.9;g.add(beam)
  }
  S.remove(g);templates[type]=g
 }
 const items=[]
 function add(type,x,z,extra){
  const g=templates[type].clone()
  g.position.set(x,.72,z);g.scale.setScalar(type==='cash'?1:type==='token'?2:1.7);S.add(g)
  const item={g,type,x,z,life:Infinity,rest:0,off:false,...extra}
  items.push(item);return item
 }
 function remove(item){S.remove(item.g);items.splice(items.indexOf(item),1)}
 return {
  items,
  // Fixed items rest after use and return; dropped ones blink out.
  place:(type,x,z,extra)=>add(type,x,z,extra),
  drop(type,x,z,value,life=24){
   const loose=items.filter(i=>i.life!==Infinity)
   if(loose.length>=14)remove(loose[0])
   return add(type,x,z,{value,life})
  },
  tick(dt,t,p,reach,take){
   for(let k=items.length-1;k>=0;k--){
    const item=items[k],{g}=item
    if(item.rest>0)item.rest-=dt
    if(item.life!==Infinity&&(item.life-=dt)<=0){remove(item);continue}
    const d=Math.hypot(p.x-item.x,p.z-item.z)
    g.visible=!item.off&&item.rest<=0&&d<70&&(item.life>4||Math.sin(t*14)>0)
    if(!g.visible)continue
    g.rotation.y=t*2+k;g.position.y=(item.type==='cash'?.72:1.05)+.07*Math.sin(t*3+k)
    if(d<reach&&take(item)){
     if(item.life===Infinity)g.visible=false
     else remove(item)
    }
   }
  },
  draw(m){
   for(const item of items){
    if(item.off||item.rest>0||item.type==='cash')continue
    m.beginPath();m.arc(item.x,item.z,item.type==='token'?4.2:3.2,0,7)
    m.fillStyle=item.type==='token'?'#ff3b3b':'#ff8fc0';m.fill()
    m.strokeStyle='white';m.lineWidth=1.2;m.stroke()
    if(item.type==='token'){m.fillStyle='white';m.font='bold 6px sans-serif';m.textAlign='center';m.fillText('!',item.x,item.z+2.2)}
   }
  }
 }
}
