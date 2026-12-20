import {pedestrians} from './people.js'
import {Group} from 'three'
import assert from 'node:assert/strict'
const S=new Group(),car=new Group()
function group(parent,x=0,y=0,z=0){
 const obj=new Group()
 parent.add(obj)
 obj.position.set(x,y,z)
 return obj
}
const tick=pedestrians({S,group,box(){},cyl(){},colors:[1,2,3,4,5,6],P:Math.PI,car})
car.position.set(1,0,14)
for(let i=0;i<165;i++)tick(1/60,car.position,false,0)
const walker=S.children.find(o=>o.position.z===7&&Math.abs(o.position.x-1)<1.29)
assert(walker)
const body=walker.children[0]
car.position.z=9
for(let i=0;i<60;i++){
 tick(1/60,car.position,true,12)
 car.position.z-=.2
}
assert(body.rotation.x>1.5)
for(let i=0;i<150;i++)tick(1/60,car.position,true,12)
assert.equal(body.rotation.x,0)
console.log('Pedestrian knockdown and recovery passed')

const officer=tick.crowd.find(w=>w.weapon===3)
const player=officer.root.position.clone()
player.z=officer.z-4
for(let i=0;i<180;i++)tick(1/60,player,false,0,true)
assert(tick.officerDistance<1.5)
const drops=[]
tick.onDrop=w=>drops.push(w.weapon)
tick.knock(officer,0,1)
tick.knock(officer,0,1)
tick(1/60,player,false,0,true)
assert.equal(tick.officerDistance,Infinity)
assert.deepEqual(drops,[3])
console.log('Patrol pursuit and single carbine drop passed')
