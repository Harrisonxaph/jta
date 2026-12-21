import assert from 'node:assert/strict'
import {Group} from 'three'
import {fare,cabShift,frenzies,frenzy,reward,boxes,wad,pickups} from './hustle.js'
import {lines,chooser,chatter} from './chatter.js'
import {sheet} from './record.js'

// A 50 m grid of stops joined by straight roads stands in for the bay.
const stops=[]
for(let x=0;x<=600;x+=50)for(let z=0;z<=300;z+=50)stops.push([x,z,(x+z)/50%2])
const manhattan=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])
function seeded(seed=7){return()=>(seed=(seed*16807)%2147483647)/2147483647}
{
 assert.equal(fare(0),20);assert.equal(fare(300),110);assert(fare(900)>fare(450))
 for(const fps of [15,30,60,120]){
  const shift=cabShift({stops,reach:manhattan,random:seeded(fps)}),dt=1/fps
  assert.equal(shift.state,'idle');assert.equal(shift.step(dt,{x:0,z:0,speed:0,damage:0}),null)
  assert(shift.start(300,150));assert.equal(shift.state,'seek')
  let cash=0,damage=0
  for(let n=1;n<=6;n++){
   const pickup=shift.goal
   assert(Math.hypot(pickup[0]-300,pickup[1]-150)<=700)
   // Rolling through the stop never counts as a pickup.
   assert.equal(shift.step(dt,{x:pickup[0],z:pickup[1],speed:6,damage}),null)
   assert.equal(shift.step(dt,{x:pickup[0]+20,z:pickup[1],speed:0,damage}),null)
   const boarded=shift.step(dt,{x:pickup[0],z:pickup[1],speed:0,damage})
   assert.equal(boarded.event,'boarded');assert.equal(shift.state,'ride');assert.deepEqual(boarded.from,pickup)
   assert(boarded.metres>=60&&boarded.seconds>14)
   const drop=shift.goal
   assert.notDeepEqual(drop,pickup)
   // Five seconds on the road, then stop at the kerb.
   for(let t=0;t<5;t+=dt)assert.equal(shift.step(dt,{x:pickup[0],z:pickup[1],speed:20,damage}),null)
   if(n===3)damage+=30
   const paid=shift.step(dt,{x:drop[0],z:drop[1],speed:.5,damage})
   assert.equal(paid.event,'paid');assert.equal(paid.streak,n);assert.deepEqual(paid.at,drop)
   assert.equal(paid.rough,n===3);assert.equal(paid.tip===0,n===3)
   assert.equal(paid.bonus,n===5?200:0)
   assert.equal(paid.amount,fare(boarded.metres)+paid.tip+Math.min(100,10*(n-1))+paid.bonus)
   cash+=paid.amount
   assert(paid.more);assert.equal(shift.state,'seek')
  }
  assert.equal(shift.total,cash);assert.equal(shift.fares,6);assert.equal(shift.best,6)
  // Running out the meter loses the fare and the streak, not the shift.
  const pickup=shift.goal
  shift.step(dt,{x:pickup[0],z:pickup[1],speed:0,damage:0})
  let lost
  for(let i=0;i<fps*400&&!lost;i++)lost=shift.step(dt,{x:pickup[0],z:pickup[1],speed:0,damage:0})
  assert.equal(lost.event,'lost');assert(lost.more);assert.equal(shift.streak,0);assert.equal(shift.best,6)
  assert.deepEqual(shift.stop(),{fares:6,total:cash,best:6})
  assert.equal(shift.state,'idle');assert.equal(shift.goal,null)
 }
 // No connected stop means no shift, and a dead end after pickup ends it cleanly.
 assert.equal(cabShift({stops,reach:()=>Infinity}).start(0,0),false)
 assert.equal(cabShift({stops:[],reach:manhattan}).start(0,0),false)
 let calls=0
 const island=cabShift({stops,reach:(a,b)=>calls++?Infinity:manhattan(a,b),random:seeded(3)})
 assert(island.start(300,150))
 assert.equal(island.step(.1,{x:island.goal[0],z:island.goal[1],speed:0,damage:0}).event,'none')
 assert.equal(island.state,'idle')
 console.log('Cab fares, tips, streak bonuses and lost meters passed')
}
{
 assert.equal(new Set(frenzies.map(c=>c.id)).size,frenzies.length)
 assert.equal(reward(0),400);assert.equal(reward(7),1450)
 for(const c of frenzies){
  assert(c.goal>0&&c.seconds>=60&&c.brief&&c.at.length===2,c.id)
  assert(['wrecks','knocked','drift','air','speed'].includes(c.kind))
  const run=frenzy(c)
  assert.equal(run.text,c.name+' · 0/'+c.goal+(c.unit?' '+c.unit:'')+' · '+c.seconds+'s')
  run.add('other');run.add(c.kind,-4);run.add(c.kind,NaN)
  assert.equal(run.count,0)
  run.add(c.kind,c.goal-.5)
  assert.equal(run.step(1),'');assert.equal(run.over,'')
  run.add(c.kind,3)
  assert.equal(run.count,c.goal);assert.equal(run.over,'won')
  // A late timer cannot undo a win.
  assert.equal(run.step(1e6),'won')
  const slow=frenzy(c)
  for(let t=0;t<c.seconds-1;t+=.25)assert.equal(slow.step(.25),'')
  assert.equal(slow.step(2),'lost');assert.equal(slow.left,0)
  slow.add(c.kind,c.goal)
  assert.equal(slow.over,'lost')
 }
 const quit=frenzy(frenzies[0])
 assert.equal(quit.step(Infinity),'lost')
 console.log('Frenzy goals, timers and rewards passed')
}
{
 const made=[],S=new Group()
 const part=()=>{const g=new Group();made.push(g);return g}
 const loot=pickups({S,group(parent){const g=new Group();parent.add(g);return g},box:part,cyl:part,ball:part,batch(){}})
 assert.equal(S.children.length,0)
 const box=loot.place('donut',10,0),token=loot.place('token',40,0,{challenge:frenzies[0]})
 const taken=[],take=item=>{taken.push(item.type);if(item.type==='donut')item.rest=5;return true}
 const here={x:0,z:0}
 loot.tick(.1,0,here,1.5,take)
 assert.deepEqual(taken,[]);assert(box.g.visible&&token.g.visible)
 here.x=9
 loot.tick(.1,0,here,1.5,take)
 assert.deepEqual(taken,['donut']);assert(!box.g.visible)
 // A used box rests, then returns to the same spot.
 loot.tick(1,0,here,1.5,take)
 assert.deepEqual(taken,['donut'])
 loot.tick(4.2,0,here,1.5,()=>false)
 assert(box.g.visible);assert.equal(loot.items.length,2)
 // A refused pickup stays where it is.
 here.x=40
 loot.tick(.1,0,here,1.5,()=>false)
 assert(token.g.visible)
 token.off=true
 loot.tick(.1,0,here,1.5,take)
 assert(!token.g.visible);assert.deepEqual(taken,['donut'])
 // Loose cash is capped and expires.
 for(let i=0;i<20;i++)loot.drop('cash',100+i*3,50,5+i)
 assert.equal(loot.items.filter(i=>i.type==='cash').length,14)
 assert.equal(loot.items.find(i=>i.type==='cash').value,11)
 here.x=100+6*3;here.z=50
 loot.tick(.1,0,here,1.5,take)
 assert.equal(taken.at(-1),'cash');assert.equal(loot.items.filter(i=>i.type==='cash').length,13)
 here.x=-500
 loot.tick(30,0,here,1.5,take)
 assert.equal(loot.items.filter(i=>i.type==='cash').length,0)
 assert.equal(S.children.length,2)
 for(let i=0;i<50;i++){const n=wad(seeded(i+1));assert(n>=4&&n<=24&&Number.isInteger(n))}
 assert.equal(new Set(boxes.map(String)).size,boxes.length)
 console.log('Doughnut boxes, tokens and loose cash passed')
}
{
 for(const [kind,set] of Object.entries(lines)){
  assert(set.length>=3,kind)
  for(const line of set)assert(line.length<=28,line)
  const pick=chooser(seeded(5))
  let last=''
  for(let i=0;i<40;i++){
   const line=pick(kind)
   assert(set.includes(line));assert.notEqual(line,last)
   last=line
  }
 }
 assert.equal(chooser()('nothing'),'')
 const quiet=chatter({$:()=>null,C:null})
 quiet.say({x:0,y:0,z:0},'Hello');quiet.react('greet',{x:0,y:0,z:0});quiet.tick(1)
 const keys=sheet.filter(row=>row.length>1).map(row=>row[0])
 for(const key of ['fares','fareStreak','fareCash','bribes','picked'])assert(keys.includes(key),key)
 console.log('Bystander lines never repeat back to back')
}
