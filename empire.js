import {saves} from './persistence.js'
import {escort} from './escort.js'
import {Vector3} from 'three'

export const plans=[
 {name:'The velvet key',ending:'Partners',reward:4200,brief:'Lift a key from Neon Club. Split the vault with the crew and strengthen your courts.',
  stages:[[575,-9,'foot','Lift the club key'],[625,-9,'foot','Open the vault',2],[600,0,'car','Meet on Pier Street'],[400,0,'car','Run west to Downtown'],[350,0,'quiet','Stop at the gateway'],[375,-9,'walkout','Share at Vinyl Vault']]},
 {name:'Crown jewels',ending:'Kingpin',reward:6800,brief:'Steal the override from Dock 9. Take the diamonds for yourself and face a bigger police response.',
  stages:[[675,91,'foot','Steal the override',1],[650,50,'car','Pass the port gate'],[625,-9,'foot','Crack the vault',3],[600,0,'car','Meet on Pier Street'],[400,0,'car','Run west to Downtown'],[125,0,'car','Take Sunset Bridge'],[-11,0,'walkout','Fence the diamonds']]}
].map(j=>({...j,points:j.stages.map(([x,z])=>[x,z])}))

export const roster=[
 {id:'bruno',name:'Bruno',breed:'Rottweiler',cost:0,role:'Bodyguard · Tackles nearby rivals',coat:0x362b36,mask:0xc57139,band:0xff5652},
 {id:'pip',name:'Pip',breed:'Corgi',cost:650,role:'Driver · Takes the wheel on the westbound heist leg',coat:0xd77932,mask:0xffedd5,band:0x0dddbf},
 {id:'luna',name:'Luna',breed:'Husky',cost:950,role:'Scout · Fights alongside Bruno or defends a court remotely',coat:0x61758b,mask:0xfff6df,band:0x67c7ff},
 {id:'ivy',name:'Ivy',breed:'Shepherd',cost:1400,role:'Guard · Fires at rivals within 14 m on foot or in the escort',coat:0x98562b,mask:0x362b36,band:0xffba24}
]

export function crewBook(store){
 let data={}
 try{data=JSON.parse(store?.getItem('bay-empire'))||{}}catch{}
 const save=()=>{try{store?.setItem('bay-empire',JSON.stringify(data))}catch{}}
 function hire(member,spend){
  if(data[member.id]||!spend(member.cost))return false
  data[member.id]=true;save();return true
 }
 function finish(plan){
  data.ending=plan.ending
  data[plan.ending]=true
  save()
 }
 function toggle(key){data[key]=!data[key];save()}
 return {hire,finish,toggle,has:key=>!!data[key],get ending(){return data.ending}}
}

function companion({S,group,box,ball,cyl,batch},member){
 const {coat,mask,band,id}=member
 const root=group(S),fur=group(root),legs=[]
 const ink=0x171421
 ball(fur,coat,0,.57,0,.32,.34,.61)
 ball(fur,mask,0,.57,.4,.26,.29,.26)
 cyl(fur,band,0,.8,.39,.33,.13)
 ball(fur,0xffd350,0,.73,.705,.061)
 ball(fur,coat,0,1.05,.48,.41,.38,.35)
 ball(fur,mask,0,.96,.78,.245,.155,.16)
 ball(fur,ink,0,1.04,.91,.103,.071,.06)
 ball(fur,coat,0,.73,-.6,.089,.29,.09).rotation.x=-.57
 for(const s of [-1,1]){
  if(id==='bruno')ball(fur,coat,s*.36,1.15,.42,.13,.245,.17).rotation.z=s*.31
  else{
   cyl(fur,coat,s*.25,1.43,.44,.17,.42,.008,6).rotation.z=-s*.22
   cyl(fur,0xf5a999,s*.25,1.44,.505,.11,.29,.01,6).rotation.z=-s*.22
  }
  ball(fur,mask,s*.18,1.24,.75,.084,.043,.045)
  ball(fur,ink,s*.175,1.13,.786,.06,.076,.044)
  ball(fur,0xffffff,s*.175-.014,1.153,.829,.018)
  for(const z of [-.35,.35]){
   const l=group(root,s*.18,.47,z)
   box(l,coat,0,-.17,0,.16,.37,.16,.045)
   ball(l,mask,0,-.36,.044,.094,.1,.143)
   batch(l,true);legs.push(l)
  }
 }
 if(id==='ivy'){
  box(fur,ink,0,.73,-.03,.7,.39,.61,.09)
  for(const side of [-1,1])box(fur,band,side*.35,.8,0,.04,.09,.45)
  box(fur,ink,.38,.85,.39,.16,.17,.86)
  box(fur,band,.38,.85,.83,.14,.12,.08)
 }
 batch(fur,true)
 root.scale.setScalar(id==='pip'?.76:id==='luna'?.91:1.04)
 root.visible=false
 return {member,root,legs,rest:0,steps:0}
}

export function empire(options){
 const {dog,car,people,blocked,vehicles,jobs,$,clearInput,streets}=options
 const store=saves
 const book=crewBook(store),team=roster.map(m=>companion(options,m))
 const panel=$('reel')
 let pilot=false,leg=null
 function scene(plan,ending){
  clearInput()
  $('chapter').textContent=ending?'THE TAKE  /  +$'+plan.reward:'LUCKY STAR  /  HEIST '+(plans.indexOf(plan)+1)
  $('reelTitle').textContent=ending?plan.ending:plan.name
  $('scriptLine').textContent=ending?(plan.ending==='Partners'?'Bruno slides three envelopes across the table. Your courts now pay double.':'The last ferry leaves with the diamonds. You keep the cash. The crew remembers.') :plan.brief+' '+(book.has('pip')?'Pip will drive west along Pier Street. Steer or brake to take over.':'You drive the getaway.')
  $('roll').textContent=ending?'Back to the bay':'Start heist'
  $('roll').onclick=()=>{panel.close();if(!ending)jobs.accept(plan)}
  $('cut').hidden=ending
  $('cut').onclick=()=>panel.close()
  panel.showModal()
 }
 jobs.onHeist=plan=>{book.finish(plan);streets.partners=book.has('Partners');scene(plan,true)}
 streets.partners=book.has('Partners')
 const target=new Vector3()
 const wing=escort(options)
 function tick(dt,p,foot,driving){
  if(streets.raid&&book.has('luna')&&book.has('watch')&&!streets.sent)streets.dispatch()
  wing.tick(dt,p,driving&&book.has('convoy')&&!book.has('parked'),book.has('ivy')&&!book.has('resting'))

  for(const mate of team){
   const {member,root,legs}=mate
   const show=foot&&book.has(member.id)&&!(member.id==='ivy'&&book.has('resting'))&&!(member.id==='luna'&&streets.sent)
   if(!show){root.visible=false;continue}
   const side=member.id==='bruno'||member.id==='ivy'?-1:1
   const offset=member.id==='pip'?0:side*1.12,z=member.id==='ivy'?2.7:member.id==='pip'?2.35:1.1
   target.set(offset,0,z).applyQuaternion(dog.quaternion).add(p)
   const pos=root.position
   if(!root.visible||pos.distanceTo(p)>16){
    pos.copy(p);pos.y=.1;root.visible=true
   }
   pos.y=p.y+.1
   mate.rest-=dt
   let enemy=null,range=8
   if(member.id==='ivy')wing.guard(pos)
   else if(member.id!=='pip')for(const w of people.crowd){
    if(!w.rival||w.lookout||w.down||w.defeated||w.retired)continue
    const d=p.distanceTo(w.root.position)
    if(d<range){range=d;enemy=w}
   }
   if(enemy)target.copy(enemy.root.position)
   const dx=target.x-pos.x,dz=target.z-pos.z,d=Math.hypot(dx,dz)
   const angle=Math.atan2(dx,dz),step=Math.min(dt*(enemy?8.7:8.2),d-.23)
   if(enemy&&d<1.28&&mate.rest<=0){
    people.knock(enemy,angle,2.4);mate.rest=2.2
   }
   if(step>0)for(const a of [angle,angle+.8,angle-.8,angle+1.4,angle-1.4]){
    const x=pos.x+Math.sin(a)*step,z=pos.z+Math.cos(a)*step
    if(blocked(x,z,.26)||vehicles.hit(x,z,.26)||Math.hypot(x-car.position.x,z-car.position.z)<1.6)continue
    pos.set(x,p.y+.1,z);root.rotation.y=a;mate.steps+=step*3.4;break
   }
   if(step<=0)root.rotation.y=dog.rotation.y+Math.PI
   legs.forEach((l,i)=>l.rotation.x=step>0?Math.sin(mate.steps)*(i===0||i===3?.56:-.56):0)
  }
 }
 function drive(manual,v,h){
  const job=jobs.current
  const onLeg=job?.job.ending&&job.point[0]===400&&book.has('pip')
  if(!onLeg){leg=null;pilot=false;return null}
  if(job!==leg){
   if(manual)return null
   leg=job;pilot=true;jobs.toast('Pip driving · Steer or brake to take over')
  }
  if(manual||car.position.x<404||Math.abs(car.position.z)>8)pilot=false
  if(!pilot)return null
  const desired=Math.atan2(10,car.position.z)
  const error=Math.atan2(Math.sin(desired-h),Math.cos(desired-h))
  return {f:v>19?0:1,s:Math.max(-1,Math.min(1,error*1.6))}
 }
 function menu({item,label,route,buy,close,show,owned,addRent}){
  label('THE PACK · '+roster.filter(m=>book.has(m.id)).length+'/'+roster.length)
  for(const m of roster){
   const hired=book.has(m.id)
   item('◆',m.name+' · '+m.breed,m.role,()=>{
    if(hired)return
    if(book.hire(m,jobs.spend))show('Empire')
    else $('phoneMsg').textContent='Need $'+(m.cost-jobs.cash)+' more'
   },hired?'✓':m.cost?'$'+m.cost:'Join free')
  }
  function switchMode(key,title,desc,on,off){
   item('◆',title,desc,()=>{book.toggle(key);show('Empire')},book.has(key)?on:off)
  }
  if(book.has('ivy'))switchMode('resting','Ivy orders','Toggle ranged protection','Off','On')
  if(book.has('luna'))switchMode('watch','Court watch','Send Luna automatically when a raid starts','Auto','Manual')
  if(book.has('convoy'))switchMode('parked','Escort orders','Follow your car after 8 m of clear road','Parked','Follow')
  else item('◆','Hire escort','A Ranger follows your route. Ivy can fire from it.',()=>{
   if(book.hire({id:'convoy',cost:1850},jobs.spend))show('Empire')
   else $('phoneMsg').textContent='Need $'+(1850-jobs.cash)+' more'
  },'$1850')
  item('⌂','Dock 9 HQ',owned['Dock 9']?'Visit your two-car gallery':'Purchase Dock 9 in Property to display saved cars',()=>owned['Dock 9']?route([675,91]):show('Property'),owned['Dock 9']?'GPS':'Property')
  label('LUCKY STAR · '+(book.ending?'Last ending · '+book.ending:'Pick a plan'))
  for(const plan of plans)item('♠',plan.name,plan.brief,()=>{
   if(!book.has('bruno')){$('phoneMsg').textContent='Recruit Bruno first · Free';return}
   close();scene(plan,false)
  },(jobs.finished(plan)?'✓ ':'')+'$'+plan.reward)
  label('TERRITORY · '+streets.held+' / 3')
  if(streets.raid){
   const a=streets.raid
   item('!',a.name+' · '+Math.ceil(a.left)+'s','Defeat the raiders and hold the ring',()=>route([a.x,a.z]),'GPS')
   if(book.has('luna'))item('◆','Send Luna','She will guard the court for two minutes.',()=>{streets.dispatch();show('Empire')},'Defend')
  }
  for(const a of streets.turf)item('⚑',a.name,a.owned?'Owned · $'+(streets.partners?150:75)+' every 2 min':'Claim on foot · $'+a.cash,()=>route([a.x,a.z]),'GPS')
  label('BUSINESSES · Income every two minutes')
  for(const [name,cost,rent,x,z] of [['Neon Club',2400,230,575,-9],['Motor Mile Motors',3600,390,250,50],['Ferry Pier Charters',1650,160,-29,1.8],['Eastport Marina',3100,345,800,153.6]]){
   item('◈',name,'$'+rent+' per payout',()=>owned[name]?route([x,z]):buy(name,cost,()=>addRent(rent)),owned[name]?'GPS':'$'+cost)
  }
 }
 return {tick,drive,menu,wing,book,get paused(){return panel.open}}
}
