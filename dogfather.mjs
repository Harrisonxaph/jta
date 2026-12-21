import assert from 'node:assert/strict'
import {chronicle,family} from './dogfather.js'
import {cityDamage} from './destruction.js'
import {jobs,contract} from './jobs.js'
const store={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
let count=0
let city=cityDamage(store,()=>count++)
const shop=city.rows[0][1]
city.hit(shop,false);assert.equal(shop.state,1)
city.hit(shop,false);assert.equal(shop.state,2)
for(let i=0;i<60;i++)city.tick(.1)
assert(city.rows[0].every(b=>b.state===2))
city=cityDamage(store,()=>count++)
for(let i=0;i<150;i++)city.tick(.1)
assert.equal(count,3)
city.restore(0)
const centre=city.rows[0][1]
city.hit(centre,true)
for(let i=0;i<30;i++)city.tick(.1,centre)
assert.equal(cityDamage(store).rows[0][1].state,4)
const api={}
family({jobs:api,city,store,$:()=>({})})
for(const ending of [1,0,2]){
 let book=chronicle(store)
 book.restart()
 for(let n=0;n<8;n++){
  if(n===7)assert.equal(book.options().length,ending===1?2:3)
  const job=book.select(n===7?ending:n===5||n===2?ending%2:0)
  const run=contract(jobs.indexOf(job))
  let result
  for(const stage of job.stages){
   const [x,z,type,,,i]=stage
   const model=['walkout','foot'].includes(type)?null:'Comet'
   if(['rescue','burn'].includes(type)){
    city.restore(i)
    assert(api.siteObjective(stage,{x,z},model,0))
    const b=city.rows[i][1]
    city.ignite(b)
    for(let k=0;k<190;k++)city.tick(.1,type==='rescue'?b:null)
   }
   result=run.advance(.1,{x,z},model,false,()=>{},0,480,null,api.siteObjective)
  }
  assert.equal(result,'Paid',job.name)
  assert(book.finish(job));assert(!book.finish(job))
  book=chronicle(store)
  assert.equal(book.data.path.length,n+1)
 }
}
assert.deepEqual(chronicle(store).data.endings,[1,0,2])
assert.equal(chronicle(store).data.repairs,5)
console.log('Dogfather campaign branches, rewards and destruction passed')

import {approach} from './emergency.js'
for(const row of city.rows){
 const lane=approach(row[1],()=>false)
 assert(lane&&lane.length>=16)
 assert(Math.hypot(lane.x-row[1].x,lane.z-row[1].z)<10)
}
assert.equal(approach(centre,()=>true),undefined)
assert.equal(approach(centre,()=>false,()=>true),undefined)
city.restore(0)
city.hit(centre,true)
for(let i=0;i<140;i++){
 city.tick(.1)
 for(const shop of city.rows[0])if(shop!==centre)city.suppress(shop,.1)
}
assert.deepEqual(cityDamage(store).rows[0].map(b=>b.state),[4,3,4])
console.log('Responder approach, blocked streets and persistent fire containment passed')
