import assert from 'node:assert/strict'
import {Group,Scene,MeshPhongMaterial} from 'three'
import {governor,details,corners,stride} from './visuals.js'

const tune=governor()
let density=1.6
function simulate(fps,seconds){
 for(let i=0;i<fps*seconds;i++)density=tune(1/fps,density,1.6)
}
simulate(20,2)
assert.equal(density,1.6)
simulate(20,20)
assert.equal(density,.8)
simulate(60,4)
assert.equal(density,.8)
simulate(60,70)
assert.equal(density,1.6)
assert.equal(tune(18,1.15,1.15),1.15)

const S=new Scene(),car=new Group(),dog=new Group(),body=new Group(),head=new Group()
S.add(car,dog);dog.add(body);body.add(head)
const legs=Array.from({length:4},()=>new Group())
stride(legs,Math.PI/2,true)
assert(legs[0].rotation.x*legs[2].rotation.x<0)
stride(legs,Math.PI/2,true,true)
assert(legs[0].rotation.x*legs[2].rotation.x>0)
stride(legs,10,false)
assert(legs.every(l=>l.position.y===.48&&l.rotation.x===0))
const style={outfit:'Classic'},vehicles={paintMaterial:new MeshPhongMaterial()}
const art=details({S,car,dog,head,body,style,vehicles,white:0xffffff,tan:0x9a4222})
art.update(false,0)
const coat=body.children.find(m=>m.name==='Short coat')
assert(coat.visible&&coat.geometry.attributes.position.count>10000)
assert(coat.geometry.attributes.position.array.every(Number.isFinite))
style.outfit='Tuxedo'
art.update(false,1)
assert(!coat.visible&&head.getObjectByName('Short coat').visible)
art.update(true,0)
assert(!head.getObjectByName('Short coat').visible)
const shade=corners(S,[[1,2,3,4]])
assert.equal(shade.geometry.attributes.position.count,24)
console.log('Adaptive resolution limits and recovery, gait, fur, outfits and occlusion passed')

import {spring,roadMist,stuntShot} from './cinema.js'
for(const rate of [15,30,60,120]){
 const damp=spring(),shot=stuntShot()
 let angle,mix
 for(let i=0;i<rate;i++){
  angle=damp(.05,1/rate)
  mix=shot(1/rate,true,true)
 }
 assert(Math.abs(angle-.05)<.00001)
 assert(mix.scale>.45&&mix.scale<.46)
 assert.equal(shot(1/rate,false,true).scale,1)
 assert(damp(0,1/rate,14,-2)<.05)
}
const mist=roadMist(S)
const spray=S.getObjectByName('Tyre spray')
mist(.05,car.position,0,20,0,0,0,500,false)
assert(!spray.visible)
mist(.05,car.position,0,20,0,1,0,500,false)
assert(spray.visible)
for(let i=0;i<15;i++)mist(.05,car.position,0,0,0,0,0,500,false)
assert(!spray.visible)
console.log('Suspension damping, cinematic time scale and tyre spray passed')
