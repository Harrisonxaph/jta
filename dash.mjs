import assert from 'node:assert/strict'
import {pace,reach,rearm,stray,hold,courses,tiers,length,ideal,par,grade,medal,settle,sprint,store,recall,round} from './dash.js'
import {pitches} from './snatch.js'
import {carts} from './treats.js'
import {site} from './alley.js'
import {wires,fill} from './bulletin.js'
import {sheet,rating} from './record.js'
{
 // Five courses, each with a pad, at least three gates and a sensible length.
 assert.equal(courses.length,5)
 assert.equal(new Set(courses.map(c=>c.id)).size,5);assert.equal(new Set(courses.map(c=>c.name)).size,5)
 for(const c of courses){
  assert(/^[a-z]+$/.test(c.id)&&c.name&&c.place,c.id)
  assert(c.points.length>=4,c.id+' has gates')
  for(const [x,z] of c.points)assert(Number.isFinite(x)&&Number.isFinite(z))
  const metres=length(c)
  assert(metres>=100&&metres<=300,c.id+' is '+metres+' m')
  for(let i=1;i<c.points.length;i++){
   const leg=Math.hypot(c.points[i][0]-c.points[i-1][0],c.points[i][1]-c.points[i-1][1])
   assert(leg>reach*3,c.id+' leg '+i+' is only '+leg+' m');assert(leg<=70,c.id+' leg '+i+' is a long way between gates')
  }
  // The pad is clear of stalls, carts and the alley, and the last gate is not on top of the pad.
  const [sx,sz]=c.points[0],[ex,ez]=c.points.at(-1)
  for(const [x,z] of pitches)assert(Math.hypot(x-sx,z-sz)>12,c.id+' pad by a butcher')
  for(const [x,z] of carts)assert(Math.hypot(x-sx,z-sz)>8,c.id+' pad by a cart')
  assert(Math.hypot(site.x-sx,site.z-sz)>30,c.id+' pad in the alley')
  assert(Math.hypot(ex-sx,ez-sz)>reach+1,c.id+' ends on its own pad')
  // A lap that ends beside its pad must not arm the pad as the dog crosses the line.
  const home=Math.hypot(ex-sx,ez-sz)
  assert(home+reach<rearm||home>=15,c.id+' finishes '+home+' m from its pad')
  // Gold is quicker than silver is quicker than bronze, and gold leaves a little room over a perfect run.
  assert(par(c,2)<par(c,1)&&par(c,1)<par(c,0))
  assert(par(c,2)>ideal(c)*1.05,c.id+' gold is possible');assert(ideal(c)>=length(c)/pace)
 }
 for(const a of courses)for(const b of courses)if(a!==b)assert(Math.hypot(a.points[0][0]-b.points[0][0],a.points[0][1]-b.points[0][1])>40,'pads apart')
 assert.deepEqual(tiers.map(t=>t.name),['Bronze','Silver','Gold']);assert(tiers[0].pay<tiers[1].pay&&tiers[1].pay<tiers[2].pay)
}
const lap=courses.find(c=>c.id==='commons')
{
 // Times grade into medals.
 assert.equal(grade(lap,par(lap,2)),2);assert.equal(grade(lap,par(lap,2)+.1),1);assert.equal(grade(lap,par(lap,1)+.1),0)
 assert.equal(grade(lap,par(lap,0)),0);assert.equal(grade(lap,par(lap,0)+.1),-1)
 assert.equal(medal(2),'Gold');assert.equal(medal(-1),'')
 // Each medal pays once. A gold run on a fresh course pays all three.
 assert.deepEqual(settle(lap,par(lap,2)),{tier:2,pay:950,won:[0,1,2],record:true})
 assert.deepEqual(settle(lap,par(lap,1),[0]),{tier:1,pay:250,won:[1],record:true})
 assert.deepEqual(settle(lap,par(lap,2),[0,1,2],20),{tier:2,pay:0,won:[],record:false})
 assert.deepEqual(settle(lap,99,[],0),{tier:-1,pay:0,won:[],record:true})
 assert.equal(settle(lap,19.9,[0,1,2],20).record,true)
 // Best times survive the ledger's rounding and its rule that numbers only rise.
 assert.equal(recall(0),0);assert.equal(recall(store(23.4)),23.4);assert(store(20)>store(23.4));assert.equal(round(23.449),23.4)
}
{
 // A run waits on its pad, starts the clock when the dog leaves, counts gates in order and finishes at the last one.
 const run=sprint(lap),[a,b,c,d,e]=lap.points
 assert.equal(run.state,'idle');assert.equal(run.gate,null);assert.equal(run.step(1,{x:0,z:0}),null);assert(!run.waiting)
 assert(run.start());assert(!run.start(),'already running')
 assert.equal(run.state,'go');assert.deepEqual(run.gate,b);assert(run.waiting);assert.equal(run.text,'Dog Dash · Commons Lap · Go when ready')
 assert.equal(run.step(5,{x:a[0],z:a[1]}),null);assert.equal(run.step(5,{x:a[0]+hold-.1,z:a[1]}),null)
 assert.equal(run.time,0,'the clock holds on the pad');assert(run.waiting)
 assert.equal(run.step(1,{x:a[0]+hold+.1,z:a[1]}),null);assert.equal(run.time,1);assert(!run.waiting)
 assert.equal(run.text,'Dog Dash · Commons Lap · 1/4 · 1.0 s')
 // Back on the pad the clock keeps running, and skipping ahead to a later gate does nothing.
 assert.equal(run.step(1,{x:a[0],z:a[1]}),null);assert.equal(run.time,2)
 assert.equal(run.step(1,{x:d[0],z:d[1]}),null);assert.deepEqual(run.gate,b)
 assert.deepEqual(run.step(1,{x:b[0]-reach+.1,z:b[1]}),{event:'gate',index:1});assert.deepEqual(run.gate,c)
 assert.equal(run.text,'Dog Dash · Commons Lap · 2/4 · 4.0 s')
 assert.deepEqual(run.step(2,{x:c[0],z:c[1]}),{event:'gate',index:2})
 assert.deepEqual(run.step(2,{x:d[0],z:d[1]}),{event:'gate',index:3})
 assert.deepEqual(run.step(1.26,{x:e[0],z:e[1]}),{event:'finish',time:9.3})
 assert.equal(run.state,'done');assert.equal(run.gate,null);assert.equal(run.step(1,{x:0,z:0}),null)
 assert(run.start(),'a finished course can be run again');assert.equal(run.time,0);assert.equal(run.next,1);assert(run.waiting)
 assert(run.stop());assert(!run.stop());assert.equal(run.state,'idle')
}
{
 // Wandering off or dawdling ends the run.
 const run=sprint(lap),[a,b]=lap.points,leg=Math.hypot(b[0]-a[0],b[1]-a[1])
 run.start()
 assert.equal(run.step(.1,{x:b[0]+leg+stray-1,z:b[1]}),null,'slack past the leg length')
 assert.deepEqual(run.step(.1,{x:b[0]+leg+stray+1,z:b[1]}),{event:'abandon',why:'Too far from the course'});assert.equal(run.state,'idle')
 run.start()
 let last=null
 for(let t=0;t<par(lap,0)*2+1&&!last;t+=.5)last=run.step(.5,{x:a[0]+hold+1,z:a[1]})
 assert.deepEqual(last,{event:'abandon',why:'Out of time'})
 assert(rearm>reach&&rearm>hold,'the pad re-arms further out than a gate reaches')
}
{
 // A flat-out dog that turns on the spot earns gold on every course; a walker gets no medal on the long ones.
 for(const c of courses){
  for(const [speed,want] of [[pace,2],[4.7,null]]){
   const run=sprint(c);run.start()
   let [x,z]=c.points[0],end=null
   for(let i=0;i<20000&&!end;i++){
    const [gx,gz]=run.gate,d=Math.hypot(gx-x,gz-z),stepLength=Math.min(d,speed/30)
    x+=(gx-x)/d*stepLength;z+=(gz-z)/d*stepLength
    const e=run.step(1/30,{x,z})
    if(e&&e.event!=='gate')end=e
   }
   assert.equal(end.event,'finish',c.id)
   if(want!==null)assert.equal(grade(c,end.time),want,c.id+' flat out in '+end.time+' s against gold '+par(c,2))
   else assert(grade(c,end.time)<2,c.id+' walked to gold in '+end.time)
  }
 }
}
{
 // News and the rap sheet know about the dashes.
 assert((wires.dash||[]).length>=2)
 for(const line of wires.dash)assert(fill(line,{name:'Fish Market Slalom',time:'18.4',place:'Rose Lane'}).length<=72,line)
 for(const key of ['dashRuns','dashCash'])assert(sheet.some(r=>r[0]===key),key)
 // Every medal is worth a little criminal rating.
 const count=set=>set==='dashMedals'?courses.length*tiers.length:0
 assert.equal(rating(()=>0,count).points-rating(()=>0,()=>0).points,courses.length*tiers.length*40)
}
console.log('dash: courses, pars, medals, gates, abandons, flat-out runs and records pass')
