// A stage only advances once. Police calls belong to the pickup, so swapping
// cars or leaving the marker cannot trigger the same alarm twice.
export const scores=[
 {name:'Pier pressure',reward:1850,brief:'Snatch the case at Ferry Pier on foot. Drive across Sunset Bridge, shake the patrol and hand it off at Wonder Pier.',
  stages:[
   [-11,0,'foot','Take the case',2],
   [125,0,'car','Cross Sunset Bridge'],
   [150,0,'quiet','Deliver to Wonder Pier']
  ]},
 {name:'Double cross',reward:2600,brief:'Pick up the port payroll on foot. Use a car taken from traffic for the getaway, then ditch it and meet your contact at the airport.',
  stages:[
   [200,114,'foot','Grab the payroll',2],
   [350,0,'stolen','Take the east highway',1],
   [350,-216,'stolen','Reach the airport'],
   [223,-224,'walkout','Meet the contact']
  ]},
 {name:'Midnight ferry',reward:3200,brief:'Grab the case at the airport. Get to the green anchor and take Salty to the offshore rendezvous. Slip back to Ferry Pier on foot.',
  stages:[
   [0,-224,'foot','Take the case',3],
   [-52,70,'sea','Reach the buoy'],
   [-12,0,'walkout','Return to Ferry Pier']
  ]}
].map(job=>({...job,points:job.stages.map(([x,z])=>[x,z])}))

export function nextStage(stage,p,model,wanted,speed,offer){
 const [x,z,type,label]=stage
 const far=Math.hypot(p.x-x,p.z-z)
 const car=model&&model!=='Speedboat'&&model!=='Helicopter'
 if(type==='sea'){
  if(model!=='Speedboat')return 'Board Salty'
  return far>10?label:''
 }
 if(type==='foot'||type==='walkout'){
  if(model)return far>12?label:'Continue on foot'
  if(far>2.5)return label
 }else{
  if(!car)return 'Get in a car'
  if(type==='stolen'&&!offer)return 'Hijack moving traffic'
  if(far>6)return label
 }
 if((type==='quiet'||type==='walkout')&&wanted)return 'Lose the police'
 if(type==='quiet'&&Math.abs(speed)>1)return 'Stop to deliver'
 return ''
}

export function loot({S,group,box,dog,car}){
 const bag=group(S)
 box(bag,0x16263d,0,0,0,.65,.36,.41,.055)
 box(bag,0xffbb20,0,.025,0,.66,.053,.42)
 for(const i of [-1,1]){
  box(bag,0xb87721,.21*i,0,0,.049,.37,.42)
  box(bag,0xffda40,.12*i,.21,0,.036,.094,.055)
 }
 box(bag,0xffda40,0,.26,0,.27,.04,.055)
 const stand=group(S)
 box(stand,0xff7732,0,.17,0,1.32,.48,1.32)
 box(stand,0xfff8d8,0,.34,0,1.35,.13,1.35)
 box(stand,0x172238,0,1.1,0,.15,1.6,.15)
 box(stand,0xffbe22,0,1.99,0,.44,.44,.44)
 return (active,t,model)=>{
  const stage=active?.job.stages?.[active.step]
  stand.visible=stage?.[2]==='sea'&&model==='Speedboat'
  if(stand.visible)stand.position.set(stage[0],-.28+.1*Math.sin(t*3),stage[1])
  bag.visible=!!stage
  if(!stage)return
  const parent=!active.step?S:!model?dog:model==='Helicopter'||model==='Speedboat'?null:car
  if(!parent){bag.visible=false;return}
  if(bag.parent!==parent)parent.add(bag)
  if(parent===S){
   bag.position.set(stage[0],.72+.14*Math.sin(t*3),stage[1])
   bag.rotation.y=t;bag.scale.setScalar(1.65)
  }else{
   bag.rotation.y=0
   if(parent===dog){bag.position.set(0,.89,.14);bag.scale.setScalar(.72)}
   else{bag.position.set(.46,1.25,.21);bag.scale.setScalar(1)}
  }
 }
}
