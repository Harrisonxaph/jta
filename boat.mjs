import {helm,circuit,docks,openWater} from './boat.js'
import {jobs,contract} from './jobs.js'
import {outside} from './island.js'
import {Group} from 'three'
import assert from 'node:assert/strict'
const index=jobs.findIndex(j=>j.boat)
const sails=[[-47.31,-96],[-37.82,-64],[-44.10,-32],[-76,0],[-46.67,32],[-37.19,64],[-47.08,96]]
const craft=new Group(),motor=helm(craft,sails),p=craft.position
for(const {walk,berth} of docks){
 assert(!outside(...walk,.4))
 assert(openWater(...berth,sails))
}
for(const [x,z] of [[0,0],[150,-200-40],[125,-100],[125,0],[125,100],[230,150],[0,-206],[-39,0],[-33,78],...sails]){
 assert(!openWater(x,z,sails))
}
const first=contract(index)
for(const model of [null,'Helicopter','Roadster']){
 assert.equal(first.advance(180,{x:-30,z:28},model),'Board speedboat')
}
assert.equal(first.advance(180,{x:0,z:0},'Speedboat'),'')
assert.equal(first.left,first.job.limit)
assert.equal(first.advance(.1,{x:-30,z:28},'Speedboat'),'')
assert.equal(first.advance(first.job.limit+1,{x:-51,z:70},'Speedboat'),'Time up')
assert.equal(contract(0).advance(.1,{x:0,z:0},'Speedboat'),'Get in a car')
assert.equal(contract(8).advance(.1,{x:200,z:124},'Speedboat',false,null,0,500),'Hijack a car')
for(const fps of [15,30,60,120]){
 const run=contract(index),dt=1/fps
 p.set(-29,-.42,8);craft.rotation.y=Math.PI
 motor.stop()
 let result=''
 for(let i=0;i<fps*(run.job.limit+10);i++){
  const [x,z]=run.point
  const diff=Math.atan2(p.x-x,p.z-z)-craft.rotation.y
  const error=Math.atan2(Math.sin(diff),Math.cos(diff))
  const steer=Math.min(1,Math.max(-1,error*2.7))
  const off=Math.abs(error)
  motor.update(dt,off<.6?1:0,steer,off>.9)
  assert(openWater(p.x,p.z,sails))
  result=run.advance(dt,p,'Speedboat')
  if(result)break
 }
 assert.equal(result,'Paid','Checkpoint '+run.step+' at '+fps+' fps, '+p.toArray())
 assert(run.step===circuit.length&&run.left>5)
 console.log(fps+' fps, '+run.step+' arches in '+(run.job.limit-run.left).toFixed(1)+'s')
}
motor.stop();p.set(-31,0,12);craft.rotation.y=-Math.PI/2
for(let i=0;i<180;i++)motor.update(1/60,1,0,false)
assert(p.x<-27&&openWater(p.x,p.z,sails))
for(let i=0;i<60;i++)motor.update(1/60,-1,0,false)
assert(motor.speed<0&&p.x<-30)
for(let i=0;i<90;i++)motor.update(1/60,0,0,true)
assert.equal(motor.speed,0)
console.log('Marine boundaries, modes, race timer, reversing and brakes passed')

const jet=new Group(),jetMotor=helm(jet,sails,true)
jet.position.set(-72,0,10)
jet.rotation.y=Math.PI
for(let i=0;i<180;i++)jetMotor.update(1/60,1,0,false)
assert(jetMotor.speed>34)
const {airfield}=await import('./runway.js')
const S=new Group(),dog=new Group(),car=new Group()
function group(parent,x=0,y=0,z=0){
 const o=new Group();o.position.set(x,y,z);parent.add(o);return o
}
const air=airfield({S,dog,car,vehicles:{hit:()=>false},group,box:group,cyl:group,ball:group,rod:group,sign(){},jobs:{toast(){}},blocked:outside})
for(const fps of [15,30,60,120]){
 dog.position.set(32,0,-286)
 assert(air.ready()&&air.plane)
 air.board()
 for(let i=0;i<fps*10;i++)air.update(1/fps,0,i>fps*8?-.4:0,0,i/fps)
 assert(air.active&&air.craft.position.y===76&&air.craft.rotation.z<0)
 air.land()
 for(let i=0;i<fps*32&&air.active;i++)air.update(1/fps,0,0,0,i/fps)
 assert(!air.active&&dog.parent===S&&!outside(dog.position.x,dog.position.z,.4))
}
console.log('Jet ski acceleration, runway launch, banking, descent and disembarkation passed')

import {afloat,freeTravel} from './roam.js'
import {footprint} from './bumpers.js'
const lawn=[25,-25,17,17]
lawn.walkable=true
const hit=freeTravel([lawn,[25,-25,2.8,2.8]],[[13,-15]],[[13,-8,2,.45],[25,61,2.52,2.52]],sails)
for(let x=0;x>=-180;x--)assert(!footprint(x,16,Math.PI/2,false,hit))
assert(!hit(13,-8,1))
assert(hit(25,61,1)&&hit(25,-25,1)&&hit(13,-15,1))
assert(hit(-24,79,1)&&hit(-206,0,1))
assert(afloat(-28,16)&&!afloat(-18,16)&&!afloat(-28,0))
for(const point of [[-170,30],[350,275],[120,-400],[1460,61]]){
 assert(openWater(...point)&&afloat(...point))
}
console.log('Open park terrain, shore transitions, expanded sea and solid obstacles passed')
