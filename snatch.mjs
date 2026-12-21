import assert from 'node:assert/strict'
import {seconds,heat,rest,reach,pitches,footing,fee,sausageRun} from './snatch.js'
import {carts} from './treats.js'
import {site} from './alley.js'
import {traps} from './traps.js'
import {wires,fill} from './bulletin.js'
import {sheet,rating} from './record.js'
import {lines} from './chatter.js'
{
 // Six stalls, spread across the bay, each facing one road and clear of carts, cameras and the alley.
 assert.equal(pitches.length,6)
 for(const [x,z,a,b] of pitches){
  assert.equal(Math.abs(a)+Math.abs(b),1,'faces one way');assert(Number.isInteger(x)&&Number.isInteger(z))
  for(const [cx,cz] of carts)assert(Math.hypot(cx-x,cz-z)>=30,'crowds a treat cart at '+cx+','+cz)
  for(const t of traps)assert(Math.hypot(t.at[0]-x,t.at[1]-z)>=20,'under camera '+t.id)
  assert(Math.hypot(site.x-x,site.z-z)>40,'in the alley')
 }
 for(const p of pitches)for(const q of pitches)if(p!==q)assert(Math.hypot(p[0]-q[0],p[1]-q[1])>150,'stalls too close')
 assert(Math.max(...pitches.map(p=>p[0]))-Math.min(...pitches.map(p=>p[0]))>1000,'spread east to west')
 assert.deepEqual(footing([0,0,0,1]),[1.3,.7]);assert.deepEqual(footing([0,0,-1,0]),[.7,1.3])
 // Pay grows with the distance to carry.
 assert.equal(fee(0),200);assert.equal(fee(170),370);assert.equal(fee(400),600);assert.equal(fee(-5),200);assert(fee(300)>fee(200))
 assert(heat>=2,'the butcher calls it in');assert(seconds>=60&&rest>seconds)
}
const stops=[[0,0,0],[100,0,0],[200,0,0],[300,0,0],[0,250,1],[500,0,0],[900,900,0]]
{
 // A snatch picks a drop a fair run away, starts the clock and empties that stall.
 const order=[0],run=sausageRun({stops,count:3,random:()=>order.shift()??.99})
 assert.equal(run.state,'idle');assert.equal(run.goal,null);assert.equal(run.step(1,{x:0,z:0}),null);assert(!run.drop())
 assert.equal(run.grab(5,0,0),'nowhere');assert.equal(run.grab(-1,0,0),'nowhere')
 assert.equal(run.grab(1,0,0),'')
 assert.equal(run.state,'run');assert.equal(run.stall,1);assert.deepEqual(run.goal,[200,0]);assert.equal(run.pay,fee(200));assert.equal(run.left,seconds)
 assert.equal(run.text,'Sausage run · $400 · '+seconds+' s')
 assert.equal(run.wait(1),rest);assert.equal(run.wait(0),0);assert.equal(run.wait(9),0)
 assert.equal(run.grab(0,0,0),'busy','one string at a time')
 // The clock runs while the dog is on the way.
 assert.equal(run.step(10,{x:50,z:0}),null);assert.equal(run.left,seconds-10);assert.equal(run.text,'Sausage run · $400 · '+(seconds-10)+' s')
 assert.equal(run.wait(1),rest-10)
 assert.equal(run.step(1,{x:200+reach+.5,z:0}),null,'not there yet')
 const done=run.step(1,{x:200+reach-.5,z:0})
 assert.equal(done.event,'delivered');assert.equal(done.pay,400);assert(done.left>0)
 assert.equal(run.state,'idle');assert.equal(run.goal,null)
 // The same stall is sold out until it restocks; another one is not.
 assert.equal(run.grab(1,0,0),'empty')
 assert.equal(run.grab(2,0,0),'')
 assert.deepEqual(run.goal,[0,250],'the last stop inside the ring');assert.equal(run.pay,fee(250),'paid by distance')
}
{
 // Too slow and the sausages go cold. Dropping them ends the run without a result.
 const run=sausageRun({stops,count:2,random:()=>0})
 assert.equal(run.grab(0,0,0),'')
 let out=null,t=0
 while(!out&&t<seconds+5){out=run.step(.5,{x:0,z:0});t+=.5}
 assert.deepEqual(out,{event:'late'});assert(Math.abs(t-seconds)<.6);assert.equal(run.state,'idle')
 assert.equal(run.grab(1,0,0),'');assert(run.drop());assert(!run.drop());assert.equal(run.state,'idle');assert.equal(run.step(1,{x:200,z:0}),null)
 // Stalls restock on their own.
 assert(run.wait(0)>0)
 for(let i=0;i<rest*2;i++)run.step(1,{x:0,z:0})
 assert.equal(run.wait(0),0);assert.equal(run.wait(1),0);assert.equal(run.grab(0,0,0),'')
 // With nobody a fair run away there is no snatch, and the stall keeps its sausages.
 const lonely=sausageRun({stops:[[10,0,0],[2000,0,0]],count:1})
 assert.equal(lonely.grab(0,0,0),'nowhere');assert.equal(lonely.wait(0),0);assert.equal(lonely.state,'idle')
}
{
 // Every drop is between the near and far rings, whatever the dice say.
 for(let k=0;k<50;k++){
  const run=sausageRun({stops,count:1,random:()=>k/50})
  assert.equal(run.grab(0,0,0),'')
  const d=Math.hypot(...run.goal)
  assert(d>=170&&d<=400,'drop at '+d);assert.equal(run.pay,fee(d))
 }
}
{
 // On the wire, the rap sheet, the rating and in the butcher's mouth.
 assert(wires.sausage.length>=2)
 for(const line of wires.sausage)assert(!fill(line,{place:'Eastport'}).includes('{'))
 for(const key of ['sausageRuns','sausageCash','snatched'])assert(sheet.some(row=>row[0]===key),key)
 assert(rating(k=>k==='sausageRuns'?3:0,()=>0).points>rating(()=>0,()=>0).points)
 assert(lines.butcher.length>=4)
}
console.log('snatch: pitches, drops, clock, restock and records pass')
