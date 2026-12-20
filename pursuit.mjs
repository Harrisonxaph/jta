import {Group,Vector3,Mesh,BoxGeometry,MeshPhongMaterial,BufferAttribute} from 'three'
import {police} from './police.js'
import assert from 'node:assert/strict'
const S=new Group(),car=new Group(),hud={}
const blocked=(x,z,r)=>Math.abs(x-10)<4+r&&Math.abs(z)<12+r
// Previously batched wheel/trim colours must survive police car assembly.
const trim=new BoxGeometry(1,1,1)
trim.setAttribute('color',new BufferAttribute(new Float32Array(trim.attributes.position.count*3).fill(.125),3))
car.add(new Mesh(trim,new MeshPhongMaterial({vertexColors:true})))
let strikes=0
const patrol=police({S,car,spike(){strikes++},box(){},sign(){},blocked,$:()=>hud})
const unit=S.children[0],player=new Vector3()
assert.equal(unit.children[0].geometry.attributes.color.getX(0),.125)
assert.equal(S.children[1].children[0].geometry,unit.children[0].geometry)
patrol.report()
patrol.update(.016,player,false,0)
assert(unit.visible&&hud.textContent.includes('★'))
patrol.report()
patrol.update(.016,player,false,0)
assert(hud.textContent.includes('★★'))
player.x=21
let busted=false
for(let i=0;i<1200&&!busted;i++){
 busted=patrol.update(1/60,player,false,0)
 assert(!blocked(unit.position.x,unit.position.z,1))
}
assert(busted)
assert.equal(hud.textContent,'BUSTED!')
patrol.report()
player.x=0
patrol.update(.016,player,true,15)
player.x=-43;player.z=100
for(let i=0;i<200;i++)patrol.update(1/60,player,true,21)
assert.equal(hud.textContent,'ESCAPED')
assert(!unit.visible)
console.log('Dispatch, escalation, navigating a block, arrest and escape passed')

// Hold a steady eastbound line so the second unit can cut ahead.
patrol.stop()
player.set(100,0,-85)
const dispatched=new Set()
const active=()=>S.children.filter(o=>o.visible)
for(let i=0;i<3;i++)patrol.report()
assert.equal(patrol.level,3)
for(let i=0;i<240;i++){
 player.x+=11/60
 assert(!patrol.update(1/60,player,true,11))
 if(i<75)assert.equal(active().length,1)
 for(const car of active()){
  if(!dispatched.has(car)){
   assert(car.position.distanceTo(player)>40)
   if(dispatched.size===1)assert(car.position.x>player.x+30)
   dispatched.add(car)
  }
  for(const other of active())if(other!==car)assert(car.position.distanceTo(other.position)>4.4)
 }
}
assert.equal(dispatched.size,3)
let dots=0
patrol.draw({beginPath(){},arc(){dots++},stroke(){},fill(){}})
assert.equal(dots,3)
player.set(275,0,60)
patrol.update(1/60,player,true,25)
assert(hud.textContent.includes('SEARCH'))
patrol.stop()
assert(!active().length&&!patrol.wanted&&!hud.textContent)

// An arrest warning clears as soon as the driver gets moving again.
patrol.report()
for(let i=0;i<480&&!hud.textContent.includes('MOVE');i++)assert(!patrol.update(1/60,player,true,0))
assert(hud.textContent.includes('MOVE'))
assert(!patrol.update(1/60,player,true,10))
assert(!hud.textContent.includes('MOVE'))
patrol.stop()
console.log('Staggered backups, cutoff, spawn clearance, radar, search and arrest warning passed')

// Crossing and dodging at low frame rates. Test the same strip after a jump
// and on foot, where the driving callback must never fire.
const strip=S.getObjectByName('spike strip')
function start(level,x=60,z=-70){
 patrol.stop();player.set(x,0,z)
 for(let i=0;i<level;i++)patrol.report()
 assert.equal(patrol.level,Math.min(level,5))
}
for(const mode of ['hit','dodge','jump','walk']){
 start(mode==='hit'?4:5)
 const before=strikes,dt=.08
 for(let i=0;i<12;i++){
  player.x+=dt*25;patrol.update(dt,player,true,25)
 }
 assert(strip.visible&&hud.textContent.includes('SPIKES'))
 assert(strip.position.x-player.x>32)
 let markings=0
 patrol.draw({beginPath(){},arc(){},stroke(){},fill(){},save(){},translate(){},rotate(){},fillRect(){markings++},restore(){}})
 assert(markings>0)
 while(player.x<strip.position.x+5){
  player.x+=dt*25
  if(mode==='dodge')player.z+=Math.min(.4,Math.max(0,-66-player.z))
  if(mode==='jump'&&player.x>strip.position.x-3)player.y=1.5
  patrol.update(dt,player,mode!=='walk',25)
 }
 assert.equal(strikes,before+(mode==='hit'?1:0),mode)
 assert(!strip.visible)
}
start(8)
for(let i=0;i<300;i++){
 player.x+=10/60
 patrol.update(1/60,player,true,10)
}
assert.equal(active().filter(o=>o.name==='cruiser').length,5)
patrol.stop()
assert(!strip.visible&&!active().length)
console.log('Five-star response, spike warnings, one-shot crossing, jumps and dodges passed')

// The spike strip is only fair when an open bypass is available.
const alleyScene=new Group()
const alley=police({S:alleyScene,car,box(){},sign(){},$:()=>hud,
 blocked:(x,z,r)=>Math.abs(x)>3-r||Math.abs(z)>98-r})
for(let i=0;i<5;i++)alley.report()
player.set(0,0,85)
for(let i=0;i<55;i++){
 player.z-=1
 alley.update(.05,player,true,20)
 assert(!alleyScene.getObjectByName('spike strip').visible)
}
alley.stop()
console.log('No deployment on a street too narrow to pass')
