import {MeshBasicMaterial,Mesh,RingGeometry,DoubleSide} from 'three'
import {roads} from './police.js'
export const jobs=[
 {name:'Pier to pier',brief:'Race through the yellow gates before the clock runs out.',reward:450,limit:85,points:[[0,0],[0,-50],[50,-50],[100,-50],[100,0],[150,0],[150,-50],[198,-50]]},
 {name:'Hot wheels',brief:'Take a Comet. One is parked on Ocean Drive. Deliver it to Customs.',reward:650,points:[[3.5,-12],[100,0],[150,0],[200,50],[225,62]]},
 {name:'The bank job',brief:'Grab the cash at Bay Bank, cross Freight Bridge and lose the police.',reward:1200,points:[[275,43],[300,100],[150,100],[100,100],[50,50]]},
 {name:'Dock runner',brief:'Collect a crate from the port. Deliver it to the old fish market.',reward:700,limit:125,points:[[300,125],[250,100],[200,100],[150,100],[50,100],[50,75]]},
 {name:'Grand tour',brief:'Drive both islands, all three bridges and the highway against the clock.',reward:1500,limit:175,points:[[0,-100],[100,-100],[150,-100],[200,-150],[350,-150],[350,0],[250,0],[150,0],[100,0],[100,100],[150,100],[300,100],[350,150],[150,150],[150,100],[100,100],[0,100],[0,0]]}
]
export function contract(index){
 const job=jobs[index]
 let step=0,left=job.limit
 return {
  job,get step(){return step},get left(){return left},get point(){return job.points[step]},
  advance(dt,p,model,wanted,report){
   if(left!==undefined&&(left-=dt)<=0)return 'Time up'
   if(index===1&&step===0&&model==='Comet')step++
   if(!model)return 'Get in a car'
   if(index===1&&model!=='Comet')return 'Take a Comet'
   const [x,z]=job.points[step]
   if(Math.hypot(p.x-x,p.z-z)>6)return ''
   if(index===2&&step===0){report();report();report()}
   if(index===2&&step===job.points.length-1&&wanted)return 'Lose the police'
   step++
   return step===job.points.length?'Paid':''
  }
 }
}
export function activities({S,group,box,blocked,blocks,vehicles,car,patrol,$,clearInput,land}){
 const route=roads(blocked),marker=group(S)
 const light=new MeshBasicMaterial({color:0xffdc27,side:DoubleSide})
 const ring=new Mesh(new RingGeometry(4.5,4.95,48),light)
 ring.rotation.x=-Math.PI/2;ring.position.y=.2;marker.add(ring)
 const arrow=group(marker)
 for(let i of [-1,1])box(arrow,light,i*.68,0,0,1.94,.39,.39).rotation.z=i*.67
 const panel=$('menu'),canvas=$('atlas'),ctx=canvas.getContext('2d')
 let active=null,dest=null,tree=null,path=[],message='',ttl=0,cash=0,done=[],turbo=false,elapsed=0
 try{
  const saved=JSON.parse(localStorage.getItem('bay-save'))
  if(saved){cash=saved.cash;done=saved.done;turbo=saved.turbo}
 }catch{}
 function save(){
  try{localStorage.setItem('bay-save',JSON.stringify({cash,done,turbo}))}catch{}
 }
 function toast(text){message=text;ttl=3.2}
 function earn(amount){cash+=amount;save();toast('+$'+amount)}
 function setGoal(point){
  dest=point;tree=point?route({x:point[0],z:point[1]}):null
  marker.visible=!!point;path=[]
  if(point)marker.position.set(point[0],0,point[1])
 }
 setGoal(null)
 function cancel(reason){
  if(active||dest)toast(reason)
  active=null;setGoal(null)
 }
 function updatePath(p){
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
 function draw(m){
  if(!dest)return
  m.save();m.beginPath()
  for(const [x,z] of path)m.lineTo(x,z)
  m.strokeStyle='#9137ee';m.lineWidth=3.2;m.lineJoin='round';m.stroke()
  m.beginPath();m.arc(...dest,5,0,7);m.fillStyle='#ffdc21';m.fill()
  m.lineWidth=1.5;m.strokeStyle='#2e1d45';m.stroke();m.restore()
 }
 let pos=car.position
 function atlas(){
  const m=ctx;m.save();m.scale(2,2);m.translate(52,170)
  land(m)
  draw(m)
  m.textAlign='center';m.font='bold 10px sans-serif'
  for(const [name,x,z] of [['OLD PORT',49,-77],['BARKSIDE',47,24],['MARKET',25,78],['WONDER PIER',174,-27],['STUDIOS',248,-75],['HEIGHTS',250,-124],['BAY BANK',275,25],['CUSTOMS',225,76],['DOCKS',279,125]]){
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
  $('list').replaceChildren()
  jobs.forEach((job,i)=>{
   const b=document.createElement('button')
   b.innerHTML='<strong>'+(done.includes(i)?'✓ ':'')+job.name+'<b>$'+job.reward+'</b></strong><small>'+job.brief+'</small>'
   b.onclick=()=>{
    active=contract(i);setGoal(active.point);ttl=0;updatePath(pos);toggle()
   }
   $('list').append(b)
  })
  $('upgrade').disabled=turbo||cash<400
  $('upgrade').textContent=turbo?'Turbo installed':'Turbo  $400'
  $('abort').hidden=!dest
  atlas();panel.showModal()
 }
 $('upgrade').onclick=()=>{if(!turbo&&cash>=400){turbo=true;cash-=400;save();toggle();toast('Turbo installed')}}
 $('abort').onclick=()=>{cancel('Free roam');toggle()}
 $('close').onclick=toggle
 $('map').onclick=toggle
 $('jobs').onclick=toggle
 canvas.onclick=e=>{
  const b=canvas.getBoundingClientRect()
  const x=(e.clientX-b.left)/b.width*420-52,z=(e.clientY-b.top)/b.height*340-170
  let best=Infinity,point
  for(let i=-16;i<=16;i+=2)for(let j=-16;j<=16;j+=2){
   const d=i*i+j*j
   if(d<best&&!blocked(x+i,z+j,1.6)){best=d;point=[x+i,z+j]}
  }
  if(point){active=null;setGoal(point);ttl=0;updatePath(pos);toggle()}
 }
 for(const button of document.querySelectorAll('#paint button')){
  button.onclick=()=>{vehicles.paint(Number(button.value));toggle();toast('Resprayed')}
  button.style.background='#'+Number(button.value).toString(16).padStart(6,'0')
 }
 function update(dt,p,drive,t){
  pos=p;ttl-=dt
  arrow.rotation.y=t*2;arrow.position.y=3.9+Math.sin(t*4)*.36
  let text=''
  if(active){
   const step=active.step
   const result=active.advance(dt,p,drive?vehicles.model.name:null,patrol.wanted,patrol.report)
   if(result==='Paid'){
    const {name,reward}=active.job,index=jobs.indexOf(active.job)
    if(!done.includes(index))done.push(index)
    earn(reward);cancel(name+'  +$'+reward)
   }else if(result==='Time up')cancel(result)
   else{
    if(step!==active.step)setGoal(active.point)
    text=(result||active.job.name)+'  '+(active.step+1)+'/'+active.job.points.length
    if(active.left!==undefined)text+=' · '+Math.ceil(active.left)+'s'
   }
  }else if(dest&&Math.hypot(p.x-dest[0],p.z-dest[1])<5)cancel('Arrived')
  if(dest){
   if((elapsed-=dt)<0||!path.length){elapsed=.22;updatePath(p)}
   text=(text||'Waypoint')+' · '+Math.round(Math.hypot(p.x-dest[0],p.z-dest[1]))+'m'
  }
  $('objective').textContent=ttl>0?message:text
  $('jobs').textContent='JOBS  ·  $'+cash
 }
 return {get paused(){return panel.open},get boost(){return turbo?1.27:1},update,draw,earn,cancel,toggle,toast}
}
