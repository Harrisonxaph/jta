import {obstacles} from './spatial.js'
import {beyond,regions,sprint} from './beyond.js'
import {contract,jobs as contracts} from './jobs.js'
import {Group,Vector3} from 'three'
import assert from 'node:assert/strict'
import {streets} from './streets.js'
import {crews,shops,downtown} from './downtown.js'
import {districts,passZ} from './districts.js'
import {outside} from './island.js'
import {roads} from './police.js'
import {stands} from './specials.js'
import {pedestrians} from './people.js'
import {fleet} from './fleet.js'
const S=new Group(),car=new Group(),dog=new Group()
const object=(parent,x=0,y=0,z=0)=>{
 const o=new Group()
 o.position.set(x,y,z);parent.add(o);return o
}
const empty=()=>new Group(),blocks=[],posts=[]
const props={S,car,dog,box:empty,sign:empty,batch(){},group:object,cyl:empty,ball:empty,red:0xff0000,colors:[1,2,3,4,5,6],P:Math.PI}
downtown({...props,G:new Group(),blocks,palm:(x,z)=>posts.push([x,z])})
districts({...props,G:new Group(),blocks,palm:(x,z)=>posts.push([x,z]),rod:empty})(.3)
let batches=0
const stream=beyond({...props,blocks,G:new Group(),rod:empty,batch(){batches++},palm:(x,z)=>posts.push([x,z])})
stream(0)
assert.equal(batches,1)
for(let i=0;i<10;i++)stream(1150)
assert.equal(batches,9)
const original=(x,z,r)=>outside(x,z,r)||blocks.some(([a,b,w,d])=>Math.abs(x-a)<w+r&&Math.abs(z-b)<d+r)||posts.some(([a,b])=>Math.hypot(a-x,b-z)<r+.22)
const occupied=obstacles(blocks,posts)
const blocked=(x,z,r)=>outside(x,z,r)||occupied(x,z,r)
for(let i=0;i<6000;i++){
 const x=(i*41.061)%1420-44,z=(i*27.89)%464-306,r=i%6*.65
 assert.equal(blocked(x,z,r),original(x,z,r))
}
const extra=[],trees=[],late=obstacles(extra,trees)
assert(!late(-24,48,.5))
extra.push([-25,43,2,6]);trees.push([72.1,24])
assert(late(-24,48,.5)&&late(71.9,24,.4))
const network=roads(blocked)({x:0,z:14})
for(const [,x,z] of regions)assert(network.some(n=>n.x===x&&n.z===z))
for(let x=850;x<=1350;x++)assert(!blocked(x,0,2))
for(let x=950;x<=1350;x+=50)for(let z=-150;z<=150;z++)assert(!blocked(x,z,2))
for(let z=-150;z<=150;z+=50)for(let x=950;x<=1350;x++)assert(!blocked(x,z,2))
const trial=contract(contracts.indexOf(sprint))
trial.advance(100,{x:850,z:0},'Comet')
assert.equal(trial.left,sprint.limit)
trial.advance(.1,{x:1250,z:0},'Comet')
assert.equal(trial.advance(sprint.limit+1,{x:1300,z:0},'Comet'),'Time up')
for(const p of [...shops,...crews,...stands.map(([x,z])=>({x,z}))]){
 assert(!blocked(p.x,p.z,.38))
 assert(network.some(n=>Math.hypot(n.x-p.x,n.z-p.z)<4))
}
for(let x=350;x<=550;x+=50)for(let z=-150;z<=150;z++)assert(!blocked(x,z,1.5))
for(let z=-150;z<=150;z+=50)for(let x=350;x<=550;x++)assert(!blocked(x,z,1.5))
for(let x=550;x<=850;x+=50){
 for(let z=(x===750||x===800)?-50:-150;z<=150;z++)assert(!blocked(x,z,2),'avenue '+x+','+z)
}
for(let z=-150;z<=150;z+=50){
 for(let x=550;x<=850;x++){
  const road=z===-100&&x>=700?passZ(x):z
  assert(!blocked(x,road,2),'road '+x+','+road)
 }
}
for(const [x,z] of [[625,-9],[575,-9],[675,-9],[625,-109],[775,-9],[675,91],[800,153.6],[850,-100],[775,-100]]){
 assert(!blocked(x,z,1.5))
 assert(network.some(n=>Math.hypot(n.x-x,n.z-z)<3.5),'route to '+x+','+z)
}
assert(blocked(775,-125,1)&&blocked(625,-22,1)&&blocked(857,10,.5)&&!blocked(857,0,1.6))
console.log('Streets, shops, courts, eastern venues, Timber Pass and Eastport are connected')
let stars=0,money=0,explosions=0
const patrol={report:()=>stars++,get wanted(){return stars>0}}
const jobs={toast(){},earn:n=>money+=n}
const people=pedestrians(props)
const vehicles=fleet({...props,blocked,report:patrol.report,explode:()=>explosions++})
const hud={}
const events=streets({S,people,jobs,patrol,vehicles,blocked,music:{note(){}},$:()=>hud})
const p=dog.position
function step(seconds){
 for(let i=0;i<seconds*60;i++){
  people(1/60,p,false,0)
  events.tick(1/60,p,true)
 }
}
p.set(-5.8,0,22);step(.1)
assert(events.rob());step(.8);p.z+=5;step(3)
assert.equal(stars,0)
p.z=22;step(.1);assert(events.rob());step(3);assert.equal(stars,1)
events.reset();stars=0;step(1);assert.equal(money,0)
p.set(375,0,25);step(6)
assert(p.z>=44,'Crew drives the player back')
p.z=25;step(.1)
for(const w of people.crowd)if(w.rival&&w.root.position.distanceTo(p)<12)people.knock(w,0,2)
step(2.5);assert.equal(money,800)
p.x=0;step(5);p.x=375;step(2)
assert.equal(hud.textContent,'Coral Kings · Yours')
assert(people.crowd.filter(w=>w.rival&&!w.lookout&&w.x<400).every(w=>w.defeated))
for(let i=0;i<3;i++)assert(vehicles.shoot(3.5,6))
assert.equal(explosions,1)
assert(!vehicles.hit(3.5,6,.5))
vehicles.tick(16,p,false)
assert(vehicles.hit(3.5,6,.5))
console.log('Interrupted robbery, lost loot, rival attacks, turf ownership and vehicle destruction passed')
