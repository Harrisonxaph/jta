// Bounty hunts: a marked car runs along the roads until it is wrecked or the
// clock runs out. The rules are plain so the node tests can run them without
// a scene. route(from, to) returns road points as [x, z] pairs, or null.
export const wanted=['Scruffy McGraw','Lady Mange','Two-Bone Tony','Fleabag Finn','The Whippet','Snaggletooth Sue','Mad Dog Maple','Biter Bill','Howling Hank','Duchess Drool','Kibble Kid','One-Ear Otis']
export const rides=['Comet','Viper','Roadster','Ranger']
// Pay rises with every bounty claimed, up to a ceiling.
export function purse(claimed){return 600+150*Math.min(Math.max(0,claimed),16)}
// Hits it takes: ram 34, bullet 25, blast 100.
export const harm={ram:34,shot:25,blast:100}
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a))
export function bountyHunt({stops,route,random=Math.random,seconds=160}){
 let state='idle',mark=null,path=[],leg=0,left=0,claimed=0,replan=0
 const pick=list=>list[Math.floor(random()*list.length)%list.length]
 // Run for the stop that puts the most road between the mark and the hunter.
 function plan(px,pz){
  let best=null,score=-Infinity
  for(let k=0;k<8;k++){
   const s=pick(stops),own=Math.hypot(s[0]-mark.x,s[1]-mark.z)
   if(own<40||own>420)continue
   const value=Math.hypot(s[0]-px,s[1]-pz)-own*.35
   if(value>score){score=value;best=s}
  }
  const next=best&&route([mark.x,mark.z],best)
  if(next&&next.length>1){path=next;leg=0;replan=14}
  else replan=1
 }
 function end(){state='idle';const last=mark;mark=null;path=[];return last}
 return {
  get state(){return state},get mark(){return mark},get left(){return left},
  get text(){return mark?'Bounty · '+mark.name+' · '+Math.max(0,Math.ceil(mark.health))+'% · '+Math.ceil(left)+'s':''},
  // done is how many bounties were claimed before this one.
  start(px,pz,done=0){
   if(state!=='idle')return false
   const ring=stops.filter(([x,z])=>{const d=Math.hypot(x-px,z-pz);return d>110&&d<270})
   let spot=null
   for(let k=0;k<12&&ring.length&&!spot;k++){
    const s=pick(ring)
    if(route([s[0],s[1]],[px,pz]))spot=s
   }
   if(!spot)return false
   claimed=done
   mark={x:spot[0],z:spot[1],heading:0,health:100,speed:0,spooked:false,name:wanted[done%wanted.length],ride:rides[done%rides.length],pay:purse(done)}
   left=seconds;state='hunt';path=[];leg=0;replan=0
   return true
  },
  stop(){if(state==='idle')return null;return end()},
  near(x,z,r=2.4){return !!mark&&Math.hypot(mark.x-x,mark.z-z)<r},
  hit(kind){
   if(state!=='hunt'||!(harm[kind]>0))return null
   mark.health-=harm[kind];mark.spooked=true
   if(mark.health>0)return {event:'hurt',health:mark.health}
   const last=end()
   return {event:'wrecked',pay:last.pay,name:last.name,x:last.x,z:last.z,heading:last.heading}
  },
  step(dt,{x,z}){
   if(state!=='hunt')return null
   if((left-=dt)<=0){const last=end();return {event:'escaped',name:last.name}}
   const gap=Math.hypot(mark.x-x,mark.z-z)
   if(gap<55)mark.spooked=true
   else if(gap>140)mark.spooked=false
   const top=mark.spooked?Math.min(18,12.5+claimed*.45):6.5
   mark.speed+=(top-mark.speed)*Math.min(1,dt*1.6)
   if((replan-=dt)<=0||leg>=path.length)plan(x,z)
   let travel=mark.speed*dt
   while(travel>0&&leg<path.length){
    const [a,b]=path[leg],dx=a-mark.x,dz=b-mark.z,far=Math.hypot(dx,dz)
    if(far<=travel){mark.x=a;mark.z=b;travel-=far;leg++;continue}
    mark.x+=dx/far*travel;mark.z+=dz/far*travel
    mark.heading+=turn(Math.atan2(-dx,-dz)-mark.heading)*Math.min(1,dt*7)
    travel=0
   }
   return null
  }
 }
}
