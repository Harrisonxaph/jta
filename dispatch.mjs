import assert from 'node:assert/strict'
import {shifts,shift,pursuitPoint} from './dispatch.js'
import {yard} from './custody.js'
import {Group} from 'three'
import {barriers} from './barriers.js'
import {outside} from './island.js'

for(const job of shifts){
 const point=([x,z])=>({x,z})
 const base=point(job.points[0])
 const start=()=>{
  const run=shift(job)
  run.advance(500,base,null,false)
  assert.equal(run.left,job.limit)
  assert.equal(run.advance(.1,base,'Comet',false,null,0,0,()=>false),'Repair your vehicle')
  run.advance(.1,base,'Comet',false,null,0,0,name=>name===job.modelName)
  assert.equal(run.step,1)
  return run
 }
 assert.equal(start().advance(.1,base,'Comet',false),'Shift revoked')
 assert.equal(start().advance(.1,base,job.modelName,true),'Shift revoked')
 assert.equal(start().advance(job.limit+1,base,job.modelName,false),'Time up')
 for(const fps of [15,30,60,120]){
  const run=start()
  run.advance(.25,point(run.point),job.modelName,false)
  assert(run.hold>0)
  run.advance(.1,base,null,false)
  assert.equal(run.hold,0)
  for(let i=0;i<fps*10&&run.step<job.points.length-1;i++){
   const pos=job.duty==='police'?pursuitPoint(job.limit-run.left):run.point
   run.advance(1/fps,point(pos),job.modelName,false)
  }
  assert.equal(run.step,job.points.length-1)
  assert.equal(run.advance(.1,base,job.modelName,false,null,9),'Stop · Return to base')
  assert.equal(run.advance(.1,base,job.modelName,false),'Paid')
 }
}
for(let t=0;t<40;t+=.1)assert(!outside(...pursuitPoint(t),1))
const run=yard()
run.move(-1,0);assert.equal(run.turn,0)
for(const [x,z] of [[0,-1],[0,-1],[1,0],[1,0],[0,-1],[0,-1],[1,0],[1,0],[1,0]])assert.equal(run.move(x,z),undefined)
assert(run.held)
assert.equal(run.move(1,0),'escaped')
const caught=yard()
caught.move(0,-1);caught.move(0,-1);caught.move(1,0)
assert.equal(caught.move(0,0),'caught')
const group=(g,x,y,z)=>{const a=new Group();g.add(a);a.position.set(x,y,z);return a}
const panels=barriers({S:new Group(),group,box:group,blocked:outside,note(){}})
const p={x:-4.8,z:19,y:0}
panels.tick(.1,p,false,0)
assert(panels.blocks(p.x,p.z,.35))
assert(panels.shoot(p.x,p.z))
assert(!panels.blocks(p.x,p.z,.35))
panels.tick(31,{x:10,z:30},false,0)
panels.tick(.1,p,true,10)
assert(!panels.blocks(p.x,p.z,.35))
console.log('Three shift payouts, vehicle checks, timeouts, retries, lockup and breakable panels passed')
