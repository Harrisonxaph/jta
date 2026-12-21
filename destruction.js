import {MeshBasicMaterial,Vector3} from 'three'

export const sites=[
 ['Salt Market',-5.25,34],['North Press',44.75,-78],['Motor Row',194.75,71],
 ['Dock Fuel',244.75,120],['West Quay',344.75,16],['Crown Storage',444.75,-30],
 ['Neon Arcade',594.75,67],['East Cannery',744.75,72],['Palm Exchange',1044.75,70],
 ['Metro Radio',1144.75,-79],['Dust Works',1294.75,-76]
]
export const states=['Standing','Damaged','Burning','Collapsed','Scorched']
const {hypot,abs,min,max,sin,cos}=Math
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export function cityDamage(store,blast=()=>{}){
 let data=[]
 try{data=JSON.parse(store?.getItem('bay-damage'))||[]}catch{}
 const rows=sites.map(([name,x,z],i)=>[-1,0,1].map((n,j)=>{
  const prior=data[i]?.[j]
  return {x,z:z+n*5,i,j,name,state:states[prior?.state]?prior.state:0,age:Number(prior?.age)||0,water:0}
 }))
 const buildings=rows.flat()
 let dirty=false,clock=0
 function save(){
  try{store?.setItem('bay-damage',JSON.stringify(rows.map(row=>row.map(({state,age})=>({state,age})))))}catch{}
  dirty=false
 }
 function change(b,state){
  b.crew=0;b.spread=false;b.state=state;b.age=0;b.water=0;dirty=true
 }
 function ignite(b){
  if(b.state===2||b.state===3)return
  change(b,2)
 }
 function hit(b,hard){
  if(!b||b.state===3)return false
  if(b.state===2){if(hard)b.age=max(b.age,11);else b.age+=2}
  else if(hard||b.state===1)ignite(b)
  else change(b,1)
  save();return true
 }
 function explosion(p){
  for(const b of buildings)if(dist(p,b)<6.6)ignite(b)
  if(dirty)save()
 }
 function tick(dt,water){
  clock+=dt
  for(const b of buildings){
   if(b.state!==2)continue

   b.age+=dt
   b.water=b===water?b.water+dt:0
   if(b.water>=2.4){change(b,4);continue}
   if(!b.spread&&b.age>=5){
    b.spread=true
    for(const next of rows[b.i])if(abs(b.j-next.j)===1&&next.state!==4)ignite(next)
   }
   if(b.age>=12){
    change(b,3)
    blast(b)
   }
  }
  if(dirty||clock>=2&&buildings.some(b=>b.state===2)){save();clock=0}
 }
 function restore(i){
  for(const b of rows[i])change(b,0)
  save()
 }
 function suppress(b,dt){
  if(b.state!==2)return
  b.crew=(b.crew||0)+dt
  if(b.crew>=2.4){change(b,4);save()}
 }
 return {rows,buildings,restore,save,hit,tick,explosion,ignite,suppress}
}

export function destruction({S,group,box,cyl,ball,batch,sign,vehicles,patrol,jobs,rescue,car,music,store}){
 const dark=0x202235,cream=0xffebc3
 const palette=[0xff7240,0x149898,0x335778,0xb63839]
 const flame=new MeshBasicMaterial({color:0xff6923}),hot=new MeshBasicMaterial({color:0xffde61})
 const center=new Vector3()
 function blast(b){
  center.set(b.x,0,b.z)
  if(dist(center,hero)<75){flash.position.set(b.x,1.65,b.z);burst=.35}
  vehicles.blast(center)
  if(dist(center,hero)<70)music.note(90,.62,.35,'sawtooth',.09)
  if(hero.y<2&&dist(center,hero)<5){
   if(driving)vehicles.crash(13)
   else rescue.hurt(22)
  }
 }
 const state=cityDamage(store,blast)
 const {rows,buildings}=state
 const flash=ball(S,hot,0,0,0,1);flash.visible=false
 let burst=0
 let hero=car.position,driving=false,time=0,alarm=0
 const stream=group(S)
 const spray=Array.from({length:13},()=>ball(stream,0x86eeff,0,0,0,.135))
 stream.visible=false
 for(const b of buildings){
  const root=group(S,b.x,0,b.z),walls=group(root),roof=group(root),rubble=group(root)
  const h=b.j===1?4.3:2.74,color=palette[(b.i+b.j)%4]
  root.name=b.name;root.visible=false
  box(walls,color,0,h/2,0,2,h,3.98)
  box(walls,dark,1.016,1.43,0,.05,1.73,3.37)
  for(const z of [-1.6,-.58,.58,1.6])box(walls,cream,1.06,1.45,z,.07,1.85,.075)
  box(walls,cream,1.1,.56,0,.28,.13,3.68)
  if(b.j===1){
   for(const z of [-1,0,1])box(walls,0x2d3947,1.02,3.32,z,.08,.82,.77)
   for(const y of [.26,1.08])cyl(walls,0xdb3826,1.14,y,-1.34,.32,.49)
   cyl(walls,cream,1.14,.67,-1.34,.32,.34)
  }
  box(roof,dark,0,h+.09,0,2.52,.23,4.38)
  for(let i=0;i<8;i++)box(roof,i%2?color:cream,1.19,2.48,(i-3.5)*.49,.74,.12,.49).rotation.z=-.22
  for(const side of [-1,1])sign(roof,b.name.toUpperCase(),0,h-.54,side*2.02,1.96,.79,'white','#17263b',side>0?0:Math.PI)
  sign(roof,b.name.toUpperCase(),1.04,h-.43,0,3.76,.66,'white','#17263b',Math.PI/2)
  for(let k=0;k<11;k++){
   const fragment=box(rubble,k%3?0x4c4146:color,sin(k*15)*.86,.19,k*.37-1.86,.86,.37,.73)
   fragment.rotation.set(k*.4,k*.9,k*.26)
  }
  for(const g of [walls,roof,rubble])batch(g,true)
  const soot=box(root,0x302831,1.08,1.46,0,.06,1.77,3.42)
  const cracks=group(root)
  for(let k=0;k<4;k++)box(cracks,cream,1.13,1.24+k*.22,.41+.16*sin(k),.035,.035,.68).rotation.x=k%2?.68:-.72
  batch(cracks,true)
  Object.assign(b,{root,walls,roof,rubble,cracks,soot,fall:b.state===3?1:0})
 }
 // Reuse a small group of flame and smoke meshes for each active fire.
 function fireKit(root){
  const fire=group(root)
  for(let i=0;i<6;i++)cyl(fire,i%2?flame:hot,.74+cos(i*4)*.69,1.7,1.5*sin(i*4),.81,1,.05,6)
  for(let i=0;i<4;i++)ball(fire,0x574b51,0,0,0,1)
  return fire
 }
 function display(b,dt){
  const {root,roof,walls,rubble,soot,cracks}=b
  root.visible=dist(b,hero)<106
  const ruined=b.state===3
  b.fall=ruined?min(1,b.fall+dt*1.12):0
  if(!root.visible)return
  const u=b.fall*b.fall
  walls.visible=roof.visible=b.fall<1
  walls.scale.y=max(.01,1-u)
  roof.position.y=-u*(b.j===1?3.7:2.26);roof.rotation.z=-u*.49
  rubble.visible=ruined;rubble.scale.y=u
  cracks.visible=b.state===1;soot.visible=b.state===4||b.state===2
  if(b.state===2&&!b.fire)b.fire=fireKit(root)
  if(!b.fire)return
  b.fire.visible=b.state===2||ruined&&b.fall<1
  if(!b.fire.visible)return
  b.fire.children.forEach((g,i)=>{
   if(i<6){
    const h=(3.8+1.35*sin(time*11+i*7))*(1-b.water/2.5)*(1-u)
    g.scale.y=h;g.position.y=h*.5+.2
   }else{
    const t=(time*.49+i*.25)%1
    g.position.set(.66+t*t*2,t*7+2,sin(i*7));g.scale.setScalar((.7+sin(t*3))*(1-u))
   }
  })
 }
 function find(x,z,r){return buildings.find(b=>b.state!==3&&abs(x-b.x)<1.17+r&&abs(z-b.z)<2+r)}
 function shoot(x,z){return state.hit(find(x,z,.21),false)}
 function contact(x,z,speed){
  const collision=find(x,z,1.08)
  if(collision&&abs(speed)>3&&alarm<=0){
   alarm=.9
   state.hit(collision,abs(speed)>7)
   patrol.report();music.note(96,.3,.2,'sawtooth',.12)
  }
  return !!collision
 }
 function tick(dt,p,drive,speed){
  hero=p;driving=drive;time+=dt;alarm-=dt
  const stage=jobs.current?.job.stages?.[jobs.current.step]
  const target=stage?.[2]==='rescue'?rows[stage[5]][1]:null
  if(p.y<2&&target&&dist(target,p)<26&&target.state!==2&&target.state!==4&&target.state!==3)state.ignite(target)
  let water=null
  if(drive&&abs(speed)<1.6){
   if(target?.state===2&&dist(target,p)<12)water=target
   else if(vehicles.model.name==='Ridgeline')water=buildings.find(b=>b.state===2&&dist(b,p)<12)
  }
  state.tick(dt,water)
  burst=max(0,burst-dt);flash.visible=burst>0;flash.scale.setScalar(3.35*sin(Math.PI*burst/.35))
  stream.visible=water?.state===2
  if(stream.visible)spray.forEach((g,i)=>{
   const u=(i/13+time*1.2)%1
   g.position.set(p.x+(water.x-p.x)*u,1.47+u*(1-u)*7,p.z+(water.z-p.z)*u)
  })
  for(const b of buildings)display(b,dt)
 }
 function draw(m){
  for(const row of rows){
   const b=row[1],burn=row.some(v=>v.state===2)
   m.fillStyle=burn?'#ff3e10':row.some(v=>v.state===3)?'#55465c':'#d38824'
   m.fillRect(b.x-2,b.z-3,4,6)
  }
 }
 return {suppress:state.suppress,contact,tick,draw,shoot,rows,restore:state.restore,explosion:state.explosion,blocks:(x,z,r)=>!!find(x,z,r)}
}
