import assert from 'node:assert/strict'
import {Group,Mesh,MeshPhongMaterial,BoxGeometry,CylinderGeometry,Vector3,LineSegments} from 'three'
import {fleet,models} from './fleet.js'
import {handle} from './handling.js'
import {APEX,MAMMOTH,SPECTRE,showrooms,garage,streetRace,racingLine} from './motor.js'
import {outside} from './island.js'
import {jobs,contract} from './jobs.js'

const S=new Group()
function group(parent,x=0,y=0,z=0){
 const g=new Group()
 parent.add(g)
 g.position.set(x,y,z)
 return g
}
function add(parent,color,x,y,z,geo){
 const mesh=new Mesh(geo,color?.isMaterial?color:new MeshPhongMaterial({color}))
 mesh.position.set(x,y,z)
 parent.add(mesh)
 return mesh
}
function box(parent,c,x,y,z,w,h,d){return add(parent,c,x,y,z,new BoxGeometry(w,h,d))}
function cyl(parent,c,x,y,z,r,h,t=r,n=12){return add(parent,c,x,y,z,new CylinderGeometry(t,r,h,n))}
const dog=group(S),car=group(S)
const red=0xe51e21,white=0xfff7e6,glass=0x175470,dark=0x172233
const shell=box(car,red,0,.68,0,2,.7,4.41)
const screen=box(car,0x86bdaa,0,1.33,-.68,1.76,.7,.04)
screen.material.transparent=true
const hubs=[]
for(const i of [-1,1])for(const j of [-1,1]){
 const hub=group(car,.945*i,.408,1.405*j)
 group(hub);hubs.push(hub)
}
car.position.set(1,0,14)
const data=new Map()
globalThis.localStorage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)}
const cars=fleet({S,car,dog,box,cyl,ball:box,group,red,white,dark,glass,sign(){},blocked:outside,report(){}})
assert.equal(models.length,30)
assert.equal(shell.material.envMap.image.length,6)
const before=shell.geometry.attributes.position.array.slice()
cars.crash(28)
assert.notDeepEqual(before,shell.geometry.attributes.position.array)
cars.crash(38)
assert.equal(screen.visible,false)
cars.repair()
assert.equal(screen.visible,true)
assert.deepEqual(before,shell.geometry.attributes.position.array)
for(const [x,z,,k] of showrooms){
 assert.equal(outside(x,z,1.15),false)
 dog.position.set(x-1.54,0,z)
 const o=cars.nearest()
 assert.equal(o.k,k)
 cars.take(o)
 assert.equal(cars.model,models[k])
 assert.equal(cars.closed,true)
 assert(hubs.every(h=>h.visible&&h.position.y===(k===MAMMOTH?.53:.408)))
 const hull=car.getObjectByName('bodywork')
 assert(hull)
 const pristine=hull.geometry.attributes.position.array.slice()
 cars.crash(32)
 assert.notDeepEqual(hull.geometry.attributes.position.array,pristine)
 const fractures=[]
 car.traverse(o=>{if(o instanceof LineSegments)fractures.push(o)})
 assert.equal(fractures.filter(o=>o.visible).length,2)
 cars.repair()
 assert.deepEqual(hull.geometry.attributes.position.array,pristine)
 assert(!fractures.some(o=>o.visible))
}
cars.switchCar('Apex',models[APEX].color)
for(const key of ['rims','glow','spoiler'])assert.equal(cars.mod(key),true)
assert(hubs.every(h=>h.getObjectByName('alloy')))
assert(car.getObjectByName('underglow'))
const fitted={suspension:'Stock',rims:'Gold',spoiler:'Lip',glow:'Ice'}
assert.deepEqual(cars.mods,fitted)
assert.deepEqual(garage().labels('Apex'),fitted)
cars.switchCar('Sting')
assert.equal(cars.mod('spoiler'),false)
assert(hubs.every(h=>!h.visible&&!h.getObjectByName('alloy')))
cars.switchCar('Spectre')
assert.deepEqual(cars.mods,{suspension:'Stock',rims:'Stock',spoiler:'Stock',glow:'Off'})
cars.switchCar('Apex')
assert.deepEqual(cars.mods,fitted)
assert.equal(cars.mod('invalid'),false)
console.log('Motor Mile vehicles, structural deformation, glass repair and persistent customizations passed')

function top(model,power){
 let v=0
 for(let i=0;i<600;i++)v=handle(1/60,model,power,1,0,false,v,0,0,0).v
 return v
}
assert(top(models[SPECTRE],1)>top(models[APEX],1))
assert(top(models[MAMMOTH],1)<top(models[APEX],1))
const power=cars.nitro(.125,true)
assert(cars.boosting)
assert(top(models[APEX],power)>top(models[APEX],1)+7)
for(let i=0;i<240;i++)cars.nitro(1/60,true)
assert(!cars.boosting)
assert.equal(cars.charge,0)
for(let i=0;i<900;i++)cars.nitro(1/60,false)
assert.equal(cars.charge,100)
for(const lane of [-1.83,1.83]){
 let last=null
 for(let frame=0;frame<=2700;frame++){
  const [x,z,h]=racingLine(frame/2700,lane)
  assert(Number.isFinite(h))
  assert(!outside(x,z,1))
  const pos=new Vector3(x,0,z)
  if(last)assert(last.distanceTo(pos)<.42)
  last=pos
 }
}
const rival=contract(jobs.indexOf(streetRace))
assert.equal(rival.advance(70,car.position,'Apex',false,()=>{}),'')
assert.equal(rival.left,streetRace.limit)
rival.advance(.1,new Vector3(),'Apex',false,()=>{})
assert.equal(rival.advance(46,new Vector3(),'Apex',false,()=>{}),'Time up')
car.position.set(0,0,0)
assert.equal(cars.race(0,0),'')
assert.equal(cars.race(30,1),'3rd / 3')
assert.equal(cars.race(4,12),'1st / 3')
cars.race(null)
assert.equal(cars.rank,'')
console.log('Nitrous power, cooldown, race staging, rival trajectories, placings and deadline passed')

for(const model of models.slice(11)){
 cars.switchCar(model.name)
 assert.equal(cars.model.name,model.name)
 assert.equal(cars.closed,!cars.rider)
 cars.crash(15)
 assert(cars.damaged>0)
 cars.repair()
 if(model.name==='Ambulance'){
  assert(cars.cruiser);cars.toggleSiren();assert(cars.siren)
  cars.animate(1,.02)
 }
}
const offshore=new Vector3(-200,0,-200)
function countTraffic(night){
 for(let i=0;i<60;i++)cars.tick(1/60,offshore,true,night)
 return cars.trafficCount
}
const normal=countTraffic(0),rush=countTraffic(.43),late=countTraffic(1)
assert(late<normal&&normal<rush)
console.log('Service vehicles and traffic counts passed',{normal,rush,late})

const {lot,releases}=await import('./showroom.js')
assert.equal(new Set(models.map(m=>m.name)).size,30)
for(const [i,m] of releases.entries()){
 const start=lot(i*60000),end=lot(i*60000+59999)
 assert(start.model===m&&end.model===m)
 assert(end.price<start.price&&start.price<m.price)
 assert(cars.locate(m.name))
 cars.switchCar(m.name)
 assert.equal(cars.rider,m.base===5)
 assert.equal(cars.bike,m.base===5&&!m.quad)
 if(!cars.rider){
  assert(cars.mod('suspension'))
  assert.equal(cars.suspension,1)
  cars.animate(.2,1,.05)
  assert.equal(cars.mods.suspension,'Track')
 }
}
console.log('All 16 dealer lots, auction discounts, street locations and suspension modes passed')
