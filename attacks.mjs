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

const arms={slot:2,fire(){return this.slot}}
const rivals=[-1,0,1,2].map(x=>{
 const root=group(S)
 root.position.set(x,0,-10)
 return {root,down:false}
})
const arsenalControls=combat({S,C,dog,car,body,people:{crowd:rivals,knock:w=>w.down=true},legs,group,box:group,ball:group,$,blocked:()=>false,arms})
function fire(slot){
 arms.slot=slot
 arsenalControls.clear()
 arsenalControls.press('KeyG')
 arsenalControls.update(.016,false,{})
}
fire(2)
assert.equal(rivals.filter(w=>w.down).length,3)
const last=rivals.find(w=>!w.down)
last.root.position.z=-35
fire(1)
assert(!last.down)
fire(3)
assert(last.down)
console.log('Scattergun spread and carbine reach passed')

const pair=rivals.slice(0,2)
for(const [i,w] of rivals.entries()){
 w.down=i>1
 w.root.position.set(i*2,0,-6)
}
arsenalControls.clear()
arsenalControls.update(.02,false,{})
arsenalControls.lock()
pair[0].root.position.x=3
pair[1].root.position.x=0
fire(3)
assert(pair[0].down&&!pair[1].down)
fire(3)
assert(pair[1].down)
console.log('Target lock holds through reticle changes and releases after knockdown')
