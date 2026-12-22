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

// Continuous helicopter exposure and fresh reports cannot keep the chase alive.
for(let i=0;i<5;i++)patrol.report()
for(let i=0;i<250;i++){
 if(i===200)patrol.report()
 patrol.lit=true
 assert(!patrol.update(.1,player,true,15))
 assert.equal(patrol.wanted,i<249)
}
assert.equal(hud.textContent,'ESCAPED')
assert(!active().length&&!patrol.lit)
patrol.report()
patrol.update(.1,player,true,15)
assert(patrol.wanted)
patrol.stop()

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

// Exercise real people and squad interaction in a compact neighbourhood.
import {pedestrians} from './people.js'
import {response,stations} from './response.js'
import {wrecks} from './wrecks.js'
const scene=new Group(),ride=new Group(),hero=new Vector3(0,0,0)
ride.position.set(40,0,40)
const group=(parent,x=0,y=0,z=0)=>{
 const child=new Group()
 child.position.set(x,y,z);parent.add(child);return child
}
const opts={S:scene,car:ride,box:group,cyl:group,group,sign(){},batch(){},P:Math.PI,
 colors:[0,1,2,3,4,5],blocked:(x,z,r)=>Math.abs(x)+r>105||Math.abs(z)+r>105,$:()=>hud}
const people=pedestrians(opts)
const pd=police({...opts,people})
let rep=0,bullets=0
const rescue=response({...opts,people,vehicles:{hit:()=>false},music:{note(){}},jobs:{toast(){}},
 rep:()=>rep,arms:{refill(){bullets+=12;return 12}}})
const deployed=role=>people.crowd.filter(w=>w.role===role&&!w.retired)
function beat(){
 people(.05,hero,false,0,pd.wanted)
 rescue.tick(.05,hero,false,0,0)
 return pd.update(.05,hero,false,0)
}
pd.report()
for(let i=0;i<150&&!deployed('officer').length;i++)assert(!beat())
const [cop]=deployed('officer')
assert(cop)
const parked=scene.children.find(o=>o.name==='cruiser'&&o.visible)
const parkingSpot=parked.position.clone(),startGap=cop.root.position.distanceTo(hero)
assert(startGap>6&&startGap<13)
for(let i=0;i<20;i++)assert(!beat())
assert(cop.root.position.distanceTo(hero)<startGap-2)
assert(parked.position.equals(parkingSpot))
let arrested=false
for(let i=0;i<160&&!arrested;i++)arrested=beat()
assert(arrested&&cop.retired&&!cop.root.visible)
for(let i=0;i<3;i++)pd.report()
for(let i=0;i<120&&!deployed('tactical').length;i++)assert(!beat())
const [swat]=deployed('tactical')
assert(swat&&deployed('K9').length)
people.knock(swat,0,2)
assert(!swat.shield&&!swat.down)
people.knock(swat,0,2)
assert(swat.down)
pd.stop()
assert(!deployed('K9').length&&!deployed('tactical').length)
console.log('Cruiser exits, on-foot arrest, K9 deployment, tactical armor and stand-down passed')

for(const [name,[x,z]] of Object.entries(stations))assert(!opts.blocked(x,z,.4),name)
const collect=name=>{
 hero.copy(scene.getObjectByName(name+' pickup').position);hero.y=0;beat()
}
collect('Armor');assert.equal(rescue.armor,50)
assert(rescue.hurt(75));assert.equal(rescue.health,75);assert.equal(rescue.armor,0)
assert(!rescue.hurt(75))
collect('Health');assert.equal(rescue.health,100)
collect('Ammo');beat();assert.equal(bullets,12)
hero.set(0,0,0)
for(let i=0;i<460;i++)beat()
assert(!deployed('hunter').length)
rep=4
for(let i=0;i<550;i++)beat()
assert.equal(deployed('hunter').length,2)
assert(rescue.health<100)
for(let i=0;i<120;i++)beat()
assert(rescue.dead)
rescue.reset()
assert.equal(rescue.health,100);assert(!rescue.dead&&!deployed('hunter').length)
console.log('Pickups, hit cooldown, armor absorption, reputation threshold, hunters and recovery passed')

const prop=scene.getObjectByName('hydrant'),home=prop.position.clone()
hero.copy(home)
rescue.tick(.05,hero,true,16,0);rescue.tick(.2,hero,true,16,.2)
assert(prop.position.y>home.y)
rescue.tick(4,hero,true,16,4)
assert(!prop.visible)
hero.set(0,0,0);rescue.tick(32,hero,false,0,36)
assert(prop.position.equals(home))
const fxScene=new Group(),fx=wrecks({...opts,S:fxScene,note(){}})
let blasts=0
fx.onBlast=()=>blasts++
for(let i=0;i<5;i++)fx.explode(hero,0,i%2===0)
assert.equal(blasts,5)
fx.tick(.2)
assert.equal(fxScene.children.length,3)
assert(fxScene.children.every(o=>o.visible&&o.children.filter(c=>c.isInstancedMesh).length===3))
fx.tick(7)
assert(fxScene.children.every(o=>!o.visible))
console.log('Street furniture impacts, recovery, pooled explosion debris and cleanup passed')
