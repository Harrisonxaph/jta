import {fleet} from './fleet.js'
import {contract,jobs} from './jobs.js'
import {outside,bridges} from './island.js'
import {roads} from './police.js'
import {Group,Vector3} from 'three'
import assert from 'node:assert/strict'
const S=new Group(),dog=new Group(),car=new Group()
function group(parent,x=0,y=0,z=0){
 const obj=new Group()
 parent.add(obj)
 obj.position.set(x,y,z)
 return obj
}
const noop=()=>new Group()
let reports=0
car.position.set(1,0,14)
const cars=fleet({S,car,dog,red:0xff0000,box:noop,ball:noop,cyl:noop,sign:noop,group,blocked:outside,report:()=>reports++})
dog.position.set(1.7,0,-12)
cars.take(cars.nearest())
assert.equal(cars.model.name,'Comet')
assert.notEqual(cars.spawn(),14)
assert.equal(reports,0)
dog.position.set(34,0,-50)
const cab=cars.nearest()
assert(cab.route)
cars.take(cab)
assert.equal(reports,1)
assert.equal(cars.model.name,'Cab')
assert.equal(cars.offer,480)
cars.crash(25)
assert(cars.offer<480&&cars.damaged>0)
cars.repair()
assert.equal(cars.sell(),480)
assert.equal(cars.sell(),0)
assert.equal(cars.model.name,'Roadster')
dog.position.set(3.5,0,-10)
cars.take(cars.nearest())
assert.equal(cars.model.name,'Comet')
assert.equal(reports,1)
const route=roads(outside)
const grid=route({x:0,z:0})
for(const z of bridges)assert(grid.some(n=>n.x===130&&n.z===z))
assert(outside(128,55,1))
for(const [i,job] of jobs.entries()){
 if(job.duty||job.chapter!==undefined){for(const [x,z] of job.points)assert(grid.some(n=>Math.hypot(n.x-x,n.z-z)<5));continue}
 if(job.boss)continue // Tested in biscuit.mjs
 if(job.stages){
  const run=contract(i)
  let alarms=0
  for(const [x,z,type] of job.stages){
   if(type!=='sea')assert(grid.some(n=>Math.hypot(n.x-x,n.z-z)<5))
   const attempt=(model,wanted=false,v=0,offer=0)=>run.advance(.1,{x,z},model,wanted,()=>alarms++,v,offer)
   const step=run.step
   const foot=type==='foot'||type==='walkout'
   const model=foot?null:type==='sea'?'Speedboat':'Cab'
   attempt(foot?'Cab':null)
   if(type==='stolen')assert.equal(attempt('Cab'),'Hijack moving traffic')
   if(type==='quiet'||type==='walkout')assert.equal(attempt(model,true),'Lose the police')
   if(type==='quiet')assert.equal(attempt(model,false,8),'Stop to deliver')
   assert.equal(run.step,step)
   const result=attempt(model,false,0,480)
   assert.equal(run.step,step+1)
   if(run.step===job.stages.length)assert.equal(result,'Paid')
  }
  assert.equal(alarms,job.stages.reduce((n,a)=>n+(a[4]||0),0))
  continue
 }
 if(job.boat)continue // Open-water gates and dock approaches are covered in boat.mjs.
 const run=contract(i)
 let result,alarm=0
 for(const [x,z] of job.points){
  assert(grid.some(n=>Math.hypot(n.x-x,n.z-z)<5))
  if(i===1&&!run.step)assert.equal(run.advance(1,{x,z},'Cab',false,noop),'Take a Comet')
  if(i===2&&run.step===job.points.length-1)assert.equal(run.advance(1,{x,z},'Cab',true,noop),'Lose the police')
  if(i===6&&run.step===1)assert.equal(run.advance(1,{x,z},'Cab',false,noop,10),'Stop for passenger')
  if(job.export){
   assert.equal(run.advance(1,{x,z},'Cab',false,noop),'Hijack a car')
   assert.equal(run.advance(1,{x,z},'Cab',true,noop,0,480),'Lose the police')
   assert.equal(run.advance(1,{x,z},'Cab',false,noop,9,480),'Stop to trade')
  }
  result=run.advance(1,{x,z,y:62},job.air?'Helicopter':job.model||'Comet',false,()=>alarm++,0,480)
 }
 assert.equal(result,'Paid')
 if(i===2)assert.equal(alarm,3)
 if(job.limit&&!job.race&&!job.trial)assert.equal(contract(i).advance(job.limit+1,new Vector3(),job.air?'Helicopter':'Cab',false,noop),'Time up')
}
console.log('Parked swaps, hijacking, reset, bridges, jobs and time limits passed')

import {stunts,jumps} from './stunts.js'
let money=0
const tricks=stunts({S,G:group(S),box:noop,group,batch:noop,car,jobs:{earn:cash=>money+=cash,toast:noop},music:{note:noop}})
for(const [x,z,side] of jumps){
 const initial=money
 let airborne=false
 for(let i=-40;i<170;i++){
  const d=i*20/60
  car.position.x=x+(side?d:0)
  car.position.z=z+(side?0:d)
  if(i===-40)tricks.clear()
  tricks.update(1/60,true,20,0)
  airborne||=tricks.flying
 }
 assert(airborne)
 assert(!tricks.flying&&car.position.y===0&&money>initial)
}
console.log('All five ramp launches, landings and rewards passed')
const prior=money
car.position.set(0,0,50);tricks.clear()
for(let i=0;i<60;i++){
 car.position.z-=.25
 tricks.update(1/60,true,15,i<40?4:0)
}
assert.equal(money-prior,20)
console.log('10 metre slide, tyre trails and drift reward passed')
