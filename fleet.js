import {releases,trail,trimKit} from './showroom.js'
import {bumpers,footprint,nearestLane} from './bumpers.js'
import {services,service,stopAt} from './signals.js'
import {BIKE,CRUISER,stands,motorcycle,interceptor} from './specials.js'
import {Vector3} from 'three'
import {additions,showrooms,buildMotor,finish,dent,fracture,garage,accessories,jets,rivals,APEX,MAMMOTH,SPECTRE} from './motor.js'
export const models=[
 {name:'Roadster',color:0xe51e21,power:12,steer:1,grip:11},
 {name:'Cab',color:0xffae09,power:13,steer:.91,grip:13},
 {name:'Comet',color:0x00b8a0,power:18,steer:1.12,grip:9},
 {name:'Ranger',color:0x3852a3,power:10,steer:.83,grip:15},
 {name:'Viper',color:0xc836a6,power:20,steer:.95,grip:8},
 {name:'Sting',color:0xff580e,power:22,steer:1.26,grip:13},
 {name:'Interceptor',color:0x182b44,power:17,steer:1,grip:12},
 ...additions,...services,...releases
]
const platform=k=>models[k].base??k
const rider=k=>platform(k)===BIKE
const bike=k=>rider(k)&&!models[k].quad
const {sin,cos,abs,hypot,atan2,PI,min,max}=Math
function along(route,d){
 const [x,z,w,h]=route
 d=((d%(2*w+2*h))+2*w+2*h)%(2*w+2*h)
 if(d<w)return [x+d,z]
 d-=w
 if(d<h)return [x+w,z+d]
 d-=h
 return d<w?[x+w-d,z+h]:[x,z+h-(d-w)]
}
export function fleet({batch,S,car,dog,box,ball,cyl,group,white,glass,dark,red,sign,blocked,pushBlocked=blocked,report,explode}){
 const others=[],body=finish(red),tint=finish(0x103248,true)
 car.traverse(o=>{if(o.material?.color.getHex()===red)o.material=body})
 const parts={group,box,cyl,white,dark,glass,sign,batch}
 const base=[...car.children]
 const hubs=base.filter(o=>o.isGroup&&Math.abs(o.position.z)>1.3)
 const tailLights=base.filter(o=>o.material?.isMeshBasicMaterial&&!o.material.map)
 const windscreen=base.find(o=>o.material?.transparent)
 if(windscreen){
  const screen=finish(0x5ebbda,true)
  screen.transparent=true;screen.opacity=.44
  windscreen.material=screen
 }
 const custom=group(car),kit=garage(),boost=jets(car)
 const race=rivals({...parts,S,car,hit,blocked})
 let charge=100,cooldown=0,panes=[],empty=false,pool=null
 function nitro(dt,pressed){
  cooldown=max(0,cooldown-dt)
  if(charge>=24)empty=false
  boost.visible=!!pressed&&!empty&&charge>0&&cooldown===0
  if(boost.visible){
   charge=max(0,charge-27*dt)
   if(charge===0){cooldown=1.65;empty=true}
  }else if(!cooldown)charge=min(100,charge+9*dt)
  return boost.visible?2.42:1
 }
 function closed(){return current===CRUISER||current===1||current===3||platform(current)>=APEX}
 function updateDamage(){
  for(const p of base)if(!hubs.includes(p))dent(p,damage)
  if(!rider(current))dent(custom,damage)
  for(const [i,pane] of panes.entries())pane.visible=damage>=(i?35:19)
  if(windscreen)windscreen.visible=current<APEX&&!rider(current)&&damage<75
 }
 let rims=[],lamps=[],siren=false
 function seat(){
  if(dog.parent!==car)return
  if(rider(current))dog.position.set(0,.99,.21)
  else{
   const roof=closed()
   dog.position.set(roof?-.65:-.45,platform(current)===MAMMOTH?.79:platform(current)===SPECTRE?.31:roof?.54:.875,.264)
   dog.position.y+=custom.position.y
  }
 }
 let suspension=0,mode=0
 function animate(t,travel,dt=0){
  const target=mode===1?-.06:mode===2?.12:0
  suspension+=(target-suspension)*(1-Math.exp(-dt*9))
  if(!rider(current)){
   const lift=models[current].name==='Bigfoot'?.26:0
   custom.position.y=lift+suspension
   if(dog.parent===car&&mode)dog.position.y=(platform(current)===MAMMOTH?.79:platform(current)===SPECTRE?.31:.54)+lift+suspension
   for(const lamp of tailLights)lamp.position.y=lamp.userData.rest+suspension
   for(const hub of hubs){
    const roll=car.rotation.z*hub.position.x-car.rotation.x*hub.position.z
    hub.position.y=.408*hub.scale.y-Math.max(-.14,Math.min(.14,roll))
   }
  }
  if(boost.visible)boost.scale.z=.73+.26*sin(53*t)+.09*sin(133*t)
  if(pool){
   pool.visible=car.position.y<.3
   pool.rotation.set(-car.rotation.x-PI/2,-car.rotation.z,0)
  }
  for(const wheel of rims)wheel.rotation.x-=travel/.36
  for(const [i,lamp] of lamps.entries()){
   lamp.color.set(i?0x259aff:0xff143e).multiplyScalar(siren?(Math.floor(t*7)%2===i?3:.08):.42)
  }
 }
 let current=0,damage=0,stolen=null
 function crash(speed){
  if(abs(speed)<8)return 0
  const cost=min(100-damage,Math.round(abs(speed)*1.24))
  damage+=cost
  if(cost)updateDamage()
  return cost
 }
 function value(){return Math.round((models[current].price??[0,480,920,650,1150,900,1400,1250,1180,1000,1400,780,1100,680][current])*(1-damage*.006))}
 function restoreTraffic(){
  if(!stolen)return
  const route=stolen
  const replacement=addCar(0,0,0,current,route,0,body.color.getHex())
  for(let offset=0;offset<800;offset+=12){
   replacement.d=offset;move(replacement)
   const q=replacement.g.position
   if(q.distanceTo(car.position)>65&&!others.some(o=>o!==replacement&&inside(o,q.x,q.z,2)))break
  }
  stolen=null
 }
 function switchCar(name,color){
  const k=models.findIndex(model=>model.name===name)
  if(k===-1)return
  restoreTraffic()
  style(k,color)
 }
 function sell(){
  if(!stolen)return 0
  const paid=value()
  damage=0
  switchCar('Roadster',models[0].color)
  return paid
 }
 function trim(g,k,paint){
  if(k===1||k===3){
   box(g,glass,0,1.31,.23,1.76,.66,1.75)
   box(g,paint,0,1.69,.2,1.86,.13,1.89)
   for(let i of [-1,1])box(g,paint,i*.88,1.35,.2,.08,.72,.13)
   if(k===1){
    box(g,white,0,1.84,.2,.84,.23,.33)
    sign(g,'TAXI',0,1.85,.374,.78,.2,'black','#ffcf33')
    for(let i of [-1,1])box(g,dark,i*1.03,.72,0,.03,.19,1.76)
   }else{
    box(g,paint,0,1.31,1.41,1.88,.84,1.51)
    box(g,glass,0,1.39,2.18,1.68,.48,.06)
    for(let i of [-1,1])box(g,dark,i*.68,1.8,.89,.11,.14,2.43)
   }
  }else if(k){
   if(!kit.get(models[k].name).spoiler){
    for(let i of [-1,1])box(g,dark,i*.62,1.24,1.87,.08,.4,.19)
    box(g,dark,0,1.46,1.87,2.08,.12,.43)
   }
   if(k===4)box(g,dark,0,1.1,-1.47,.65,.15,.65)
  }
 }
 function paint(color){body.color.set(color)}
 function style(k,color){
  current=k
  suspension=0;mode=k>=APEX?kit.get(models[k].name).suspension:0
  const baseId=platform(k),monster=models[k].name==='Bigfoot'
  custom.position.y=monster?.26:0
  paint(color??models[k].color)
  for(const lamp of lamps)lamp.dispose?.()
  custom.traverse(part=>{
   part.geometry?.dispose()
   if(part.userData.disposable)part.material.dispose()
  })
  custom.clear()
  for(const part of base)part.visible=!rider(k)&&k<APEX
  const truck=baseId===MAMMOTH
  for(const hub of hubs){
   hub.visible=!rider(k)
   hub.position.y=monster?.74:truck?.53:.408
   const size=hub.position.y/.408
   hub.scale.set(monster?1.55:1,size,size)
  }
  rims=[];lamps=[];panes=[];siren=k===CRUISER
  let rear=1.09
  if(models[k].base===BIKE)rims=trail(custom,body,parts,models[k])
  else if(k===BIKE)rims=motorcycle(custom,body,parts)
  else if(k>=11&&k<14){lamps=service(custom,k,body,parts,true);rear=1.02}
  else if(k>=APEX){
   const shape=buildMotor(custom,baseId,body,parts,true,tint)
   if(models[k].base)trimKit(custom,models[k],parts)
   rear=shape.rear
   panes=[fracture(custom,shape.front),fracture(custom,shape.back,-.29)]
  }else{
   if(k===CRUISER)lamps=interceptor(custom,parts,true)
   else trim(custom,k,body)
   panes=[fracture(custom,[-.859,1.015,-.51,1.647])]
   if(closed()){
    const back=k===3?2.21:k===1?1.113:1.145
    panes.push(fracture(custom,[back,1.15,back,1.62],-.41))
   }
  }
  for(const light of tailLights){
   light.visible=!rider(k)
   light.position.y=k>=APEX?rear-.21+custom.position.y:.783
   light.userData.rest=light.position.y
   light.position.z=k>=APEX?2.251:2.239
   light.scale.y=baseId===SPECTRE?.45:k>=APEX?.68:1
  }
  accessories(custom,rider(k)?{}:kit.get(models[k].name),baseId,parts,hubs,rear)
  pool=custom.getObjectByName('underglow')
  boost.position.set(0,truck?.52:rider(k)?.46:.292,rider(k)?1:2.26)
  boost.scale.x=rider(k)?.37:1
  seat()
  updateDamage()
 }
 function mod(key){
  if(rider(current)||!kit.change(models[current].name,key))return false
  style(current,body.color.getHex())
  return true
 }
 style(0,models[0].color)
 function addCar(x,z,h,k,route,d=0,color=models[k].color,display=false){
  const g=group(S,x,0,z)
  g.rotation.y=h
  if(models[k].base===BIKE)trail(g,color,parts,models[k])
  else if(k===BIKE)motorcycle(g,color,parts)
  else if(k>=11&&k<14)service(g,k,color,parts,false)
  else if(k>=APEX){
   const shell=group(g)
   buildMotor(shell,platform(k),color,parts,false,null,models[k].name==='Bigfoot')
   if(models[k].base)trimKit(shell,models[k],parts)
  }
  else{
  box(g,color,0,.71,0,2,.75,4.35,.13)
  box(g,dark,0,.99,.14,1.71,.26,1.92)
  box(g,glass,0,1.35,-.61,1.78,.65,.12).rotation.x=.36
  for(let i of [-1,1]){
   for(let j of [-1,1]){
    cyl(g,0x151925,i*.96,.39,j*1.39,.394,.3,.394,14).rotation.z=PI/2
    cyl(g,0xb7c7cf,i*1.12,.39,j*1.39,.246,.035,.246,10).rotation.z=PI/2
    cyl(g,dark,i*1.14,.39,j*1.39,.12,.02,.12,8).rotation.z=PI/2
   }
   box(g,0xbdced6,i*1.01,.92,.35,.035,.055,.28)
   box(g,color,i*1.08,1.15,-.57,.22,.15,.19)
   box(g,white,.66*i,.8,-2.17,.48,.21,.08)
   box(g,red,.66*i,.8,2.17,.48,.2,.08)
   box(g,dark,.46*i,1.28,.65,.66,.55,.18)
  }
  if(k===CRUISER)interceptor(g,parts,false)
  else trim(g,k,color)
  box(g,dark,0,.68,-2.176,.73,.23,.04)
  box(g,0xbdced6,0,.46,2.17,1.9,.105,.05)
  box(g,0xffd137,0,.76,2.18,.52,.2,.04)
  }
  const driver=group(g,-.45,1.25,0)
  ball(driver,0xe29d6b,0,.17,0,.188,.23,.2)
  box(driver,dark,0,.37,0,.35,.12,.36)
  driver.visible=!!route
  if(k===0)for(let i of [-1,1])for(let j of [-1,1])box(g,white,.25*i,1.09,j*1.55,.27,.01,1.12)
  if(!driver.visible)g.remove(driver)
  batch?.(g,true)
  if(display){S.remove(g);return g}
  g.name=route?'traffic':'parked'
  const vehicle={g,k,bike:bike(k),color,route,d,driver,speed:k>=11?k===12?10:7:5+k,wait:0}
  others.push(vehicle)
  return vehicle
 }
 function move(o){
  const [x,z]=along(o.route,o.d)
  const [a,b]=along(o.route,o.d+3)
  o.g.position.set(x,0,z)
  o.g.rotation.y=atan2(x-a,z-b)
 }
 // Separate lanes for the seafront, cross-bay traffic and the island loops.
 for(const [i,route] of [[-2,-52,54,104],[48,-98,50,146],[2,-98,146,96],[102,2,146,96],[152,-148,146,96],[202,-48,146,96],[152,52,196,96]].entries()){
  for(let j=0;j<3;j++){
   const o=addCar(0,0,0,1+(i+j)%4,route,(i===0&&j!==2?36:20)+j*(route[2]+route[3])*2/3)
   move(o)
  }
 }
 for(const a of [[3.5,32,0,1],[43,-226,0,4],[214,-226,0,1],[336,-232,0,3],[3.5,-12,0,2],[46,18,PI,3],[82,-97,-PI/2,4],[153,38,0,1],[224,62,0,4],[272,62,0,2],[347,-64,PI,3],[304,119,0,2]])addCar(...a)
 for(const spot of [[953.5,126,0,14],[1046.5,80,0,15],[1346.5,-70,0,16],[1296.5,-76,0,17],[1046.5,-66,0,18],[1246.5,32,0,19],[1346.5,124,0,20],[1196.5,86,0,21],[1146.5,-35,0,22],[996.5,-118,0,23],[1046.5,117,0,24],[1296.5,123,0,25],[1146.5,-120,0,26],[996.5,-34,0,27],[1196.5,132,0,28],[1296.5,77,0,29]])addCar(...spot)
 for(const spot of [...stands,...showrooms])addCar(...spot)
 for(const [i,route] of [[352,-98,196,196],[398,-148,100,296],[402,-48,146,96]].entries()){
  for(let j=0;j<4;j++)move(addCar(0,0,0,j===0?CRUISER:1+(j+i)%4,route,32+j*141))
 }
 for(const route of [[952,-148,96,146],[1102,-148,96,146],[952,52,246,46],[1152,-98,196,46]]){
  for(let i=0;i<3;i++)move(addCar(0,0,0,i+1,route,24+i*127))
 }
 for(const spot of [[1003.7,140,0,2],[1146.3,117,0,4],[1196.3,-82,0,1],[1296.3,-119,0,3],[996.3,-76,0,4],[1246.3,121,0,2]])addCar(...spot)
 // Extra commuter routes are parked outside the simulation off-peak.
 for(const [i,r] of [[-2,-52,104,104],[152,-48,146,96],[352,-98,196,196],[552,-48,146,146],[602,2,196,96]].entries()){
  for(const [j,k] of [11,12,13,1,1].entries()){
   const o=addCar(0,0,0,k,r,(i*71+j*93+8)%(2*(r[2]+r[3])))
   o.commute=j>=3;o.away=o.commute;move(o);o.g.visible=false
  }
 }
 const temp=new Vector3()
 function inside(o,x,z,r){
  if(o.rebuild||o.away)return false
  const q=o.g.position
  if(abs(x-q.x)>4||abs(z-q.z)>4)return false
  temp.set(x-q.x,0,z-q.z).applyAxisAngle(up,-o.g.rotation.y)
  if(bike(o.k))return abs(temp.x)<.43+r&&abs(temp.z)<1.2+r
  return abs(temp.x)<1.02+r&&abs(temp.z)<2.18+r
 }
 const up=new Vector3(0,1,0)
 function hit(x,z,r){return others.some(o=>inside(o,x,z,r))}
 const {contact,push}=bumpers(others,inside,pushBlocked)
 function spawn(){
  for(let i=0;i<30;i++){
   const z=14+6*(i%2?1:-1)*Math.ceil(i/2)
   if(!hit(1,z,1.98)&&!hit(3.21,z+.68,.5))return z
  }
  return 14
 }
 function locate(name,player=dog.parent===car?car.position:dog.position){
  if(models[current].name===name)return car.position
  let best,score=Infinity
  for(const o of others)if(!o.away&&!o.rebuild&&models[o.k].name===name){
   const d=player.distanceTo(o.g.position)+(o.route?500:0)
   if(d<score){best=o.g.position;score=d}
  }
  return best
 }
 function nearest(){
  let best=null,dist=min(3.65,car.position.distanceTo(dog.position))
  for(const o of others){
   if(o.rebuild||o.away)continue
   const d=o.g.position.distanceTo(dog.position)
   if(d<dist){dist=d;best=o}
  }
  return best
 }
 const witness=group(S)
 witness.visible=false
 box(witness,0xf57841,0,1,0,.53,.73,.36)
 ball(witness,0xe29d6b,0,1.59,0,.23,.27,.23)
 for(const i of [-1,1])box(witness,dark,.14*i,.39,0,.23,.78,.27)
 let flee=0
 function take(o){
  if(!o)return
  const p=car.position
  const previous=addCar(p.x,p.z,car.rotation.y,current,null,0,body.color.getHex())
  previous.damage=damage
  if(damage)dent(previous.g,damage)
  previous.stolen=stolen
  stolen=o.route||o.stolen||null
  damage=o.damage||0
  p.copy(o.g.position)
  car.rotation.set(0,o.g.rotation.y,0)
  style(o.k,o.color)
  S.remove(o.g);o.g.traverse(m=>m.geometry?.dispose());others.splice(others.indexOf(o),1)
  if(o.k===CRUISER){report();report()}
  if(o.route){
   report()
   witness.position.copy(dog.position)
   witness.rotation.y=atan2(witness.position.x-p.x,witness.position.z-p.z)
   flee=2
  }
 }
 function destroy(){
  explode(car.position,car.rotation.y,rider(current))
  restoreTraffic()
  damage=0
  style(0,models[0].color)
  car.position.set(1,0,spawn());car.rotation.set(0,0,0)
 }
 function blast(p){
  for(const o of others){
   if(o.away||o.rebuild||o.g.position.distanceTo(p)>4.8)continue
   o.damage=100;o.rebuild=15;o.g.visible=false
   explode(o.g.position,o.g.rotation.y,bike(o.k))
  }
 }
 function shoot(x,z){
  const target=others.find(o=>!o.rebuild&&inside(o,x,z,.17))
  if(!target)return false
  target.damage=(target.damage||0)+35
  if(target.damage<100)dent(target.g,target.damage)
  if(target.damage>=100){
   explode(target.g.position,target.g.rotation.y,bike(target.k))
   target.rebuild=15;target.g.visible=false
   report()
  }
  return true
 }
 let clock=0,period='Day'
 function tick(dt,player,drive,night=0){
  clock+=dt
  period=night>.76?'Night':night>.27?'Rush hour':'Day'
  witness.visible=flee>0
  if(flee>0){
   flee-=dt
   const x=witness.position.x+sin(witness.rotation.y)*4*dt,z=witness.position.z+cos(witness.rotation.y)*4*dt
   if(!blocked(x,z,.3))witness.position.set(x,.12*abs(sin(flee*14)),z)
  }
  for(const o of others){
   const p=o.g.position
   if(o.rebuild){
    o.rebuild-=dt
    if(o.rebuild>0)continue
    if(p.distanceToSquared(player)<25**2||p.distanceToSquared(car.position)<25){o.rebuild=2;continue}
    o.rebuild=0;o.damage=0;dent(o.g,0)
   }
   if(o.route){
    const away=o.commute?period!=='Rush hour':period==='Night'&&[2,3,11,13].includes(o.k)
    if(away!==!!o.away&&(o.away||p.distanceToSquared(player)>85**2)&&p.distanceToSquared(car.position)>36){
     if(away||!others.some(q=>q!==o&&inside(q,p.x,p.z,1.5))&&p.distanceToSquared(player)>144)o.away=away
    }
    if(o.away){o.g.visible=false;continue}
   }
   o.g.visible=p.distanceToSquared(player)<85**2
   if(!o.route)continue
   if(o.yieldTime!==undefined){
    // Give the player time to pass, then merge without snapping back.
    if((o.yieldTime-=dt)>0)continue
    const [u,v,d]=nearestLane(o.route,p)
    const gap=hypot(u-p.x,v-p.z),fraction=gap?min(1,dt*2.5/gap):1
    const x=p.x+(u-p.x)*fraction,z=p.z+(v-p.z)*fraction
    const [a,b]=along(o.route,d+3)
    const angle=atan2(u-a,v-b)
    if(footprint(x,z,angle,false,(cx,cz,r)=>blocked(cx,cz,r)||
       others.some(q=>q!==o&&inside(q,cx,cz,.94))||
       hypot(cx-car.position.x,cz-car.position.z)<3.35||
       !drive&&hypot(cx-player.x,cz-player.z)<1.4))continue
    p.set(x,0,z)
    if(fraction===1){o.d=d;o.g.rotation.y=angle;o.yieldTime=undefined}
    continue
   }
   const near=p.distanceToSquared(player)<17
   const [x,z]=along(o.route,o.d+o.speed*dt)
   if(stopAt(clock,p,x,z))continue
   const obstacle=car.position.distanceToSquared(p)<21&&hypot(x-car.position.x,z-car.position.z)<hypot(p.x-car.position.x,p.z-car.position.z)
   const ahead=along(o.route,o.d+3.65)
   const queue=others.some(q=>q!==o&&inside(q,...ahead,.64)&&p.distanceToSquared(q.g.position)<30)
   if((!drive&&near)||obstacle||queue){
    o.wait+=dt
    if(o.wait>8&&!near&&p.distanceToSquared(player)>75**2)o.d+=10
    else continue
   }
   o.wait=0;o.d+=dt*o.speed;move(o)
  }
 }
 function draw(m,p){
  for(const o of others)if(!o.away&&!o.rebuild&&o.g.position.distanceToSquared(p)<70**2){
   m.fillStyle=rider(o.k)?'#ff6100':o.k===CRUISER?'#205bff':o.route?'#344459':'#106846'
   m.fillRect(o.g.position.x-1.6,o.g.position.z-1.6,3.2,3.2)
  }
 }
 return {blast,paintMaterial:body,display:(model,color=model.color)=>addCar(0,0,0,models.indexOf(model),null,0,color,true),contact,push,get period(){return period},get trafficCount(){return others.filter(o=>o.route&&!o.away&&!o.rebuild).length},destroy,shoot,seat,animate,mod,nitro,race:race.race,drawRace:race.drawRace,get rank(){return race.rank},
  get adjustable(){return current>=APEX&&!rider(current)},get suspension(){return mode},get mods(){return kit.labels(models[current].name)},get boosting(){return boost.visible},get charge(){return charge},
  get bike(){return bike(current)},get rider(){return rider(current)},get closed(){return closed()},get cruiser(){return current===CRUISER||current===12},
  get siren(){return siren},toggleSiren(){if(current===CRUISER||current===12)siren=!siren},
  switchCar,get color(){return body.color.getHex()},get damaged(){return damage},crash,repair(){damage=0;updateDamage()},sell,get offer(){return stolen?value():0},locate,spawn,hit,nearest,take,tick,paint,draw,get model(){return models[current]}}
}
