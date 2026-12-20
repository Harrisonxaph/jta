import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {signal,stopAt,services} from './signals.js'
import {railway,timetable,railStops} from './railway.js'
import {pedestrians} from './people.js'
import {streetLife} from './life.js'
import {models} from './fleet.js'

for(let i=0;i<2400;i++){
 const t=i/100
 assert(signal(t,true)==='red'||signal(t,false)==='red')
}
assert.equal(signal(9,false),'amber')
assert(stopAt(0,{x:-10,z:2},-9,2))
assert(!stopAt(12,{x:-10,z:2},-9,2))
assert(!stopAt(0,{x:-10,z:2},-11,2))
assert.deepEqual(models.slice(11,14),services)
const S=new Group(),dog=new Group(),car=new Group(),C=new PerspectiveCamera()
const group=(g,x=0,y=0,z=0)=>{const a=new Group();g.add(a);a.position.set(x,y,z);return a}
const opts={S,C,dog,car,group,box:group,ball:group,cyl:group,sign(){},batch(){},P:Math.PI,colors:[1,2,3,4,5,6]}
for(const fps of [15,30,60,120]){
 const train=railway(opts)
 dog.position.set(25,0,4)
 assert.match(train.label(dog.position),/Board/)
 train.use();assert(train.active)
 for(let i=0;i<6*fps;i++)train.tick(1/fps)
 assert.match(train.label(),/Stop at/)
 train.use()
 for(let i=0;i<7*fps;i++)train.tick(1/fps)
 assert(!train.active);assert.equal(dog.position.x,225)
}
for(const [i,s] of railStops.entries())assert.equal(timetable(i*12).x,s.x)
assert.equal(timetable(96).x,25)
const people=pedestrians(opts),player=new Vector3(3,0,14)
let paid=0
const city=streetLife({...opts,people,blocked:()=>false,vehicles:{hit:()=>false},jobs:{toast(){},earn(v){paid+=v}},music:{note(){}}})
function simulate(seconds){
 for(let i=0;i<seconds*30;i++){people(1/30,player,false,0);city.tick(1/30,player,i/30,true,false)}
}
for(const kind of ['Street fight','Bag snatch','Police pursuit']){
 assert(city.start(player,kind))
 simulate(1)
 if(kind==='Bag snatch'){
  const thief=people.crowd.find(w=>w.role==='bandit'&&!w.retired)
  people.knock(thief,0,1)
  player.copy(thief.root.position)
  simulate(1)
  assert.equal(paid,180)
  player.set(3,0,14)
 }
 simulate(36);assert(!city.type)
}
assert.equal(paid,180)
console.log('Signal phases, metro boarding and exit, street incidents, cash recovery and cleanup passed')
