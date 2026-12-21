import assert from 'node:assert/strict'
import {site,stands,spacing,seconds,rate,kinds,tiers,grade,medal,standX,rowZ,inLane,settle,round} from './alley.js'
import {wires,fill} from './bulletin.js'
import {sheet,rating} from './record.js'
function dice(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
{
 // The row is centred on the lane, north of the rope, and every stand has its own place.
 assert.equal(stands,7);assert.equal(standX(3),site.x);assert.equal(rowZ(),site.z-site.depth)
 assert.equal(new Set(Array.from({length:stands},(_,i)=>standX(i))).size,stands)
 assert(Math.abs(standX(0)-site.x)<site.half&&Math.abs(standX(stands-1)-site.x)<site.half,'every stand faces the lane')
 assert(Math.abs(standX(1)-standX(0)-spacing)<1e-9)
 // Shots count from behind the rope only.
 assert(inLane(site.x,site.z));assert(inLane(site.x-site.half,site.z+site.back))
 assert(!inLane(site.x,site.z-1),'in front of the rope');assert(!inLane(site.x,site.z+site.back+1));assert(!inLane(site.x+site.half+1,site.z+1))
 assert(site.depth+site.back<20,'a pistol reaches from the back of the lane')
}
{
 // Medals climb in score and pay; each pays once, and every point pays a little.
 assert.deepEqual(tiers.map(t=>t.name),['Bronze','Silver','Gold'])
 for(let i=1;i<tiers.length;i++){assert(tiers[i].score>tiers[i-1].score);assert(tiers[i].pay>tiers[i-1].pay)}
 const [b,s,g]=tiers
 assert.equal(grade(0),0);assert.equal(grade(b.score-1),0);assert.equal(grade(b.score),1);assert.equal(grade(s.score),2);assert.equal(grade(g.score),3);assert.equal(grade(999),3)
 assert.equal(medal(0),'');assert.equal(medal(b.score),'Bronze');assert.equal(medal(g.score-1),'Silver');assert.equal(medal(g.score),'Gold')
 assert.deepEqual(settle(0,0),{grade:0,pay:0,bonus:0,record:false})
 assert.deepEqual(settle(0,5),{grade:0,pay:5*rate,bonus:0,record:true})
 assert.deepEqual(settle(0,b.score),{grade:1,pay:b.score*rate,bonus:b.pay,record:true})
 assert.deepEqual(settle(b.score,b.score+1),{grade:1,pay:(b.score+1)*rate,bonus:0,record:true})
 assert.deepEqual(settle(b.score,g.score),{grade:3,pay:g.score*rate,bonus:s.pay+g.pay,record:true})
 assert.deepEqual(settle(g.score,g.score),{grade:3,pay:g.score*rate,bonus:0,record:false})
 assert.deepEqual(settle(0,g.score),{grade:3,pay:g.score*rate,bonus:b.pay+s.pay+g.pay,record:true})
 assert.deepEqual(settle(g.score+5,b.score),{grade:1,pay:b.score*rate,bonus:0,record:false})
}
{
 // A round opens on cans, never shows two ducks, and ends on time with everything put away.
 const r=round({random:dice(7)})
 assert.equal(r.state,'idle');assert.equal(r.hit(0),null);assert.equal(r.step(1),null)
 assert(r.start());assert(!r.start(),'one round at a time')
 assert.equal(r.state,'live');assert.equal(r.left,seconds);assert.equal(r.text,'Tin Can Alley · 0 pts · '+seconds+' s')
 let shown=0,most=0,clock=0,first=[],before=r.slots.map(s=>s.kind)
 const seen={can:0,gold:0,duck:0}
 let result=null
 while(!result&&clock<seconds+5){
  result=r.step(1/30);clock+=1/30
  if(result)break
  const now=r.slots.map(s=>s.kind)
  now.forEach((k,i)=>{if(k&&k!==before[i]){shown++;seen[k]++;if(first.length<2)first.push(k)}})
  before=now
  const up=now.filter(Boolean).length
  most=Math.max(most,up)
  assert(now.filter(k=>k==='duck').length<=1,'two ducks at once')
 }
 assert.deepEqual(first,['can','can'])
 assert(Math.abs(clock-seconds)<.1,'ended at '+clock)
 assert.deepEqual(result,{event:'over',score:0,hits:0,ducks:0})
 assert.equal(r.state,'idle');assert(r.slots.every(s=>!s.kind))
 assert(shown>30&&shown<42,'targets shown '+shown);assert(most>=2&&most<=4,'most up at once '+most)
 assert(seen.duck>4&&seen.gold>1&&seen.can>seen.duck,JSON.stringify(seen))
}
{
 // Hits score by kind, the score never drops below zero, and a fallen target cannot be hit twice.
 const order=[.5,0,.5,0,.5,.99,.5,0],r=round({random:()=>order.shift()??.5})
 r.start()
 const up=()=>r.slots.findIndex(s=>s.kind)
 const wait=()=>{for(let i=0;i<200&&up()<0;i++)r.step(.05);return up()}
 let i=wait();assert.equal(r.slots[i].kind,'can')
 assert.deepEqual(r.hit(i),{kind:'can',points:1,score:1});assert.equal(r.hit(i),null);assert.equal(r.hits,1)
 i=wait();assert.deepEqual(r.hit(i),{kind:'can',points:1,score:2})
 i=wait();assert.equal(r.slots[i].kind,'gold');assert.deepEqual(r.hit(i),{kind:'gold',points:kinds.gold.points,score:2+kinds.gold.points})
 i=wait();assert.equal(r.slots[i].kind,'duck')
 const duck=r.hit(i);assert.equal(duck.kind,'duck');assert.equal(duck.score,Math.max(0,5+kinds.duck.points));assert.equal(r.ducks,1);assert.equal(r.hits,3)
 assert.equal(r.text,'Tin Can Alley · '+r.score+' pts · '+Math.ceil(r.left)+' s')
 // A duck on an empty card leaves the score at zero.
 const low=round({random:()=>0});low.start()
 for(let k=0;k<400&&!low.slots.some(s=>s.kind==='duck');k++)low.step(.05)
 assert.equal(low.hit(low.slots.findIndex(s=>s.kind==='duck')).score,0)
 // An unhit target drops on its own and its stand rests before the next one.
 const lone=round({random:()=>.5,count:1});lone.start()
 for(let k=0;k<40&&!lone.slots[0].kind;k++)lone.step(.05)
 assert.equal(lone.slots[0].kind,'can')
 let t=0;while(lone.slots[0].kind&&t<5){lone.step(.05);t+=.05}
 assert(Math.abs(t-kinds.can.life)<.11,'can stayed up '+t)
 assert(kinds.gold.life<kinds.can.life,'gold cans are quick')
 // Stopping clears the stands and pays nothing.
 assert(lone.stop());assert(!lone.stop());assert.equal(lone.state,'idle');assert.equal(lone.step(1),null)
}
{
 // Skill beats spraying: a shooter who lines up cans and spares ducks outscores one who fires at whatever is nearest.
 function play(seed,careful){
  const r=round({random:dice(seed)});r.start()
  let x=site.x,cool=0
  const age=r.slots.map(()=>0),dt=1/30
  while(r.state==='live'){
   let aim=-1,near=1e9,want=-1,best=1e9
   r.slots.forEach((s,i)=>{
    age[i]=s.kind?age[i]+dt:0
    if(!s.kind)return
    const d=Math.abs(standX(i)-x)
    if(d<near){near=d;aim=i}
    if(s.kind!=='duck'&&age[i]>=1&&d<best){best=d;want=i}
   })
   cool-=dt
   if(careful){
    if(want>=0){const dx=standX(want)-x;x+=Math.sign(dx)*Math.min(Math.abs(dx),2.6*dt)}
    if(want>=0&&aim===want&&cool<=0){r.hit(aim);cool=.31}
   }else if(aim>=0&&cool<=0){r.hit(aim);cool=.31}
   r.step(dt)
  }
  return r.score
 }
 const median=list=>list.sort((a,b)=>a-b)[list.length>>1]
 const careful=median(Array.from({length:120},(_,i)=>play(i+1,true))),spray=median(Array.from({length:120},(_,i)=>play(i+1,false)))
 assert(spray<tiers[0].score,'spraying usually misses Bronze: '+spray)
 assert(careful>=tiers[1].score,'a slow careful shooter reaches Silver: '+careful)
 assert(careful<tiers[2].score+6,'Gold still takes pace: '+careful)
}
{
 // The round is on the wire, the rap sheet and the rating.
 assert(wires.alley.length>=2)
 for(const line of wires.alley)assert(!fill(line,{score:31,medal:'Gold'}).includes('{'))
 for(const key of ['canRounds','canBest','cans'])assert(sheet.some(row=>row[0]===key),key)
 const base=rating(()=>0,()=>0).points
 assert(rating(k=>k==='canBest'?30:0,()=>0).points>base)
 assert.equal(rating(k=>k==='canBest'?4000:0,()=>0).points,rating(k=>k==='canBest'?40:0,()=>0).points,'the rating caps one lucky score')
}
console.log('alley: lane, medals, pop-up round, skill and records pass')
