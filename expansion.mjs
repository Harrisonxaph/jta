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
dog.position.set(3.5,0,-10)
cars.take(cars.nearest())
assert.equal(cars.model.name,'Comet')
assert.equal(reports,1)
const route=roads(outside)
const grid=route({x:0,z:0})
for(const z of bridges)assert(grid.some(n=>n.x===130&&n.z===z))
assert(outside(128,55,1))
for(const [i,job] of jobs.entries()){
 const run=contract(i)
 let result,alarm=0
 for(const [x,z] of job.points){
  assert(grid.some(n=>Math.hypot(n.x-x,n.z-z)<5))
  if(i===1&&!run.step)assert.equal(run.advance(1,{x,z},'Cab',false,noop),'Take a Comet')
  if(i===2&&run.step===job.points.length-1)assert.equal(run.advance(1,{x,z},'Cab',true,noop),'Lose the police')
  result=run.advance(1,{x,z},'Comet',false,()=>alarm++)
 }
 assert.equal(result,'Paid')
 if(i===2)assert.equal(alarm,3)
 if(job.limit)assert.equal(contract(i).advance(job.limit+1,new Vector3(),'Cab',false,noop),'Time up')
}
console.log('Parked swaps, hijacking, reset, bridges, jobs and time limits passed')
