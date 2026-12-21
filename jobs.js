import {saves} from './persistence.js'
import {afloat} from './roam.js'
import {saga} from './dogfather.js'
import {shifts,shift} from './dispatch.js'
import {lot,releases} from './showroom.js'
import {plans} from './empire.js'
import {story} from './syndicate.js'
import {regions,sprint} from './beyond.js'
import {streetRace} from './motor.js'
import {assignment,assignments,pier} from './biscuit.js'
import {scores,nextStage,loot} from './scores.js'
import {models} from './fleet.js'
import {emblem} from './dashboard.js'
import {MeshBasicMaterial,Mesh,RingGeometry,DoubleSide,TorusGeometry} from 'three'
import {circuit,archHeading,throughArch} from './boat.js'
import {roads} from './police.js'
export const jobs=[
 {name:'Pier to pier',brief:'Race through the yellow gates before the clock runs out.',reward:450,limit:85,points:[[0,0],[0,-50],[50,-50],[100,-50],[100,0],[150,0],[150,-50],[198,-50]]},
 {name:'Hot wheels',model:'Comet',brief:'Take the marked Comet and deliver it to Customs.',reward:650,points:[[3.5,-12],[100,0],[150,0],[200,50],[225,62]]},
 {name:'The bank job',brief:'Grab the cash at Bay Bank, cross Freight Bridge and lose the police.',reward:1200,points:[[275,43],[300,100],[150,100],[100,100],[50,50]]},
 {name:'Dock runner',brief:'Collect a crate from the port. Deliver it to the old fish market.',reward:700,limit:125,points:[[300,125],[250,100],[200,100],[150,100],[50,100],[50,75]]},
 {name:'Grand tour',brief:'Drive the old town, three bridges and the highway against the clock.',reward:1500,limit:175,points:[[0,-100],[100,-100],[150,-100],[200,-150],[350,-150],[350,0],[250,0],[150,0],[100,0],[100,100],[150,100],[300,100],[350,150],[150,150],[150,100],[100,100],[0,100],[0,0]]},
 {name:'Red-eye run',brief:'Race the causeway, sprint along the runway and make the last flight.',reward:1100,limit:105,points:[[0,-100],[17,-156],[0,-216],[0,-286],[175,-286],[345,-286],[350,-216],[223,-224]]},
 {name:'Airport fare',model:'Cab',brief:'Get a Cab. Stop at Ferry Pier for your passenger, then stop outside the terminal.',reward:800,points:[[3.5,32],[0,0],[0,-100],[17,-156],[0,-216],[223,-224]]},
 {name:'Skyline sprint',air:true,brief:'Fly the helicopter through the gold rings. The timer starts on takeoff.',reward:1600,limit:75,points:[[-39,0],[0,-78],[140,-100],[246,0],[325,100],[350,-152],[188,-285],[15,-156],[-39,0]]},
 {name:'Export order',export:true,brief:'Hijack moving traffic. Lose the police and stop at the dock buyer to trade for a Roadster. Damage lowers your payout.',reward:1400,points:[[200,124]]},
 {name:'Tidal rush',boat:true,brief:'Board the speedboat at the green anchor. Race around the expanded coast. The first gold arch starts the clock.',reward:1300,limit:205,points:circuit},
 ...scores,...assignments,streetRace,...story,...plans,sprint,...shifts,...saga
]
export function contract(index){
 const job=jobs[index]
 if(job.duty)return shift(job)
 if(job.boss)return assignment(job)
 let step=0,left=job.limit
 return {
  job,get step(){return step},get left(){return left},get point(){return job.points[step]},
  advance(dt,p,model,wanted,report,speed=0,offer=0,issue,siteObjective){
   if(job.stages){
    const stage=job.stages[step]
    const hint=['burn','rescue'].includes(stage[2])?(siteObjective?.(stage,p,model,speed)??stage[3]):nextStage(stage,p,model,wanted,speed,offer)
    if(hint)return hint
    for(let i=0;i<stage[4];i++)report()
    step++
    return step===job.points.length?'Paid':job.stages[step][3]
   }
   if(job.export){
    if(!offer||!model||model==='Helicopter'||model==='Speedboat')return 'Hijack a car'
    if(wanted)return 'Lose the police'
    if(Math.hypot(p.x-200,p.z-124)>6)return 'Deliver · $'+offer
    if(Math.abs(speed)>1)return 'Stop to trade'
   }
   if(job.air&&model!=='Helicopter'&&step===0)return 'Board helicopter'
   if(left!==undefined&&(!(job.boat||job.race||job.trial)||step>0)&&(left-=dt)<=0)return 'Time up'
   if(job.boat&&model!=='Speedboat')return 'Board speedboat'
   if(job.air&&model!=='Helicopter')return 'Board helicopter'
   if(!job.air&&model==='Helicopter'||!job.boat&&model==='Speedboat')return 'Get in a car'
   if(job.air&&step===0)step++
   if(job.model&&model!==job.model)return 'Take a '+job.model
   if(job.model&&step===0)step++
   if(!model)return 'Get in a car'
   const [x,z]=job.points[step]
   if(job.boat){
    if(!throughArch(step,p))return ''
   }else if((job.air&&p.y<56)||Math.hypot(p.x-x,p.z-z)>(job.air?10:6))return ''
   if(job.model==='Cab'&&(step===1||step===job.points.length-1)&&Math.abs(speed)>1)return step===1?'Stop for passenger':'Stop to drop off'
   if(index===2&&step===0){report();report();report()}
   if(index===2&&step===job.points.length-1&&wanted)return 'Lose the police'
   step++
   return step===job.points.length?'Paid':''
  }
 }
}
export function activities({arms,dog,canSwap,S,group,box,blocked,travel=blocked,blocks,vehicles,car,patrol,$,clearInput,land,aircraft,boat,note}){
 const showLoot=loot({S,group,box,dog,car})
 const passenger=group(S)
 passenger.visible=false
 box(passenger,0xff8844,0,1,0,.49,.62,.34)
 box(passenger,0xb96e3e,0,1.52,0,.39,.45,.37)
 box(passenger,0xfed440,0,1.8,0,.56,.14,.53)
 box(passenger,0x263244,0,1.53,.2,.39,.085,.044)
 box(passenger,0x26afba,.51,.36,0,.37,.69,.43)
 for(const i of [-1,1])box(passenger,0x2a466d,.13*i,.36,0,.21,.76,.22)
 const route=roads(blocked),probe=roads(blocked),marker=group(S)
 const light=new MeshBasicMaterial({color:0xffdc27,side:DoubleSide})
 const ring=new Mesh(new RingGeometry(4.5,4.95,48),light)
 ring.rotation.x=-Math.PI/2;ring.position.y=.2;marker.add(ring)
 const gate=new Mesh(new TorusGeometry(10,.5,8,48),light)
 gate.visible=false;gate.position.y=62;marker.add(gate)
 const arch=new Mesh(new TorusGeometry(10,.47,8,48,Math.PI),light)
 arch.position.y=-.37;arch.visible=false;marker.add(arch)
 const preview=new Mesh(arch.geometry,new MeshBasicMaterial({color:0x79ffee,transparent:true,opacity:.72,depthWrite:false}))
 preview.visible=false;S.add(preview)
 const arrow=group(marker)
 for(let i of [-1,1])box(arrow,light,i*.68,0,0,1.94,.39,.39).rotation.z=i*.67
 const panel=$('menu'),canvas=$('atlas'),ctx=canvas.getContext('2d')
 let guide=null
 let active=null,dest=null,tree=null,path=[],message='',ttl=0,cash=0,done=[],turbo=false,elapsed=0
 const collection={Roadster:models[0].color},best={}
 let starter='Roadster',last=null
 try{
  const saved=JSON.parse(saves.getItem('bay-save'))
  if(saved){
   cash=saved.cash||0;done=Array.isArray(saved.done)?saved.done:[];turbo=!!saved.turbo
   for(const {name} of models)if(Number.isInteger(saved.collection?.[name]))collection[name]=saved.collection[name]
   for(const {name} of jobs)if(Number.isFinite(saved.best?.[name]))best[name]=saved.best[name]
   if(Object.hasOwn(collection,saved.starter)){
    starter=saved.starter
    vehicles.switchCar(starter,collection[starter])
   }
  }
 }catch{}
 function save(){
  try{saves.setItem('bay-save',JSON.stringify({cash,done,turbo,collection,starter,best}))}catch{}
 }
 function toast(text){message=text;ttl=3.2}
 function earn(amount){cash+=amount;save();toast('+$'+amount);api.onMoney?.(amount)}
 function setGoal(point){
  dest=point;tree=point&&!(active?.job.boat&&boat().active)?route({x:point[0],z:point[1]}):null
  marker.visible=!!point;path=[]
  if(point)marker.position.set(point[0],0,point[1])
 }
 setGoal(null)
 function cancel(reason){
  vehicles.race(null)
  if((active||dest)&&reason)toast(reason)
  active=null;guide=null;preview.visible=false;setGoal(null)
 }
 function updatePath(p){
  if(aircraft().active||boat().active||afloat(p.x,p.z)||afloat(...dest)){path=[[p.x,p.z],dest];return}
  if(!tree)return
  let first=null,best=Infinity
  for(const n of tree){
   const d=(p.x-n.x)**2+(p.z-n.z)**2
   if(d<best){best=d;first=n;if(d<1)break}
  }
  path=[[p.x,p.z]]
  for(let n=first;n;n=n.next)path.push([n.x,n.z])
  path.push(dest)
 }
 function draw(m,radar=false,zoom){
  vehicles.drawRace(m)
  if(!dest)return
  m.save()
  const wide=radar&&(aircraft().active||boat().active)
  if(active?.job.boat){
   m.beginPath()
   for(let i=active.step;i<circuit.length;i++)m.lineTo(...circuit[i])
   m.setLineDash([6,6]);m.strokeStyle='#e8fdff';m.lineWidth=wide?4:2.4;m.stroke();m.setLineDash([])
  }
  m.beginPath()
  for(const [x,z] of path)m.lineTo(x,z)
  m.strokeStyle='#9137ee';m.lineWidth=wide?8:3.2;m.lineJoin='round';m.stroke()
  m.beginPath();m.arc(...dest,5,0,7);m.fillStyle='#ffdc21';m.fill()
  m.lineWidth=1.5;m.strokeStyle='#2e1d45';m.stroke()
  if(radar){
   const scale=zoom??(wide?.78:2)
   const aim=path.find(([x,z])=>Math.hypot(x-pos.x,z-pos.z)*scale>77)||dest
   const dx=aim[0]-pos.x,dz=aim[1]-pos.z
   if(Math.hypot(dx,dz)*scale>48){
    m.translate(pos.x,pos.z);m.rotate(Math.atan2(dz,dx));m.scale(1/scale,1/scale)
    m.beginPath();m.moveTo(132,0);m.lineTo(93,-21);m.lineTo(100,0);m.lineTo(93,21);m.closePath()
    m.lineWidth=5;m.stroke();m.fill()
   }
  }
  m.restore()
 }
 function accept(job){
  vehicles.race(null)
  active=contract(jobs.indexOf(job));ttl=0;last=job;guide=null
  api.onAccept?.(job)
  setGoal(job.boat?boat().port.walk:job.air?[aircraft().craft.position.x,aircraft().craft.position.z]:active.point)
  updatePath(pos)
 }
 function handIn(){
  if(!active?.returning||patrol.wanted||Math.hypot(pos.x-pier[0],pos.z-pier[1])>=3.25||dog.parent!==S)return
  const job=active.job,index=jobs.indexOf(job)
  if(!done.includes(index))done.push(index)
  earn(job.reward);cancel('Don Biscuit · +$'+job.reward)
  api.onResult?.('passed',job.name,'+$'+job.reward)
  note(525,.36,.14,'sine',2)
 }
 let pos=car.position
 function atlas(){
  const m=ctx;m.save();m.scale(1685/1760,976/1020);m.translate(225,565)
  land(m)
  draw(m)
  m.textAlign='center';m.font='bold 14px sans-serif'
  for(const [name,x,z] of [...regions.map(([name,x,z])=>[name.toUpperCase(),x,z]),['CASINO STRIP',625,25],['RIVIERA',625,-125],['WINDMILL FARMS',775,25],['TIMBER PASS',775,-100],['EASTPORT',725,125],['AIRPORT',221,-245],['HANGARS',76,-246],['OLD PORT',49,-77],['BARKSIDE',47,24],['MARKET',25,78],['PIER',174,-27],['STUDIOS',248,-75],['HEIGHTS',250,-124],['BAY BANK',275,25],['CUSTOMS',225,76],['DOCKS',279,125],['DOWNTOWN',452,-22],['HEIGHTS',417,-125],['SUNSET COMMONS',452,125]]){
   m.lineWidth=3;m.strokeStyle='#163a52';m.strokeText(name,x,z);m.fillStyle='white';m.fillText(name,x,z)
  }
  m.fillStyle='#ed392c';m.fillRect(car.position.x-4,car.position.z-4,8,8)
  m.beginPath();m.arc(pos.x,pos.z,5.6,0,7);m.fillStyle='white';m.fill();m.strokeStyle='#152038';m.stroke()
  patrol.draw(m);m.restore()
 }
 function toggle(){
  clearInput()
  if(panel.open){panel.close();return}
  $('wallet').textContent='$'+cash
  $('completed').textContent=done.length+'/'+jobs.length
  $('list').replaceChildren()
  $('bossCount').textContent=assignments.filter(job=>done.includes(jobs.indexOf(job))).length+'/3'
  $('meetBoss').disabled=!!active?.job.boss
  for(const job of [...scores,...jobs.filter(j=>!j.stages&&!j.boss)]){
   const i=jobs.indexOf(job)
   const b=document.createElement('button')
   b.classList.toggle('done',done.includes(i))
   b.innerHTML=emblem(job)+'<strong>'+job.name+'<b>'+(job.export?'Up to ':'')+'$'+job.reward+'</b></strong><small>'+job.brief+'</small>'
   if(best[job.name]!=null){
    const time=document.createElement('span')
    time.textContent='Best '+best[job.name].toFixed(2)+'s'
    b.querySelector('small').append(time)
   }
   b.onclick=()=>{
    accept(job);toggle()
   }
   $('list').append(b)
  }
  refreshGarage()
  $('repair').disabled=vehicles.damaged===0||cash<75&&!api.freeRepair?.()
  $('repair').textContent=vehicles.damaged?api.freeRepair?.()?'Repair free':'Repair $75':'No damage'
  $('upgrade').disabled=turbo||cash<400
  $('upgrade').textContent=turbo?'Turbo installed':'Turbo  $400'
  $('abort').hidden=!dest
  atlas();panel.showModal()
 }
 // Keep a copy of the model and its paint. Exporting still trades the actual
 // vehicle, so changing cars must return any hijacked driver to traffic.
 function refreshGarage(){
  const name=vehicles.model.name,owned=Object.keys(collection)
  const keep=$('keep'),swap=$('swap')
  keep.textContent=patrol.wanted?'Lose the police':collection[name]===undefined?'Keep '+name+' $750':name===starter?'Saved · '+owned.length+'/'+models.length:'Set as starter'
  keep.disabled=patrol.wanted||name===starter||collection[name]===undefined&&cash<750
  const next=owned[(owned.indexOf(name)+1)%owned.length]
  swap.textContent=vehicles.damaged?'Repair to swap':!canSwap()?'Stop to swap':next===name?'Find more cars':'Use '+next
  swap.disabled=patrol.wanted||next===name||!!vehicles.damaged||!canSwap()
  swap.onclick=()=>{
   if(swap.disabled)return
   vehicles.switchCar(next,collection[next])
   starter=next;save();toggle();toast('Driving '+next)
  }
  for(const paint of $('paint').children)paint.classList.toggle('chosen',Number(paint.value)===vehicles.color)
 }
 $('keep').onclick=()=>{
  if($('keep').disabled)return
  const name=vehicles.model.name
  if(collection[name]===undefined){cash-=750;api.onMoney?.(-750)}
  collection[name]=vehicles.color;starter=name;save()
  $('wallet').textContent='$'+cash
  refreshGarage()
  $('repair').disabled=vehicles.damaged===0||cash<75&&!api.freeRepair?.()
  $('upgrade').disabled=turbo||cash<400
 }
 $('repair').onclick=()=>{
  if(vehicles.damaged&&(cash>=75||api.freeRepair?.())){
   if(api.freeRepair?.())api.useRepair();else{cash-=75;api.onMoney?.(-75)}
   vehicles.repair();save();toggle();toast('Car repaired')
  }
 }
 $('upgrade').onclick=()=>{if(!turbo&&cash>=400){turbo=true;cash-=400;api.onMoney?.(-400);save();toggle();toast('Turbo installed')}}
 $('abort').onclick=()=>{cancel('Free roam');toggle()}
 $('close').onclick=toggle
 $('map').onclick=toggle
 $('jobs').onclick=toggle
 canvas.onclick=e=>{
  const b=canvas.getBoundingClientRect()
  const x=(e.clientX-b.left)/b.width*1760-225,z=(e.clientY-b.top)/b.height*1020-565
  let best=Infinity,point
  for(let i=-16;i<=16;i+=2)for(let j=-16;j<=16;j+=2){
   const d=i*i+j*j
   if(d<best&&!travel(x+i,z+j,1.6)){best=d;point=[x+i,z+j]}
  }
  if(point)navigate(point)
 }
 function navigate(point){
  cancel();setGoal(point);ttl=0;updatePath(pos);if(panel.open)toggle()
 }
 for(const button of document.querySelectorAll('#paint button')){
  button.onclick=()=>{vehicles.paint(Number(button.value))
   const name=vehicles.model.name
   if(collection[name]!==undefined){collection[name]=vehicles.color;save()}
   refreshGarage()}
  button.style.background='#'+Number(button.value).toString(16).padStart(6,'0')
 }
 function update(dt,p,drive,t,speed){
  pos=p;ttl-=dt
  arrow.rotation.y=t*2;arrow.position.y=3.9+Math.sin(t*4)*.36
  let text=''
  const model=aircraft().active?'Helicopter':boat().active?'Speedboat':drive?vehicles.model.name:null
  if(active){
   const before=active.step
   const result=active.advance(dt,p,model,patrol.wanted,patrol.report,speed,vehicles.offer,name=>{
    if(vehicles.damaged)return false
    vehicles.switchCar(name);return true
   },api.siteObjective)
   const place=vehicles.race(active.job.race?active.job.limit-active.left:null,active.step)
   if(active.job.boat&&before!==active.step)note(result==='Paid'?880:540,.22,.13,'sine',1.45)
   if(result==='Paid'){
    const {name,reward}=active.job,index=jobs.indexOf(active.job)
    if(!done.includes(index))done.push(index)
    const paid=active.job.export?vehicles.sell():reward
    let finish=''
    if(active.job.limit){
     const seconds=active.job.limit-active.left
     const record=best[name]==null||seconds<best[name]
     if(record)best[name]=seconds
     finish=' · '+(record?'Best ':'')+seconds.toFixed(2)+'s'
    }
    if(active.job.chapter!==undefined)api.onChapter?.(active.job)
    if(active.job.ending)api.onHeist?.(active.job)
    earn(paid);cancel(name+'  +$'+paid+finish)
    api.onResult?.('passed',name,'+$'+paid+finish)
   }else if(result==='Shift revoked'){
    api.onResult?.('failed',active.job.name,'Shift revoked')
    cancel('Shift revoked · Return to Dispatch')
   }else if(result==='Time up'){
    api.onResult?.('failed',active.job.name,active.job.race?'Rival won':'Out of time')
    cancel(active.job.race?'Rival won · Retry in Jobs':result)
   }
   else{
    if((active.job.stages||active.job.boss)&&before!==active.step){
     ttl=0
     note(620,.27,.15,'sine',1.6)
    }
    if(active.job.boss==='loot'&&!active.returning&&arms.crewDrop){
     if(dest!==arms.crewDrop)setGoal(arms.crewDrop)
    }else if(active.job.boss==='ride'&&!active.returning&&model!=='Interceptor'){
     const q=vehicles.locate('Interceptor',p)
     if(q&&Math.hypot(dest[0]-q.x,dest[1]-q.z)>2)setGoal([q.x,q.z])
    }else if(active.job.stages&&result==='Get in a car'){
     const q=car.position
     if(dest[0]!==q.x||dest[1]!==q.z)setGoal([q.x,q.z])
    }else if((active.job.boat||active.job.stages?.[active.step][2]==='sea')&&!boat().active){
     if(dest!==boat().port.walk)setGoal(boat().port.walk)
    }else if(active.job.air&&!aircraft().active){
     const q=aircraft().craft.position
     if(dest[0]!==q.x||dest[1]!==q.z)setGoal([q.x,q.z])
    }else if(active.job.model&&model!==active.job.model){
     const target=vehicles.locate(active.job.model,p)
     if(target&&Math.hypot(target.x-dest[0],target.z-dest[1])>2)setGoal([target.x,target.z])
    }else if(active.point!==dest)setGoal(active.point)
    text=(result||active.job.name)+(active.job.export||active.job.boss?'':'  '+(active.step+1)+'/'+active.job.points.length)
    if(active.job.trial&&!active.step)text='Drive to start'
    if(active.job.race)text=active.step?place+' · '+text:'Drive to start'
    if(active.left!==undefined&&(!(active.job.boat||active.job.race||active.job.trial||active.job.duty)||active.step>0))text+=' · '+Math.ceil(active.left)+'s'
   }
  }else if(dest&&!guide&&Math.hypot(p.x-dest[0],p.z-dest[1])<(dest===pier?3:5))cancel('Arrived')
  // Keep the pickup circle the same size as the on-foot trigger.
  const type=active?.job.stages?.[active.step][2]
  ring.scale.setScalar(type==='foot'||type==='walkout'?.5:1)
  showLoot(active,t,model)
  arch.visible=!!(active?.job.boat&&boat().active&&dest)
  ring.visible=arrow.visible=!arch.visible&&dest!==pier
  preview.visible=arch.visible&&active.step+1<circuit.length
  if(arch.visible){
   arch.rotation.y=archHeading(active.step)
   if(preview.visible){
    const [x,z]=circuit[active.step+1]
    preview.position.set(x,-.37,z)
    preview.rotation.y=archHeading(active.step+1)
   }
  }
  gate.visible=!!(active?.job.air&&aircraft().active&&dest)
  if(gate.visible)gate.rotation.y=Math.atan2(p.x-dest[0],p.z-dest[1])
  if(active?.job.model==='Cab'&&active.step>1&&vehicles.model.name==='Cab'){
   if(passenger.parent!==car)car.add(passenger)
   passenger.position.set(.45,.01,.28);passenger.rotation.y=Math.PI
   passenger.visible=true
  }else{
   if(passenger.parent!==S)S.add(passenger)
   passenger.visible=active?.job.model==='Cab'&&active.step<=1
   passenger.position.set(-5.6,.1,1.2);passenger.rotation.y=Math.PI/2
  }
  if(dest){
   if((elapsed-=dt)<0||!path.length){elapsed=.22;updatePath(p)}
   text=(text||(guide?guide():'Waypoint'))+' · '+Math.round(Math.hypot(p.x-dest[0],p.z-dest[1]))+'m'
  }
  $('objective').textContent=ttl>0?message:text
  $('jobs').textContent='JOBS  ·  $'+cash
 }
 function spend(n){
  if(cash<n)return false
  cash-=n;save();api.onMoney?.(-n);return true
 }
 const api={spend,paint:name=>collection[name],get current(){return active},get cash(){return cash},get rep(){return done.length},get collection(){return Object.keys(collection)},
  purchase(model,auctionId){
   if(!releases.includes(model)||Object.hasOwn(collection,model.name))return 'Already owned'
   if(!canSwap()||patrol.wanted||vehicles.damaged)return 'Stop, repair & lose police'
   const current=lot()
   if(auctionId!==undefined&&(current.id!==auctionId||current.model!==model))return 'Auction ended'
   const price=auctionId===undefined?model.price:current.price
   if(cash<price)return 'Need $'+(price-cash)+' more'
   vehicles.switchCar(model.name,model.color)
   cash-=price;api.onMoney?.(-price);starter=model.name;collection[starter]=model.color;save()
   return ''
  },
  deliver(name){if(!canSwap()||patrol.wanted||vehicles.damaged||!Object.hasOwn(collection,name))return false
   vehicles.switchCar(name,collection[name]);starter=name;save();return true},
  // A guide is a waypoint owned by a side hustle. It never auto-completes.
  guide(point,label){
   if(active)return false
   guide=point?label:null;setGoal(point||null)
   if(point)updatePath(pos)
   return true
  },
  get guided(){return !!guide},
  // Driving distance in metres between two points, or Infinity when unconnected.
  reach(from,to){
   let best=Infinity,steps=Infinity
   for(const n of probe({x:to[0],z:to[1]})){
    const d=(from[0]-n.x)**2+(from[1]-n.z)**2
    if(d<best){best=d;steps=n.steps;if(d<2)break}
   }
   return best<64?steps*2:Infinity
  },
  accept,handIn,notify:event=>active?.notify?.(event),get last(){return last},total:jobs.length,retry(){if(!last||active)return false;accept(last);return true},
  get onJob(){return !!active},get returning(){return !!active?.returning},
  finished:job=>done.includes(jobs.indexOf(job)),get paused(){return panel.open},get boost(){return turbo?1.27:1},update,draw,earn,cancel,toggle,toast,navigate}
 return api
}
