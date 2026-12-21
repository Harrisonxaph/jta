import {handle} from './handling.js'
import {models} from './fleet.js'
import assert from 'node:assert/strict'
function course(fps,model){
 let state={v:0,turn:0,slide:0,heading:0},x=0,z=0
 for(const [seconds,throttle,steer,drift] of [[2,1,0],[1,1,.54],[1,1,-1,true],[1,1,0],[2,-1,0]]){
  for(let n=0;n<fps*seconds;n++){
   const {v,turn,slide,heading}=state
   state=handle(1/fps,model,1,throttle,steer,drift,v,turn,slide,heading)
   x+=state.dx/fps;z+=state.dz/fps
  }
  if(drift)assert(state.slide < -2)
 }
 assert(state.v<0&&Math.abs(state.turn)<.001)
 return [x,z,state.heading,state.v]
}
for(const model of models){
 const expected=course(120,model)
 for(const fps of [15,30,60]){
  const actual=course(fps,model)
  actual.forEach((value,i)=>assert(Math.abs(value-expected[i])<.001))
 }
}
console.log('All vehicle models passed acceleration, slalom, drift and reverse at 15–120 fps')

import {axes} from './controls.js'
for(const feel of ['Fine','Normal','Quick']){
 assert.deepEqual(axes(3,2,false,feel),[0,0])
 assert.deepEqual(axes(5,95,true,feel),[0,0])
 const [x,y]=axes(60,80,false,feel)
 assert(Math.abs(x-.6)<1e-8&&Math.abs(y-.8)<1e-8)
 let last=0
 for(let d=0;d<=100;d++){
  const [a,b]=axes(d,60,true,feel)
  assert(a>=last-1e-10&&a<=1.00001&&b===0)
  assert.equal(axes(-d,0,true,feel)[0],a===0?0:-a)
  last=a
 }
}
assert(axes(21,0,true,'Fine')[0]<axes(21,0,true,'Normal')[0])
assert(axes(21,0,true,'Normal')[0]<axes(21,0,true,'Quick')[0])
console.log('Touch dead zones, full travel, monotonic and symmetric steering passed')
