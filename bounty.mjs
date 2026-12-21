import assert from 'node:assert/strict'
import {bountyHunt,purse,harm,wanted,rides} from './bounty.js'
import {carts,price,rest,order,facing,half,hit} from './treats.js'
import {wires} from './bulletin.js'
import {sheet,rating} from './record.js'
import {lines} from './chatter.js'

// A 50 m grid of stops joined by straight roads stands in for the bay.
const stops=[]
for(let x=0;x<=600;x+=50)for(let z=0;z<=300;z+=50)stops.push([x,z,0])
// Drive one axis, then the other, dropping a point every 6 m.
function route(from,to){
 const points=[]
 let [x,z]=from
 const walk=(axis,goal)=>{
  while(Math.abs((axis?z:x)-goal)>.01){
   const now=axis?z:x,next=now+Math.sign(goal-now)*Math.min(6,Math.abs(goal-now))
   if(axis)z=next;else x=next
   points.push([x,z])
  }
 }
 // Stay on the street the car is already on until the next corner.
 if(Math.abs(x/50-Math.round(x/50))<1e-6){walk(1,to[1]);walk(0,to[0])}
 else{walk(0,to[0]);walk(1,to[1])}
 return points
}
function seeded(seed=7){return()=>(seed=(seed*16807)%2147483647)/2147483647}
{
 // The purse climbs with every claim and stops at a ceiling.
 assert.equal(purse(0),600);assert.equal(purse(1),750);assert.equal(purse(16),3000);assert.equal(purse(40),3000);assert.equal(purse(-3),600)
 assert.equal(new Set(wanted).size,wanted.length);assert(wanted.length>=10)
 assert(harm.blast>=100&&harm.ram>harm.shot&&harm.shot>0)
 assert.equal(Math.ceil(100/harm.shot),4);assert.equal(Math.ceil(100/harm.ram),3)
}
for(const fps of [15,30,60,120]){
 const hunt=bountyHunt({stops,route,random:seeded(fps)}),dt=1/fps
 assert.equal(hunt.state,'idle');assert.equal(hunt.mark,null);assert.equal(hunt.text,'')
 assert.equal(hunt.step(dt,{x:0,z:0}),null);assert.equal(hunt.hit('shot'),null);assert.equal(hunt.stop(),null)
 assert(hunt.start(300,150,2));assert(!hunt.start(300,150,2))
 const mark=hunt.mark,gap=Math.hypot(mark.x-300,mark.z-150)
 assert(gap>110&&gap<270);assert.equal(mark.health,100);assert.equal(mark.pay,purse(2))
 assert.equal(mark.name,wanted[2]);assert.equal(mark.ride,rides[2])
 assert.equal(hunt.text,'Bounty · '+wanted[2]+' · 100% · 160s')
 // Left alone it cruises; it never leaves the road grid and never jumps.
 let last=[mark.x,mark.z],moved=0
 for(let t=0;t<20;t+=dt){
  assert.equal(hunt.step(dt,{x:300,z:150}),null)
  const jump=Math.hypot(mark.x-last[0],mark.z-last[1])
  assert(jump<=18*dt+1e-6,'jump '+jump)
  assert(Math.abs(mark.x/50-Math.round(mark.x/50))<1e-6||Math.abs(mark.z/50-Math.round(mark.z/50))<1e-6,'off the grid')
  moved+=jump;last=[mark.x,mark.z]
 }
 assert(moved>60,'cruised '+moved)
 // A hunter on its tail spooks it into a sprint.
 const calm=mark.speed
 for(let t=0;t<6;t+=dt)hunt.step(dt,{x:mark.x+10,z:mark.z})
 assert(mark.spooked);assert(mark.speed>calm+4&&mark.speed<=18)
 assert(hunt.near(mark.x+1,mark.z-1));assert(!hunt.near(mark.x+9,mark.z))
 // Three bullets dent it, the fourth wrecks it and pays the purse.
 assert.equal(hunt.hit('feather'),null)
 for(let i=1;i<=3;i++)assert.deepEqual(hunt.hit('shot'),{event:'hurt',health:100-25*i})
 assert(hunt.text.includes(' 25% '))
 const spot=[mark.x,mark.z],done=hunt.hit('shot')
 assert.equal(done.event,'wrecked');assert.equal(done.pay,purse(2));assert.equal(done.name,wanted[2])
 assert.deepEqual([done.x,done.z],spot);assert.equal(hunt.state,'idle');assert.equal(hunt.mark,null)
 // One blast is enough; two rams and a bullet also do it.
 assert(hunt.start(100,100,0));assert.equal(hunt.hit('blast').event,'wrecked')
 assert(hunt.start(100,100,0))
 assert.equal(hunt.hit('ram').health,66);assert.equal(hunt.hit('ram').health,32);assert.equal(hunt.hit('shot').health,7);assert.equal(hunt.hit('ram').event,'wrecked')
 // Out of time: the mark gets away.
 assert(hunt.start(100,100,5))
 let result=null,clock=0
 while(!result&&clock<200){result=hunt.step(dt,{x:100,z:100});clock+=dt}
 assert.deepEqual(result,{event:'escaped',name:wanted[5]});assert(Math.abs(clock-160)<.2);assert.equal(hunt.state,'idle')
 // Dropping a hunt hands back the mark and clears the board.
 assert(hunt.start(100,100,0));assert.equal(hunt.stop().name,wanted[0]);assert.equal(hunt.state,'idle')
}
{
 // A chased mark keeps running away rather than circling back to the hunter.
 const hunt=bountyHunt({stops,route,random:seeded(3)}),dt=1/30
 assert(hunt.start(300,150,0))
 const mark=hunt.mark
 let close=0,samples=0
 for(let t=0;t<120;t+=dt){
  // The hunter trails 30 m behind at the same pace.
  const far=Math.hypot(mark.x-300,mark.z-150)
  hunt.step(dt,{x:mark.x-30,z:mark.z});samples++
  if(far<1)close++
 }
 assert(close<samples*.02)
 // No road means no hunt.
 const stuck=bountyHunt({stops,route:()=>null,random:seeded(4)})
 assert(!stuck.start(300,150,0));assert.equal(stuck.state,'idle')
 const empty=bountyHunt({stops:[[0,0,0]],route,random:seeded(4)})
 assert(!empty.start(0,0,0))
}
{
 // Treat carts: spread out, sold only to a hungry dog with the money.
 assert(carts.length>=10)
 for(const a of carts)for(const b of carts)if(a!==b)assert(Math.hypot(a[0]-b[0],a[1]-b[1])>=80)
 assert.equal(order(100,500),'full');assert.equal(order(60,price-1),'broke');assert.equal(order(60,price),'');assert.equal(order(1,price),'');assert.equal(order(0,500),'out')
 assert(price>0&&rest>0)
 // The long side follows the kerb.
 assert.equal(facing(0,0,(x,z)=>x>3),1);assert.equal(facing(0,0,(x,z)=>x< -3),1)
 assert.equal(facing(0,0,(x,z)=>z>3),0);assert.equal(facing(0,0,(x,z)=>z< -3),0);assert.equal(facing(0,0,()=>false),0)
 assert.deepEqual(half(1),[.5,.85]);assert.deepEqual(half(0),[.85,.5])
 const stalls=[{x:10,z:10,w:.85,d:.5},{x:50,z:10,w:.5,d:.85}]
 assert(hit(stalls,10.8,10,.1));assert(!hit(stalls,11.2,10,.3));assert(hit(stalls,10,10.5,.1));assert(!hit(stalls,10,10.9,.37))
 assert(hit(stalls,50,10.9,.1));assert(!hit(stalls,50.9,10,.37));assert(!hit([],0,0,5))
}
{
 // The newsroom, the stat sheet, the rating and the cart banter all know the new work.
 assert(wires.bounty.length>=2);for(const line of wires.bounty)assert(line.includes('{name}')&&line.includes('{place}'))
 assert(sheet.some(row=>row[0]==='bounties'&&row[1]==='Bounties claimed'));assert(sheet.some(row=>row[0]==='treats'&&row[1]==='Treats bought'))
 const get=k=>k==='bounties'?5:0
 assert.equal(rating(get,()=>0,0).points-rating(()=>0,()=>0,0).points,400)
 assert(lines.treat.length>=3)
}
console.log('Bounty purses, fleeing marks, damage, escapes and treat carts passed')
