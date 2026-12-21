// Dog Dash: on-foot sprints through a line of gates, against the clock.
// hold is how far from the pad the dog may stand before the clock starts.
// rearm is how far the dog must go from a pad before it will start another run.
export const pace=8,reach=3,rearm=12,stray=40,hold=2.2
// Each course starts on its paw pad, the first point, and ends at the last gate.
export const courses=[
 {id:'promenade',name:'Promenade Dash',place:'Lighthouse Beach',points:[[-12,-100],[-12,-50],[-12,0],[-12,50],[-12,100]]},
 {id:'market',name:'Fish Market Slalom',place:'Fish Market',points:[[18.5,57],[18.5,94.5],[31.5,94.5],[31.5,57],[43.5,57],[43.5,94.5]]},
 {id:'wheel',name:'Big Wheel Bolt',place:'Wonder Pier',points:[[163,-45],[187,-45],[187,-5],[163,-5],[163,-38]]},
 {id:'commons',name:'Commons Lap',place:'Sunset Commons',points:[[410,106],[446,106],[446,144],[410,144],[410,111]]},
 {id:'strip',name:'Strip Sprint',place:'Casino Strip',points:[[560,-7],[625,-7],[694,-7],[694,8],[625,8],[560,8]]}
]
export const tiers=[{name:'Bronze',slack:1.7,pay:100},{name:'Silver',slack:1.3,pay:250},{name:'Gold',slack:1.12,pay:600}]
export const length=course=>course.points.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-course.points[i][0],p[1]-course.points[i][1]),0)
// A flat-out run with a little lost at every corner.
export const ideal=course=>length(course)/pace+.3*Math.max(0,course.points.length-2)
export const round=t=>Math.round(t*10)/10
export const par=(course,tier)=>round(ideal(course)*tiers[tier].slack)
// -1 for no medal, then 0 bronze, 1 silver, 2 gold.
export function grade(course,time){
 let best=-1
 for(let i=0;i<tiers.length;i++)if(time<=par(course,i))best=i
 return best
}
export const medal=tier=>tiers[tier]?.name||''
// Pays each medal the first time it is reached; had lists the tiers already paid.
export function settle(course,time,had=[],best=0){
 const tier=grade(course,time)
 let pay=0
 const won=[]
 for(let i=0;i<=tier;i++)if(!had.includes(i)){pay+=tiers[i].pay;won.push(i)}
 return {tier,pay,won,record:!(best>0)||time<best}
}
export function sprint(course){
 let state='idle',next=1,time=0,moving=false
 const gates=course.points
 return {
  course,
  get state(){return state},get next(){return next},get time(){return time},get gate(){return state==='go'?gates[next]:null},
  // True until the dog leaves the pad: the clock has not started.
  get waiting(){return state==='go'&&!moving},
  get text(){return 'Dog Dash · '+course.name+' · '+(moving?Math.min(next,gates.length-1)+'/'+(gates.length-1)+' · '+time.toFixed(1)+' s':'Go when ready')},
  start(){
   if(state==='go')return false
   state='go';next=1;time=0;moving=false;return true
  },
  stop(){
   if(state!=='go')return false
   state='idle';return true
  },
  step(dt,{x,z}){
   if(state!=='go')return null
   if(!moving){
    if(Math.hypot(gates[0][0]-x,gates[0][1]-z)<=hold)return null
    moving=true
   }
   time+=dt
   const [gx,gz]=gates[next],[fx,fz]=gates[next-1],gap=Math.hypot(gx-x,gz-z)
   if(gap<=reach){
    if(++next>=gates.length){state='done';return {event:'finish',time:round(time)}}
    return {event:'gate',index:next-1}
   }
   // Further from the next gate than the leg is long, plus some slack, is off the course.
   const lost=gap>Math.hypot(gx-fx,gz-fz)+stray
   if(lost||time>par(course,0)*2){state='idle';return {event:'abandon',why:lost?'Too far from the course':'Out of time'}}
   return null
  }
 }
}
// Best times live on the ledger as a score that only ever rises.
export const store=time=>1000-time
export const recall=value=>value>0?round(1000-value):0
