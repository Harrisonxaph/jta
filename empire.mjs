import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {crewBook,plans,roster} from './empire.js'
import {streets} from './streets.js'
import {pedestrians} from './people.js'

const data=new Map([['bay-turf','["Coral Kings"]']])
globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
let balance=650
const spend=n=>{
 if(n>balance)return false
 balance-=n
 return true
}
const book=crewBook(localStorage)
assert(book.hire(roster[0],spend))
assert(!book.hire(roster[2],spend))
assert(book.hire(roster[1],spend))
assert(!book.hire(roster[1],()=>assert.fail('duplicate payment')))
for(const plan of plans)book.finish(plan)
const restored=crewBook(localStorage)
assert(restored.has('pip')&&restored.has('Partners')&&!restored.has('luna'))
assert.equal(restored.ending,'Kingpin')

const jobs={toast(){},earn:n=>balance+=n}
function loadCourt(){
 const S=new Group(),empty=()=>new Group()
 const people=pedestrians({S,car:new Group(),dog:new Group(),box:empty,cyl:empty,ball:empty,P:Math.PI,colors:[1,2,3,4,5,6],
  group(parent,x=0,y=0,z=0){
   const g=new Group()
   g.position.set(x,y,z);parent.add(g);return g
  }})
 return streets({S,people,jobs,patrol:{wanted:false},vehicles:{hit:()=>false},
  blocked:()=>false,music:{note(){}},$:()=>({})})
}
let city=loadCourt()
const p=new Vector3()
const tick=t=>city.tick(t,p,true)
city.partners=true
tick(120)
assert.equal(balance,150)
city=loadCourt()
tick(121)
assert.equal(city.raid.name,'Coral Kings')
jobs.onJob=true
tick(110)
assert.equal(city.raid.left,100)
jobs.onJob=false
tick(6)
city=loadCourt()
assert.equal(city.raid.left,94)
city.dispatch()
assert(city.sent&&city.held===1&&!city.raid)
tick(121)
city=loadCourt()
assert(!city.sent)
tick(120)
assert(city.raid)
tick(101)
assert.equal(loadCourt().held,0)
function claim(){
 p.set(375,0,25)
 for(const w of city.turf[0].guards)w.down=4
 tick(2.1)
 assert.equal(city.held,1)
 assert(!city.raid)
}
claim()
p.set(0,0,0)
tick(241)
assert(city.raid)
claim()
console.log('Crew, endings, court income, raid persistence, dispatch, losses and defense passed')

import {convoyPath} from './escort.js'
const trail=convoyPath()
let behind
for(let z=20;z>=0;z--)behind=trail({x:0,z})
assert.equal(behind.z,8)
for(let x=1;x<=4;x++)behind=trail({x,z:0})
assert.deepEqual([behind.x,behind.z],[0,4])
assert.equal(trail({x:100,z:100}),undefined)
restored.toggle('watch')
assert.equal(crewBook(localStorage).has('watch'),true)
console.log('Escort bends, relocation and court watch persistence passed')

import {escort} from './escort.js'
const rival={root:new Group(),rival:true}
rival.root.position.set(0,0,10)
let hits=0,wall=true
const wing=escort({box:()=>new Group(),blocked:()=>wall,music:{note(){}},
 people:{crowd:[rival],knock(){hits++}}})
wing.guard(p)
assert.equal(hits,0)
wall=false
p.set(0,0,0)
wing.guard(p);wing.guard(p)
assert.equal(hits,1)
wing.tick(3,p,false,false)
rival.root.position.z=16;wing.guard(p)
assert.equal(hits,1)
rival.root.position.z=10;wing.guard(p)
assert.equal(hits,2)
console.log('Ivy line of sight, firing interval and range passed')
