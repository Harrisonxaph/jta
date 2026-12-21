import {saves} from './persistence.js'
import {
 AddOperation, AdditiveBlending, BufferGeometry, CubeTexture, DataTexture,
 Float32BufferAttribute, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial,
 MeshPhongMaterial, PlaneGeometry, SRGBColorSpace, Vector3
} from 'three'

const {PI,sin,cos,abs,max,min,hypot,atan2}=Math
export const APEX=7,RUMBLE=8,MAMMOTH=9,SPECTRE=10
export const additions=[
 {name:'Apex',type:'Sports',color:0x1883ff,power:20,steer:1.21,grip:15,maxSpeed:36},
 {name:'Rumble',type:'Muscle',color:0xff662d,power:22,steer:.93,grip:6.4,maxSpeed:34},
 {name:'Mammoth',type:'Truck',color:0x8fba57,power:11,steer:.78,grip:17,maxSpeed:25},
 {name:'Spectre',type:'Supercar',color:0xe5ff25,power:26,steer:1.13,grip:13,maxSpeed:42}
]
export const showrooms=[
 [3.5,-36,0,APEX],[178,62,0,APEX],[3.5,42,0,RUMBLE],[232,62,0,RUMBLE],
 [280,62,0,MAMMOTH],[117,-228,0,MAMMOTH],[326,62,0,SPECTRE],[547,-70,0,SPECTRE]
]

// A small, shared sky and skyline cubemap keeps the paint glossy on mobile.
// Reflections follow the camera and car heading without rendering six extra views.
function skyline(){
 const size=64,faces=[]
 for(let face=0;face<6;face++){
  const pixels=new Uint8Array(size*size*4)
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   const u=(i+.5)/size*2-1,v=(j+.5)/size*2-1
   const h=(face===2?1:face===3?-1:-v)/hypot(u,v,1)
   const tower=Math.floor(i/6)+face*11
   const height=.06+.27*(.5+.5*sin(tower*41.67))
   let rgb
   if(h<-.075)rgb=[30,37,51]
   else if(h<height&&face!==2)rgb=i%6===0?[151,190,210]:[44,73,113]
   else if(h<height+.035)rgb=[255,246,203]
   else rgb=[225-h*145,242-h*85,255]
   pixels.set([...rgb,255],(j*size+i)*4)
  }
  faces.push(new DataTexture(pixels,size,size))
 }
 const map=new CubeTexture(faces)
 map.colorSpace=SRGBColorSpace
 map.needsUpdate=true
 return map
}
let environment
export function finish(color,glass=false){
 const material=new MeshPhongMaterial({
  color,envMap:environment??=skyline(),combine:AddOperation,reflectivity:glass?.36:.13,
  shininess:glass?105:78,specular:glass?0xcdefff:0x80858d
 })
 // Grazing angles catch more of the skyline than straight-on views.
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_fragment>',`
   float grazing = 1.0 - clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);
   specularStrength *= .74 + 1.84 * grazing * grazing;
   #include <envmap_fragment>
  `)
 }
 return material
}

// Sweep bevelled cross sections down the chassis. Sections are ordered nose
// to tail as [lengthwise position, half width, belt height, sill height].
function coachwork(parent,material,sections){
 const points=[],indices=[]
 for(const [z,w,h,y] of sections){
  const bevel=min(.12,(h-y)*.26)
  const edge=w-min(.1,w*.31)
  const ring=[[-edge,y],[edge,y],[w,y+bevel],[w,h-bevel],[edge,h],[-edge,h],[-w,h-bevel],[-w,y+bevel]]
  for(const [x,a] of ring)points.push(x,a,z)
 }
 const end=(sections.length-1)*8
 for(let j=0;j<end;j+=8)for(let i=0;i<8;i++){
  const a=j+i,b=j+(i+1)%8
  indices.push(a,b,a+8,b,b+8,a+8)
 }
 for(let i=1;i<7;i++)indices.push(0,i+1,i,end,end+i,end+i+1)
 const geo=new BufferGeometry()
 geo.setAttribute('position',new Float32BufferAttribute(points,3))
 geo.setIndex(indices)
 // Flat panels catch a different strip of skyline on each chamfer.
 const shell=geo.toNonIndexed()
 shell.computeVertexNormals()
 shell.setAttribute('uv',new Float32BufferAttribute(new Float32Array(shell.attributes.position.count*2),2))
 const o=new Mesh(shell,material.isMaterial?material:new MeshPhongMaterial({color:material}))
 o.castShadow=o.receiveShadow=true
 parent.add(o)
 return o
}
const steel=0xbacbd9,carbon=0x111927,tyre=0x131623,scarlet=0xff2032
export function buildMotor(g,k,paint,{group,box,cyl,white,sign,batch},active,glass,monster=false){
 const truck=k===MAMMOTH,muscle=k===RUMBLE,supercar=k===SPECTRE
 const nose=truck?1.29:muscle?1.01:supercar?.63:.76
 const belt=truck?1.27:muscle?1.07:supercar?.89:.96
 const rear=truck?1.3:muscle?1.09:supercar?.99:1.04
 const bottom=truck?.57:.31
 const tint=active?glass:0x153753
 const shell=group(g),detail=group(g)
 const hull=coachwork(shell,paint,[
  [-2.2,truck?.97:muscle?.95:.87,nose,bottom],[-1.95,1,nose+.045,bottom-.025],
  [-1.42,1.04,max(belt,nose),bottom],[-.73,.985,belt,bottom],
  [.44,.99,belt,bottom],[1.38,1.055,rear+.045,bottom],[1.93,1.03,rear,bottom],
  [2.2,.96,rear-.035,bottom+.03]
 ])
 hull.name='bodywork'
 const front=truck?-1.04:muscle?-.65:supercar?-1.19:-.93
 const roofFront=truck?-.77:muscle?-.19:supercar?-.36:-.24
 const roofBack=truck?.38:muscle?.69:supercar?.43:.62
 const end=truck?.48:muscle?1.29:supercar?1.11:1.3
 const height=truck?2.03:muscle?1.66:supercar?1.39:1.52
 const top=truck?.9:muscle?.83:.76
 const roofWidth=top*2
 const windows=coachwork(shell,tint,[
  [front,.9,belt+.02,belt-.075],[roofFront,top,height,belt-.06],
  [roofBack,top,height,belt-.06],[end,.89,rear+.02,belt-.07]
 ])
 const roof=box(shell,supercar?carbon:paint,0,height,(roofFront+roofBack)/2,roofWidth,.09,roofBack-roofFront+.1,.044)
 const face=truck?1.01:muscle?.77:supercar?.52:.61
 const lightY=rear-.21
 box(detail,carbon,0,bottom,-2.07,2.04,.105,.39)
 box(detail,carbon,0,bottom,2.05,2.04,.15,.37)
 box(detail,carbon,0,face,-2.208,1.72,truck?.47:muscle?.32:.19,.04)
 box(detail,carbon,0,lightY,2.21,1.77,.22,.035)
 box(detail,steel,0,truck?.745:.538,2.225,.57,.195,.035)
 if(active)sign(detail,'WOOF',0,truck?.745:.538,2.248,.53,.17,'#192537','#ffcc36')
 for(const i of [-1,1]){
  box(detail,carbon,i*.983,bottom+.064,.02,.13,.14,2.09)
  box(detail,steel,i*1.009,belt-.149,.24,.035,.049,.215)
  box(shell,paint,i*1.03,belt+.08,front+.23,.25,.119,.185,.045)
  box(detail,carbon,i*1.05,belt+.08,front+.33,.19,.083,.022)
  box(detail,carbon,i*(top+.01),(belt+height)/2,roofBack-.03,.062,height-belt,.093)
  cyl(detail,steel,i*.68,bottom-.045,2.15,.092,.27,.092,12).rotation.x=PI/2
  cyl(detail,tyre,i*.68,bottom-.045,2.29,.071,.02,.071,12).rotation.x=PI/2
  if(truck){
   // Open cargo bed, raised wheel arches, cab guards and roof lights.
   box(shell,paint,i*.95,1.43,1.32,.15,.31,1.72)
   box(detail,carbon,i*.946,1.59,1.32,.174,.051,1.76)
   box(detail,steel,i*.83,1.68,.69,.088,.71,.088)
   box(detail,steel,i*.83,1.79,.96,.081,.73,.078).rotation.x=-.82
   box(detail,white,i*.679,face,-2.24,.36,.31,.065)
   box(detail,scarlet,i*.845,1.24,2.24,.16,.55,.053)
   for(const j of [-1,1])box(detail,carbon,i*1.03,1.06,j*1.405,.18,.124,1.12,.052)
  }else if(muscle){
   for(const dx of [.48,.753]){
    cyl(detail,steel,i*dx,face,-2.245,.123,.06).rotation.x=PI/2
    cyl(detail,white,i*dx,face,-2.28,.092,.033).rotation.x=PI/2
   }
   for(let j=0;j<3;j++)box(detail,scarlet,i*(.53+.133*j),lightY,2.24,.084,.174,.039)
   box(detail,carbon,i*.286,1.075,-1.31,.24,.017,1.25).rotation.x=-.017
   box(detail,carbon,i*.286,1.12,1.64,.24,.015,.62).rotation.x=.074
   box(detail,carbon,i*1.002,.63,.06,.021,.13,1.91)
  }else{
   box(detail,white,i*.625,face,-2.232,.41,.073,.052).rotation.z=i*.13
   box(detail,white,i*.887,face+.085,-2.081,.081,.083,.39).rotation.x=-.31
   box(detail,carbon,i*.998,.663,.604,.078,.34,supercar?.63:.39).rotation.x=.3
   if(supercar){
    box(detail,scarlet,i*.573,lightY,2.239,.63,.067,.033).rotation.z=i*.093
    box(detail,scarlet,i*.83,lightY-.061,2.242,.091,.12,.036).rotation.z=i*.63
    box(detail,carbon,i*.765,1.06,1.37,.18,.22,1.04).rotation.x=.145
   }else for(const dx of [.51,.765]){
    cyl(detail,scarlet,i*dx,lightY,2.243,.103,.05).rotation.x=PI/2
    cyl(detail,carbon,i*dx,lightY,2.27,.058,.021).rotation.x=PI/2
   }
  }
 }
 if(truck){
  box(detail,carbon,0,1.352,1.28,1.77,.064,1.59)
  for(let j=-3;j<=3;j++)box(detail,0x394550,j*.23,1.396,1.31,.077,.036,1.61)
  box(shell,paint,0,1.425,2.12,1.91,.31,.15)
  box(detail,steel,0,.59,2.22,1.97,.16,.18)
  box(detail,steel,0,.64,-2.23,2.03,.2,.17)
  box(detail,steel,0,2.03,.69,1.75,.095,.095)
  for(let j=-2;j<=2;j++){
   box(detail,white,j*.289,2.127,.69,.203,.132,.15)
   box(detail,steel,j*.132,1,-2.245,.035,.45,.048)
  }
 }else if(muscle){
  box(detail,carbon,0,1.125,-1.27,.59,.19,.68,.043)
  box(detail,steel,0,1.14,-1.614,.42,.083,.021)
 }else{
  for(let i=0;i<(supercar?6:3);i++)box(detail,carbon,0,rear+.068-i*.006,1.39+.098*i,1.11,.032,.052)
  for(let j=-2;j<=2;j++)box(detail,carbon,j*.19,.296,2.13,.046,.19,.35)
 }
 if(active){
  batch?.(detail,true)
  // Group the fixed paint panels for a single reflective pass.
  const opaque=group(shell)
  for(const o of [...shell.children])if(o.material===paint)opaque.add(o)
  batch?.(opaque,true)
  for(const o of opaque.children)o.material=paint
 }else{
  for(const i of [-1,1])for(const j of [-1,1]){
   const r=monster?.74:truck?.53:.401
   for(const [diameter,x,w,c] of [[r,.954,.322,tyre],[r*.713,1.127,.025,steel],[r*.58,1.149,.028,carbon],[r*.285,1.16,.04,steel]]){
    cyl(detail,c,i*x,r,j*1.405,diameter,w,diameter,16).rotation.z=PI/2
   }
  }
 }
 return {front:[front,belt+.02,roofFront,height],back:[end,rear+.02,roofBack,height],rear,lightY,windows,roof}
}

// Keep a pristine copy per geometry so repairs and model swaps are reversible.
const original=new WeakMap()
export function dent(root,damage){
 const p=new Vector3()
 root.updateWorldMatrix(true,true)
 const inverse=root.matrixWorld.clone().invert()
 root.traverseVisible(o=>{
  if(!o.isMesh||o.userData.skipDamage)return
  const pos=o.geometry.attributes.position
  if(!damage&&!original.has(pos))return
  if(!original.has(pos))original.set(pos,pos.array.slice())
  pos.array.set(original.get(pos))
  if(damage){
   const local=inverse.clone().multiply(o.matrixWorld),back=local.clone().invert()
   for(let i=0;i<pos.count;i++){
    p.fromBufferAttribute(pos,i).applyMatrix4(local)
    const force=max(0,(abs(p.z)-1.29))*damage/100*(p.z<0?1:.69)
    if(!force)continue
    const ripple=sin(5*p.x+4*p.y)*.12
    p.z-=Math.sign(p.z)*force*(.39+ripple)
    p.y+=force*(.105*cos(6*p.x)-.087)
    p.x-=force*.13*(p.x+.4)
    p.applyMatrix4(back)
    pos.setXYZ(i,p.x,p.y,p.z)
   }
  }
  pos.needsUpdate=true
  o.geometry.computeVertexNormals()
  o.geometry.computeBoundingSphere()
 })
}
const cracks=new LineBasicMaterial({color:0xd3feff,transparent:true,opacity:.83})
export function fracture(parent,[z,y,top,high],x=.19){
 const points=[],dir=Math.sign(z-top)
 const point=(a,b)=>[x+a,y+(high-y)*(.5+b),z+(top-z)*(.5+b)+(dir||1)*.029]
 for(let i=0;i<12;i++){
  const t=i*2.399
  const middle=point(.091*cos(t),.112*sin(t))
  const end=point((.22+i%4*.084)*cos(t),(.35+i%2*.092)*sin(t))
  points.push(...point(0,0),...middle,...middle,...end,...middle,...point(.175*cos(t+.48),.19*sin(t+.48)))
 }
 const geo=new BufferGeometry()
 geo.setAttribute('position',new Float32BufferAttribute(points,3))
 const glass=new LineSegments(geo,cracks)
 parent.add(glass)
 return glass
}
const options={suspension:['Stock','Track','Lifted'],rims:['Stock','Gold','Black','White'],spoiler:['Stock','Lip','Wing'],glow:['Off','Ice','Pink','Lime']}
const colors={rims:[0,0xffbe34,0x24263a,0xf8f5ed],glow:[0,0x18ddff,0xff238b,0x84ff13]}
export function garage(){
 let saved={}
 try{
  const data=JSON.parse(saves.getItem('bay-motors'))
  if(data&&typeof data==='object'&&!Array.isArray(data))saved=data
 }catch{}
 function get(model){
  const values={}
  for(const key in options){
   const value=saved[model]?.[key]
   values[key]=Number.isInteger(value)&&options[key][value]?value:0
  }
  return values
 }
 return {
  get,
  labels(model){
   const config=get(model)
   for(const key in config)config[key]=options[key][config[key]]
   return config
  },
  change(model,key){
   if(!Object.hasOwn(options,key))return false
   const config=get(model)
   config[key]=(config[key]+1)%options[key].length
   saved[model]=config
   try{saves.setItem('bay-motors',JSON.stringify(saved))}catch{}
   return true
  }
 }
}
let fade
function glowMap(){
 const pixels=new Uint8Array(64*64*4)
 for(let i=0;i<64*64;i++){
  const side=abs(i%64-31.5)/32,end=abs(Math.floor(i/64)-31.5)/32
  const a=max(0,1-(side**3+end**3)**.58)
  pixels.set([255,255,255,Math.round(a*a*255)],i*4)
 }
 const map=new DataTexture(pixels,64,64)
 map.needsUpdate=true
 return map
}
export function accessories(g,config,k,{box,cyl,batch,group},hubs,rear){
 const truck=k===MAMMOTH
 const {rims,spoiler,glow}=config
 for(const hub of hubs){
  const wheel=hub.children[0]
  const prior=wheel.getObjectByName('alloy')
  if(prior){
   prior.traverse(o=>o.geometry?.dispose())
   prior.removeFromParent()
  }
  if(!rims)continue
  const part=group(wheel),i=Math.sign(hub.position.x)
  part.name='alloy'
  cyl(part,colors.rims[rims],i*.222,0,0,.309,.024,.309,24).rotation.z=PI/2
  cyl(part,0x121723,i*.241,0,0,.263,.018,.263,24).rotation.z=PI/2
  for(let j=0;j<3+rims;j++)box(part,colors.rims[rims],i*.26,0,0,.019,.059,.531).rotation.x=j*PI/(3+rims)
  cyl(part,steel,i*.28,0,0,.083,.031,.083,12).rotation.z=PI/2
  batch?.(part,true)
 }
 if(spoiler){
  const wing=group(g),base=truck?1.59:rear
  const h=base+(spoiler===1?.086:.446)
  for(const side of [-1,1]){
   if(spoiler===2){
    box(wing,carbon,side*.68,h-.222,1.973,.087,.444,.16).rotation.x=.16
    box(wing,carbon,side*1.009,h,1.969,.062,.209,.431)
   }
  }
  box(wing,carbon,0,h,spoiler===1?2.039:1.975,2,.116,spoiler===1?.195:.37).rotation.x=-.12
  batch?.(wing,true)
 }
 if(glow){
  const mat=new MeshBasicMaterial({map:fade??=glowMap(),blending:AdditiveBlending,transparent:true,depthWrite:false,color:colors.glow[glow]})
  const pool=new Mesh(new PlaneGeometry(5.3,7.3),mat)
  pool.name='underglow'
  pool.rotation.x=-PI/2
  pool.position.y=.146
  pool.userData.skipDamage=true
  pool.userData.disposable=true
  g.add(pool)
 }
}
export function jets(car){
 const jets=new Group()
 car.add(jets)
 const plume=new MeshBasicMaterial({color:0x299dff,transparent:true,opacity:.77,blending:AdditiveBlending,depthWrite:false})
 const center=new MeshBasicMaterial({color:0xdbffff,transparent:true,opacity:.95,depthWrite:false})
 for(const side of [-1,1]){
  const root=new Group()
  jets.add(root)
  for(const [size,material] of [[1,plume],[.54,center]]){
   const tip=coachwork(root,material,[[0,.13,.1,-.1],[.4,.102,.079,-.079],[1.29,.01,.012,-.012]])
   tip.scale.setScalar(size)
   tip.castShadow=tip.receiveShadow=false
  }
  root.position.x=side*.68
 }
 jets.visible=false
 return jets
}
export const streetRace={
 name:'Midnight Circuit',race:true,reward:1800,limit:45,
 brief:'Cross the Ocean Drive grid heading north. Beat both rivals through the checkpoints and back to the checkered line.',
 points:[[0,0],[0,-50],[0,-100],[50,-100],[100,-100],[150,-100],[200,-100],[200,-50],[200,0],[150,0],[100,0],[50,0],[0,0]]
}
const {points,limit}=streetRace
// Slow down before each turn. A rounded bend turns the steering through
// 90 degrees over 10 m, keeping both racing lines inside the roadway.
export function racingLine(progress,lane=0){
 const n=points.length-1
 const t=max(0,min(n,progress*n)),i=min(n-1,Math.floor(t)),dist=(t-i)*50
 const [a,b]=points[i],[c,d]=points[i+1]
 let dx=(c-a)/50,dz=(d-b)/50,x=a+dx*dist,z=b+dz*dist
 const j=dist<5?i:dist>45?i+1:0
 if(j>0&&j<n){
  const [cx,cz]=points[j]
  const [u,v]=points[j-1],[m,w]=points[j+1]
  const q=(dist<5?dist+5:dist-45)/10
  x=cx+((1-q)**2*(u-cx)+q*q*(m-cx))*.1
  z=cz+((1-q)**2*(v-cz)+q*q*(w-cz))*.1
  dx=((1-q)*(cx-u)+q*(m-cx))/50
  dz=((1-q)*(cz-v)+q*(w-cz))/50
 }
 const heading=atan2(-dx,-dz)
 return [x+cos(heading)*lane,z-sin(heading)*lane,heading]
}
export function rivals({S,car,group,box,cyl,batch,white,sign,hit,blocked}){
 const competitors=[],grid=group(S)
 grid.visible=false
 let rank='',lastTime=0
 // Read traffic both nearby and two car lengths ahead. Keep to the preferred
 // lane when possible and use hysteresis to avoid weaving between cars.
 function laneChoice(i,run,driver,preferred){
  let lowest=Infinity,chosen=preferred
  const other=competitors[1-i].position
  for(const lane of [preferred,0,-preferred,3.4,-3.4]){
   let cost=abs(lane-preferred)+abs(lane-driver.target)*.7
   for(const distance of [1,5,9]){
    const [x,z]=racingLine(run+distance/600,lane)
    if(blocked(x,z,1.14)){cost+=50;break}
    if(hit(x,z,1.09))cost+=10
    if(hypot(car.position.x-x,car.position.z-z)<2.45)cost+=12
    if(hypot(other.x-x,other.z-z)<2.22)cost+=9
   }
   if(cost<lowest){chosen=lane;lowest=cost}
  }
  return chosen
 }
 function setup(){
  for(let j=0;j<2;j++){
   const avatar=group(grid)
   avatar.name='race rival'
   buildMotor(avatar,j?RUMBLE:APEX,j?0xff8b1f:0xdb1998,{group,box,cyl,white,sign},false)
   for(const side of [-1,1])box(avatar,carbon,side*.65,1.27,1.89,.07,.44,.169)
   box(avatar,carbon,0,1.5,1.9,2.1,.086,.31)
   batch?.(avatar,true)
   sign(avatar,j?'NOVA':'ROXY',0,1.091,2.263,.8,.238,'white',j?'#bf4200':'#c40a79')
   const marker=group(avatar,0,2.51,0)
   for(const side of [-1,1])box(marker,j?0xffb62b:0xff33bc,.203*side,0,0,.59,.138,.138).rotation.z=side*.73
   competitors.push(avatar)
  }
  const line=group(grid)
  for(let i=-10;i<10;i++)for(let j=0;j<3;j++)box(line,(i+j)%2?white:carbon,i*.49+.245,.056,j*.49-.49,.49,.036,.49)
  // A second stripe along the finish approach, perpendicular to the grid.
  for(let i=-10;i<10;i++)for(let j=0;j<2;j++)box(line,(i+j)%2?white:carbon,5+j*.49,.056,i*.49+.245,.49,.036,.49)
  batch?.(line,true)
 }
 function race(seconds,step){
  grid.visible=seconds!=null
  if(!grid.visible){lastTime=0;return rank=''}
  if(!competitors.length)setup()
  const dt=max(0,min(.08,seconds-lastTime))
  lastTime=seconds
  const phase=min(1,max(0,seconds/limit))
  const p=car.position,n=points.length-1
  const [x,z]=points[min(step,n)]
  const progress=step?min(1,max(0,(step-min(1,hypot(x-p.x,z-p.z)/50))/n)):0
  let place=1
  for(const [i,rival] of competitors.entries()){
   // The leader accelerates out of every bend. Nova takes the lead on the
   // opening straight but has less grip on the two turns by the waterfront.
   const run=phase-(i?.057*phase-.026*sin(phase*PI*3):.007*sin(phase*PI*6))
   const driver=rival.userData,preferred=i?1.83:-1.83
   if(!seconds||driver.lane===undefined){
    driver.lane=driver.target=preferred
    driver.scan=0
   }
   if(seconds>0&&seconds>=driver.scan){
    driver.target=laneChoice(i,run,driver,preferred)
    driver.scan=seconds+.15
   }
   const steer=max(-1,min(1,(driver.target-driver.lane)*.91))
   driver.lane+=3.96*dt*steer
   const [a,b,h]=racingLine(run,driver.lane)
   rival.position.set(a,0,b)
   rival.rotation.y=h-steer*.23
   if(run>progress)place++
  }
  return rank=step?['','1st / 3','2nd / 3','3rd / 3'][place]:''
 }
 function drawRace(m){
  if(!grid.visible)return
  m.save()
  m.beginPath()
  for(const point of points)m.lineTo(...point)
  m.setLineDash([4,5]);m.strokeStyle='#ff34a8';m.lineWidth=1.45;m.stroke();m.setLineDash([])
  for(const [i,{position:p}] of competitors.entries()){
   m.fillStyle=i?'#ff9626':'#ff2998';m.beginPath();m.arc(p.x,p.z,3.5,0,7);m.fill()
   m.strokeStyle='#2c1835';m.lineWidth=1;m.stroke()
  }
  m.restore()
 }
 return {race,drawRace,get rank(){return rank}}
}
