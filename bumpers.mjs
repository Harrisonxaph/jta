import {Group,Vector3} from 'three'
import assert from 'node:assert/strict'
import {fleet} from './fleet.js'
import {nearestLane} from './bumpers.js'

function setup(wall=-Infinity){
 const S=new Group(),car=new Group(),dog=new Group()
 const group=(parent,x=0,y=0,z=0)=>{
  const g=new Group();g.position.set(x,y,z);parent.add(g);return g
 }
 const noop=()=>new Group()
 const cars=fleet({S,car,dog,red:0xff0000,box:noop,ball:noop,cyl:noop,sign:noop,group,blocked:(x,z,r)=>z-r<wall,report(){}})
 const parked=S.children.filter(o=>o.name==='parked'),traffic=S.children.filter(o=>o.name==='traffic')
 for(const g of [...parked,...traffic])g.position.set(1000,0,1000)
 car.position.set(0,0,4.25)
 const lead=parked[0]
 lead.position.set(0,0,0);lead.rotation.y=0
 const push=(speed,dt)=>cars.push(car.position,0,false,0,-speed,dt)
 return {cars,car,lead,parked,traffic,push}
}
for(const fps of [15,30,60,120]){
 const {cars,car,lead,push}=setup()
 for(let i=0;i<fps*4;i++)assert.equal(push(20,1/(fps*4)),3.2)
 assert(Math.abs(lead.position.z+3.2)<1e-8)
 assert(Math.abs(car.position.z-lead.position.z-4.25)<1e-8)
 assert.equal(push(-2,.02),0)
 assert(!cars.contact(0,car.position.z+.1,0,false))
}
{
 const {parked,lead,push}=setup(-8)
 const front=parked[1]
 front.position.set(0,0,-4.25);front.rotation.y=0
 const pace=push(15,.02)
 assert(pace>0&&pace<3.2)
 for(let i=0;i<150;i++)push(15,.02)
 assert(front.position.z>=-5.88&&front.position.z< -5.8)
 assert(Math.abs(lead.position.z-front.position.z-4.25)<1e-8)
 assert.equal(push(4,.02),0)
}
{
 const {cars,car,lead}=setup()
 lead.rotation.y=Math.PI/2
 car.position.z=3.09
 assert.equal(cars.push(car.position,0,false,0,-1,.02),1)
 assert.equal(lead.position.z,-.02)
}
{
 const {cars,car,lead,traffic,push}=setup()
 lead.position.z=-100
 const driver=traffic[0]
 driver.position.set(34,0,-52);driver.rotation.y=-Math.PI/2
 car.position.set(34,0,-48.91)
 for(let i=0;i<40;i++)push(8,.02)
 const displaced=driver.position.z
 assert(displaced< -54)
 car.position.set(180,0,55)
 cars.tick(.1,car.position,true)
 assert.equal(driver.position.z,displaced)
 for(let i=0;i<110;i++){
  const before=driver.position.clone()
  cars.tick(.02,car.position,true)
  assert(driver.position.distanceTo(before)<.2)
 }
 assert.equal(driver.position.z,-52)
 assert(driver.position.x>34)
}
assert.deepEqual(nearestLane([0,0,100,50],new Vector3(30,0,51)),[30,50,220])
console.log('Slow push, reversal, queues, hard stops, side contact and traffic recovery passed')
{
 const {cars,car}=setup()
 car.position.z=4
 assert(cars.contact(0,3.98,0,false,car.position))
 assert(!cars.contact(0,4.02,0,false,car.position))
}
