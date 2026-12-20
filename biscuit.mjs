import assert from 'node:assert/strict'
import {contract,jobs} from './jobs.js'
import {assignments,pier} from './biscuit.js'
import {inventory,weapons} from './arsenal.js'
import {shops} from './downtown.js'

assert.deepEqual(jobs.slice(13,16),assignments)
assert.deepEqual(assignments[0].points[0],[shops[0].x,shops[0].z])
for(const i of [13,14,15]){
 const job=contract(i)
 let alarms=0
 const advance=([x,z],model=null,wanted=false,speed=0)=>job.advance(.016,{x,z},model,wanted,()=>alarms++,speed)
 if(i<15){
  job.notify(i===13?'loot':'shop')
  advance(job.point)
  assert.equal(job.step,0)
  job.notify(job.job.boss)
  assert.equal(advance(job.point,null,true),'Lose the police')
 }else{
  const car='Interceptor',bridge=[125,0],finish=[400,0]
  assert.equal(advance(bridge,'Comet'),'Get an Interceptor')
  assert.equal(advance(finish,car),'Cross Sunset Bridge')
  assert.equal(alarms,0)
  advance(bridge,car)
  advance(bridge,car,true)
  assert.equal(alarms,2)
  assert.equal(advance(finish,car,true),'Lose the police')
  assert.equal(advance(finish),'Get an Interceptor')
  assert.equal(advance(finish,car,false,-5),'Park the cruiser')
  assert(!job.returning)
  advance(finish,car,false,0)
 }
 assert(job.returning)
 assert.deepEqual(job.point,pier)
 assert.equal(advance(pier,'Roadster'),'Return on foot')
 assert.equal(advance(pier,null,true),'Lose the police')
 // Even walking into the ring requires the separate in-person hand-in.
 assert.equal(advance(pier),'Return to Don Biscuit')
}
const bag=inventory()
assert.equal(bag.equip(3),false)
assert.equal(bag.fire(),0)
assert.equal(bag.ammo[0],Infinity)
for(const i of [1,2,3]){
 assert.equal(bag.collect(i),weapons[i].pack)
 assert.equal(bag.slot,i)
 assert(bag.equip(0))
 for(let k=1;k<4;k++)assert.equal(bag.collect(i),weapons[i].pack)
 assert.equal(bag.collect(i),0)
 assert.equal(bag.slot,0)
 assert(bag.equip(i))
 const loaded=inventory(JSON.parse(JSON.stringify({ammo:bag.ammo,slot:bag.slot})))
 assert.equal(loaded.slot,i)
 assert.equal(loaded.ammo[i],weapons[i].pack*4)
 for(let k=0;k<weapons[i].pack*4;k++)assert.equal(loaded.fire(),i)
 assert.equal(loaded.slot,0)
 assert(!loaded.equip(i))
}
assert.equal(inventory({slot:2,ammo:[null,18,-1,999]}).slot,0)
assert.equal(inventory({slot:3,ammo:[null,18,-1,999]}).ammo[3],96)
console.log('All three Don Biscuit assignments, weapon swaps, ammo limits, fallback and reload passed')
