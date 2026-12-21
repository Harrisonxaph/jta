import assert from 'node:assert/strict'
import {traps,tiers,jackpot,grade,medal,clock,passing,cameras} from './traps.js'
import {wires} from './bulletin.js'
import {sheet,rating} from './record.js'
import {lines} from './chatter.js'
{
 // Ten cameras, each with its own name, none on a junction and none close to another.
 assert.equal(traps.length,10)
 assert.equal(new Set(traps.map(t=>t.id)).size,10);assert.equal(new Set(traps.map(t=>t.name)).size,10)
 for(const t of traps){
  const along=t.axis?t.at[1]:t.at[0]
  assert.equal(Math.abs(along%50),25,t.id+' sits on a junction')
  for(const o of traps)if(o!==t)assert(Math.hypot(o.at[0]-t.at[0],o.at[1]-t.at[1])>=100,t.id+' crowds '+o.id)
 }
 // Tiers climb in speed and pay.
 assert.deepEqual(tiers.map(t=>t.name),['Bronze','Silver','Gold'])
 for(let i=1;i<tiers.length;i++){assert(tiers[i].kmh>tiers[i-1].kmh);assert(tiers[i].pay>tiers[i-1].pay)}
 assert.equal(grade(0),0);assert.equal(grade(79.9),0);assert.equal(grade(80),1);assert.equal(grade(110),2);assert.equal(grade(139),2);assert.equal(grade(140),3);assert.equal(grade(400),3)
 assert.equal(medal(60),'');assert.equal(medal(95),'Bronze');assert.equal(medal(120),'Silver');assert.equal(medal(141),'Gold')
 assert(jackpot>tiers[2].pay*3)
}
{
 // Each tier pays once: straight to gold collects all three, a repeat collects nothing.
 assert.deepEqual(clock(0,60),{grade:0,pay:0,record:true})
 assert.deepEqual(clock(0,85),{grade:1,pay:100,record:true})
 assert.deepEqual(clock(85,95),{grade:1,pay:0,record:true})
 assert.deepEqual(clock(95,90),{grade:1,pay:0,record:false})
 assert.deepEqual(clock(95,115),{grade:2,pay:250,record:true})
 assert.deepEqual(clock(115,150),{grade:3,pay:600,record:true})
 assert.deepEqual(clock(0,150),{grade:3,pay:950,record:true})
 assert.deepEqual(clock(150,170),{grade:3,pay:0,record:true})
 assert.deepEqual(clock(150,100),{grade:1,pay:0,record:false})
}
{
 // The line runs across the street and only a few metres along it.
 const east={id:'e',at:[100,0],axis:0},north={id:'n',at:[300,50],axis:1}
 const list=[east,north]
 assert.equal(passing(100,0,list),east);assert.equal(passing(102,9,list),east);assert.equal(passing(97,-12,list),east)
 assert.equal(passing(104,0,list),null);assert.equal(passing(100,16,list),null)
 assert.equal(passing(300,50,list),north);assert.equal(passing(310,52,list),north);assert.equal(passing(300,54,list),null);assert.equal(passing(316,50,list),null)
 assert.equal(passing(0,0,list),null)
 // No real line overlaps another.
 for(const t of traps)assert.equal(passing(t.at[0],t.at[1]),t)
}
for(const fps of [12.5,30,60,120]){
 // Driving through at any frame rate is read exactly once.
 const best={},dt=1/fps
 const lens=cameras({best:id=>best[id]||0})
 const trap=traps[0],[gx,gz]=trap.at
 function drive(kmh,from=-40,to=40){
  const events=[],speed=kmh/3.6
  for(let x=from;x<=to;x+=speed*dt){const e=lens.step(dt,gx+x,gz+2,kmh);if(e)events.push(e)}
  return events
 }
 const settle=()=>{for(let t=0;t<6;t+=dt)lens.step(dt,gx+500,gz,0)}
 // Crawling past is ignored and does not put the camera to sleep.
 assert.deepEqual(drive(30),[])
 let seen=drive(60)
 assert.equal(seen.length,1);assert.equal(seen[0].trap,trap);assert.equal(seen[0].kmh,60);assert.equal(seen[0].grade,0);assert.equal(seen[0].pay,0);assert(seen[0].record)
 best[trap.id]=60
 // Straight back through while it rests: nothing.
 assert.deepEqual(drive(120,-10,10),[])
 settle()
 seen=drive(118.6)
 assert.equal(seen.length,1);assert.equal(seen[0].kmh,119);assert.equal(seen[0].grade,2);assert.equal(seen[0].pay,350)
 best[trap.id]=119;settle()
 seen=drive(200)
 assert.equal(seen.length,1,'at '+fps+' fps');assert.equal(seen[0].grade,3);assert.equal(seen[0].pay,600)
 best[trap.id]=200;settle()
 seen=drive(150)
 assert.equal(seen.length,1);assert.equal(seen[0].pay,0);assert(!seen[0].record)
 // Another camera keeps its own clock.
 const other=traps[1]
 const far=lens.step(dt,other.at[0],other.at[1],90)
 assert.equal(far.trap,other);assert.equal(far.pay,100)
}
{
 assert(wires.trap.length>=2);for(const line of wires.trap)assert(line.includes('{place}')&&line.includes('{speed}'))
 for(const key of ['snaps','trapBest','honks'])assert(sheet.some(row=>row[0]===key),key)
 assert.equal(rating(()=>0,k=>k==='golds'?10:0,0).points,600)
 assert(lines.honk.length>=4)
}
console.log('Speed trap tiers, gates, single readings and payouts passed')
