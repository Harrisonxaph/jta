// Sausage runs: snatch a string from a butcher's stall and carry it to hungry friends
// across town before the clock runs out. The butcher calls the police at once.
export const seconds=90,heat=2,rest=240,reach=5
// Kerbside pitches for the butcher's stalls as [x, z, a, b]; (a, b) points at the road.
export const pitches=[[56,108,0,-1],[36,-110,0,1],[410,58,0,-1],[630,-156,0,1],[780,156,0,-1],[1204,-156,0,1]]
// Half-width and half-depth of a stall once it is turned to face its road.
export const footing=([, ,a])=>a?[.7,1.3]:[1.3,.7]
export const fee=metres=>200+Math.round(Math.max(0,metres)/10)*10
// stops are road points as [x, z, ...]; one between near and far metres away becomes the drop.
export function sausageRun({stops,count,random=Math.random,near=170,far=400,length=seconds,cool=rest}){
 const waits=Array(count).fill(0)
 let state='idle',goal=null,left=0,pay=0,from=-1
 function choose(x,z){
  const ring=stops.filter(([a,b])=>{
   const d=Math.hypot(a-x,b-z)
   return d>=near&&d<=far
  })
  return ring.length?ring[Math.min(ring.length-1,Math.floor(random()*ring.length))]:null
 }
 return {
  get state(){return state},get goal(){return goal},get left(){return left},get pay(){return pay},get stall(){return from},
  get text(){return 'Sausage run · $'+pay+' · '+Math.max(0,Math.ceil(left))+' s'},
  // Seconds until stall i has sausages again.
  wait:i=>Math.max(0,waits[i]||0),
  // Returns '' when the snatch comes off, or why it cannot.
  grab(i,x,z){
   if(state!=='idle')return 'busy'
   if(!(i>=0&&i<count))return 'nowhere'
   if(waits[i]>0)return 'empty'
   const spot=choose(x,z)
   if(!spot)return 'nowhere'
   goal=[spot[0],spot[1]];pay=fee(Math.hypot(spot[0]-x,spot[1]-z))
   left=length;state='run';from=i;waits[i]=cool
   return ''
  },
  // The sausages are lost: dropped, confiscated or eaten.
  drop(){
   if(state==='idle')return false
   state='idle';goal=null
   return true
  },
  step(dt,{x,z}){
   for(let i=0;i<count;i++)if(waits[i]>0)waits[i]-=dt
   if(state!=='run')return null
   if(Math.hypot(x-goal[0],z-goal[1])<reach){
    state='idle';goal=null
    return {event:'delivered',pay,left}
   }
   if((left-=dt)<=0){
    state='idle';goal=null
    return {event:'late'}
   }
   return null
  }
 }
}
