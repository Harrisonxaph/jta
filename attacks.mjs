import {Group,PerspectiveCamera} from 'three'
import {combat} from './combat.js'
import assert from 'node:assert/strict'
const S=new Group(),dog=new Group(),car=new Group(),body=new Group()
const C=new PerspectiveCamera(60,1,.1,100)
C.position.set(0,1,4)
C.updateMatrixWorld()
const group=parent=>{const obj=new Group();parent.add(obj);return obj}
const legs=[group(body),group(body),group(body)]
const root=group(S)
const hits=[]
const people={crowd:[{root}],knock:(w,angle,force)=>hits.push(force)}
const $=()=>({classList:{toggle(){}},style:{}})
let wall=false
const controls=combat({S,C,dog,car,body,people,legs,group,box:group,ball:group,$,blocked:(x,z)=>wall&&z<-2})
function attack(code,drive=false){
 controls.clear()
 controls.press(code)
 controls.update(.016,drive,{})
}
car.position.x=5
root.position.z=-1.4
attack('KeyF')
assert.deepEqual(hits,[1.55])
root.position.z=-8
attack('KeyF')
wall=true
attack('KeyG')
wall=false
car.position.set(0,0,-4)
attack('KeyG')
car.position.x=5
attack('KeyG',true)
assert.equal(hits.length,1)
attack('KeyG')
assert.deepEqual(hits,[1.55,2.1])
console.log('Punch range, blocked shots, car mode and ranged hit passed')
