export const shifts=[
 {duty:'police',name:'Hot pursuit',modelName:'Interceptor',reward:1650,limit:100,points:[[100,-75],[100,-50],[100,-75]],brief:'Stop in a car at Police HQ. Tail the red coupe for four seconds, then return to HQ.'},
 {duty:'medic',name:'Golden hour',modelName:'Ambulance',reward:1350,limit:90,points:[[50,25],[0,50],[100,0],[50,25]],brief:'Stop a car outside Bay Hospital. Collect two patients, then bring them back to hospital.'},
 {duty:'fire',name:'Port inferno',modelName:'Ridgeline',reward:1900,limit:110,points:[[200,100],[250,128],[300,121],[200,100]],brief:'Stop a car at the port depot. Park within 12 m of each blaze to aim the water cannon automatically.'}
]
export function pursuitPoint(t){
 const d=(t*10)%400
 if(d<100)return [98-d,-48]
 if(d<200)return [-2,d-148]
 if(d<300)return [d-202,52]
 return [98,352-d]
}
export function shift(job){
 let step=0,left=job.limit,hold=0,point=job.points[0]
 const chase=job.duty==='police',fire=job.duty==='fire'
 return {job,get step(){return step},get left(){return left},get point(){return point},get hold(){return hold},
  advance(dt,p,model,wanted,report,speed=0,offer,issue){
   if(wanted)return 'Shift revoked'
   if(step&&(left-=dt)<=0)return 'Time up'
   const last=step===job.points.length-1,tail=chase&&step===1
   const goal=tail?pursuitPoint(job.limit-left):point
   if(tail&&Math.hypot(goal[0]-point[0],goal[1]-point[1])>7)point=goal
   const driving=model&&model!=='Speedboat'&&model!=='Helicopter'
   if(step&&model!==job.modelName){
    hold=0
    return driving?'Shift revoked':'Return to '+job.modelName
   }
   if(!driving)return 'Bring a car'
   const near=Math.hypot(p.x-goal[0],p.z-goal[1])<(tail?14:step&&!last&&fire?12:5)
   const action=!step?'Clock in':last?'Return to base':tail?'Tail red coupe':fire?'Extinguish fire':'Load patient'
   if(!near||!tail&&Math.abs(speed)>1.5){
    hold=0
    return near?'Stop · '+action:action
   }
   if(!step){
    if(issue&&!issue(job.modelName))return 'Repair your vehicle'
   }else if(!last){
    hold+=dt
    const duration=tail?4:fire?3:2
    if(hold<duration)return action+' '+Math.floor(100*hold/duration)+'%'
   }
   hold=0
   point=job.points[++step]
   if(!point)return 'Paid'
   return step===job.points.length-1?'Return to base':chase?'Tail red coupe':fire?'Find the fire':'Reach patient'
  }}
}
export function scenes({S,group,box,ball,cyl,car,white,dark}){
 const suspect=group(S),fire=group(S),patient=group(S),spray=group(S)
 const cannon=group(S)
 cyl(cannon,dark,0,0,0,.24,.21)
 box(cannon,0xdb3238,0,.13,-.39,.24,.25,1.05,.05)
 box(cannon,white,0,.13,-.89,.3,.3,.16)
 const all=[suspect,fire,patient,spray,cannon]
 for(const o of all)o.visible=false
 box(suspect,0xf12e24,0,.7,0,2,.75,4.2,.15)
 box(suspect,0x20324c,0,1.26,.2,1.76,.66,2,.19)
 box(suspect,0xe2271b,0,1.62,.2,1.67,.1,1.7)
 for(const i of [-1,1]){
  for(const j of [-1,1])cyl(suspect,dark,i,.42,j*1.35,.41,.27).rotation.z=Math.PI/2
  box(suspect,0xffb400,i*.68,.78,2.1,.42,.18,.04)
  box(suspect,white,i*.34,1.68,.2,.17,.03,1.64)
 }
 box(patient,white,0,.55,0,.93,.14,2)
 box(patient,0x058c9e,0,.8,.2,.79,.38,1.56,.14)
 ball(patient,0xca8048,0,.83,-.65,.23)
 box(patient,white,0,1.87,0,1.14,1.14,.12,.08)
 for(const w of [.22,.88])box(patient,0xef3344,0,1.87,0,w,1.1-w,.16)
 box(fire,0x352a2b,0,.48,0,2,.9,2)
 const flames=[],drops=[]
 for(let i=0;i<12;i++){
  flames.push(cyl(fire,i%2?0xff5420:0xffbb1d,Math.cos(i*2.4)*.79,1,Math.sin(i*2.4)*.79,.58,1,.04,7))
  drops.push(ball(spray,0x65dcff,0,0,0,.16))
 }
 return (run,t)=>{
  for(const o of all)o.visible=false
  if(!run?.job.duty||!run.step||run.step>=run.job.points.length-1)return
  const [x,z]=run.point
  if(run.job.duty==='police'){
   const sec=run.job.limit-run.left,[a,b]=pursuitPoint(sec),[c,d]=pursuitPoint(sec+.1)
   suspect.visible=true;suspect.position.set(a,0,b);suspect.rotation.y=Math.atan2(a-c,b-d)
  }else if(run.job.duty==='medic'){
   patient.visible=true;patient.position.set(x,0,z)
  }else{
   fire.visible=true;fire.position.set(x,0,z)
   flames.forEach((f,i)=>{
    const h=(3+Math.sin(i*3+t*9))*(1-run.hold/3)
    f.scale.y=h;f.position.y=.6+h*.5
   })
   cannon.visible=true
   cannon.position.copy(car.position);cannon.position.y+=2.21
   cannon.rotation.y=Math.atan2(car.position.x-x,car.position.z-z)
   spray.visible=run.hold>0
   drops.forEach((drop,i)=>{
    const u=(i/12+t*1.7)%1
    drop.position.lerpVectors(cannon.position,fire.position,u);drop.position.y=2.34+5*u*(1-u)-1.4*u
   })
  }
 }
}
