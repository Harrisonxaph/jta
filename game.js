import {saves} from './persistence.js'
import {ledger,progress} from './record.js'
import {fanfare} from './fanfare.js'
import {respray,nextPaint,washes} from './respray.js'
import {channel,afloat,freeTravel,buoyancy} from './roam.js'
import {walking,beach,elevation,tracks} from './walking.js'
import {spring,roadMist,stuntShot,wetLights} from './cinema.js'
import {responders} from './emergency.js'
import {axes} from './controls.js'
import {obstacles} from './spatial.js'
import {footprint} from './bumpers.js'
import {railway,railStops} from './railway.js'
import {marine} from './marine.js'
import {signals} from './signals.js'
import {streetLife} from './life.js'
import {empire} from './empire.js'
import {mobile} from './mobile.js'
import {dogStyle,weatherOptions} from './atmosphere.js'
import {beyond,regionalMap} from './beyond.js'
import {districtMap} from './districts.js'
import {response,stations} from './response.js'
import {interiors,venues} from './interiors.js'
import {boss} from './biscuit.js'
import {arsenal} from './arsenal.js'
import {streets} from './streets.js'
import {wrecks} from './wrecks.js'
import {downtown} from './downtown.js'
import {handle} from './handling.js'
import {ocean} from './ocean.js'
import {details,governor,stride,corners} from './visuals.js'
import {photography} from './photography.js'
import {barriers} from './barriers.js'
import {custody} from './custody.js'
import {machine} from './slots.js'
import {scenes} from './dispatch.js'
import {driveFX} from './drivefx.js'
import {dashboard} from './dashboard.js'
import {marina} from './boat.js'
import {airfield} from './runway.js'
import {airport,causeway} from './airport.js'
import {jumps,stunts} from './stunts.js'
import {soundtrack,stations as airwaves} from './audio.js'
import {balls,scent,words,fee,prize,perk,hunt} from './secrets.js'
import {newsroom} from './bulletin.js'
import {coast} from './coast.js'
import {activities} from './jobs.js'
import {cabShift,frenzies,frenzy,reward,boxes,wad,pickups} from './hustle.js'
import {chatter} from './chatter.js'
import {fleet,models} from './fleet.js'
import {island,outside,district} from './island.js'
import {police,roads} from './police.js'
import {bountyHunt,purse,wanted,rides} from './bounty.js'
import {traps,tiers,jackpot,grade,medal,cameras} from './traps.js'
import {carts,price as treatPrice,rest as treatRest,order,facing,half,hit as cartHit} from './treats.js'
import {site as lane,round as canRound,stands as canCount,spacing as canGap,seconds as canSeconds,tiers as canTiers,kinds as canKinds,medal as canMedal,grade as canGrade,standX,rowZ,inLane,settle} from './alley.js'
import {cabinet,purse as trophyPurse} from './awards.js'
import {board as errandBoard} from './errands.js'
import {sausageRun,pitches,footing,seconds as meatSeconds,heat as meatHeat} from './snatch.js'
import {ranks,kerbs,board,refusal,trip} from './hail.js'
import * as dashKit from './dash.js'
import {fit} from './fit.js'
import {combat} from './combat.js'
import {pedestrians} from "./people.js"
import {town} from './town.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const S=new T.Scene,C=new T.PerspectiveCamera(54,1,.04,460),R=new T.WebGLRenderer({antialias:true}),V=T.Vector3,P=Math.PI,{sin,cos,abs,min,max}=Math
document.body.append(R.domElement)
const touchDevice=matchMedia('(any-pointer:coarse)').matches
const pixelCap=touchDevice?1.15:1.6
let resolution=pixelCap,qualityMode='Balanced',tune=governor()
onresize=()=>{C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();R.setDrawingBufferSize(innerWidth,innerHeight,min(devicePixelRatio,resolution));R.domElement.style.width=innerWidth+"px";R.domElement.style.height=innerHeight+"px"};onresize()
S.fog=new T.FogExp2(0xffeed9,.009)
S.background=new T.Color(0x71d7ff)
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
let sun=new T.DirectionalLight(0xffebcc,2.25)
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28,near:1,far:115});sun.shadow.normalBias=.023
S.add(sun,sun.target,new T.HemisphereLight(0xfffaff,0xffdaca,1.74))
const white=0xfff7e6,dark=0x172233,black=0x191820,red=0xe51e21,gold=0xffbc17,tan=0xb25118,chrome=0xc6d4da,glass=0x175470
function add(g,o,x,y,z){g.add(o);o.position.set(x,y,z);return o}
function group(g,x=0,y=0,z=0){return add(g,new T.Group,x,y,z)}
let mats={}
function mesh(g,geo,c,x,y,z){
let o=add(g,new T.Mesh(geo,c.isMaterial?c:mats[c]??=new T.MeshPhongMaterial({color:c,shininess:45,specular:c===red?0x999999:0x151515})),x,y,z)
o.castShadow=o.receiveShadow=true;return o}
function box(g,c,x,y,z,w,h,d,r){return mesh(g,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z)}
function ball(g,c,x,y,z,w,h=w,d=w){
 const segments=w<.11?10:w<.23?14:20
 const o=mesh(g,new T.SphereGeometry(1,segments,Math.ceil(segments*.7)),c,x,y,z)
 o.scale.set(w,h,d);return o
}
function cyl(g,c,x,y,z,r,h,t=r,n=16){return mesh(g,new T.CylinderGeometry(t,r,h,n),c,x,y,z)}
function rod(g,c,a,b,r,t=r){let u=new V(...a),v=new V(...b),m=u.clone().lerp(v,.5),o=cyl(g,c,...m,r,u.distanceTo(v),t,8);o.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return o}
// Merge opaque painted geometry by vertex color, retaining textured signs,
// double-sided leaves and windows that light up at night.
const chunks=[]
const surfaces=new T.MeshPhongMaterial({vertexColors:true,shininess:30,specular:0x151515})
function batch(g,relative=false){
 g.updateWorldMatrix(true,true)
 const inverse=relative?g.matrixWorld.clone().invert():new T.Matrix4()
 const sets=new Map()
 g.traverse(o=>{
  if(!o.isMesh)return
  let material=o.material
  const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld))
  if(material.isMeshPhongMaterial&&!material.map&&material.side===T.FrontSide&&material!==mats[glass]){
   const colors=new Float32Array(geo.attributes.position.count*3)
   for(let i=0;i<colors.length;i+=3)material.color.toArray(colors,i)
   geo.setAttribute('color',new T.BufferAttribute(colors,3))
   material=surfaces
  }
  // Cull the world a few blocks at a time. Dynamic actors keep one local batch.
  const [x,y,z]=o.matrixWorld.elements.slice(12,15)
  const cell=relative?material.id:[material.id,Math.floor(x/48),Math.floor(z/48),y>31].join('/')
  if(!sets.has(cell))sets.set(cell,{material,geometry:[]})
  sets.get(cell).geometry.push(geo)
 })
 g.clear()
 for(const {material,geometry} of sets.values()){
  const combined=mergeGeometries(geometry)
  const piece=mesh(relative?g:S,combined,material,0,0,0)
  if(!relative){
   combined.computeBoundingBox()
   if(combined.boundingBox.max.y<.2||combined.boundingBox.min.y>29||material.map)piece.castShadow=false
   piece.matrixAutoUpdate=false
   chunks.push(piece)
  }
 }
}
let dog=group(S,1.85,0,1.4),body=group(dog),head=group(body,0,.84,-.43),legs=[]
ball(body,white,0,.54,0,.27,.3,.56)
ball(body,tan,.07,.63,.29,.213,.222,.24)
ball(body,white,0,.68,-.32,.26,.33,.23)
cyl(body,0x098ae0,0,.755,-.34,.283,.11)
ball(body,gold,0,.70,-.621,.072,.088,.022)
let tail=group(body,0,.62,.44)
rod(tail,white,[0,0,0],[0,.39,.2],.067,.037);ball(tail,white,0,.39,.2,.04)
for(let i of [-1,1])for(let j of [-1,1]){
let l=group(body,.15*i,.48,.335*j);legs.push(l)
ball(l,white,0,-.17,0,.103,.25,.117);ball(l,white,0,-.397,-.035,.112,.09,.157)}
const style=dogStyle({body,head,group,ball,box,rod,cyl,batch,white,tan,black,gold})
for(const part of [tail,...legs])batch(part,true)
let car=group(S),wheels=[],lights=[]
box(car,black,0,.37,0,1.85,.22,4.14,.1)
box(car,red,0,.676,0,2.04,.622,4.43,.22)
box(car,red,0,.905,-1.426,1.99,.28,1.54,.13)
box(car,red,0,.943,1.62,2.028,.29,1.15,.135)
box(car,dark,0,.99,.197,1.79,.124,1.94,.06)
box(car,chrome,0,.47,2.197,1.94,.107,.116,.048)
box(car,black,0,.68,-2.208,1.29,.251,.06,.03)
for(let i of [-1,1]){
for(let j of [-1,1]){
let hub=group(car,.945*i,.408,1.405*j),w=group(hub);wheels.push(w)
for(let [r,d,c] of [[.405,0,black],[.293,.155,chrome],[.244,.169,dark],[.103,.194,chrome]])cyl(w,c,i*d,0,0,r,d? .035:.31,r,36).rotation.z=P/2
for(let k=0;k<5;k++)box(w,chrome,i*.19,0,0,.027,.049,.491).rotation.x=k*P/5
batch(w,true)
}
box(car,white,i*.26,1.048,-1.47,.273,.01,1.285)
box(car,white,i*.26,1.09,1.62,.273,.012,.9)
box(car,white,i*1.022,.579,0,.01,.063,1.94)
box(car,chrome,i*1.028,.858,.46,.037,.045,.244,.017)
box(car,red,i*.956,.977,.229,.14,.151,1.82,.05)
box(car,0x632f23,i*.449,1.144,.65,.713,.659,.201,.096).rotation.x=.18
box(car,0xc57844,i*.449,1.49,.733,.466,.262,.206,.098)
rod(car,chrome,[i*.932,1,-.855],[i*.885,1.651,-.505],.039)
box(car,red,i*1.09,1.151,-.54,.287,.151,.184,.073)
box(car,chrome,i*1.09,1.151,-.45,.219,.098,.013)
for(let [r,c,z] of [[.201,chrome,-2.162],[.157,white,-2.197]])cyl(car,c,i*.758,.79,z,r,.067,r,32).rotation.x=P/2
box(car,dark,i*.68,.778,2.204,.56,.219,.055,.025)
for(let k=-1;k<=1;k++)lights.push(box(car,new T.MeshBasicMaterial({color:0xff3820}),i*.68+k*.165,.783,2.239,.138,.152,.025,.01))
}
box(car,chrome,0,1.65,-.505,1.84,.069,.084,.025)
box(car,new T.MeshPhongMaterial({color:0x87e5ff,transparent:true,opacity:.36}),0,1.33,-.683,1.78,.728,.022).rotation.x=.499
mesh(car,new T.TorusGeometry(.23,.026,8,32),black,-.44,1.238,-.25).rotation.x=.47
// Paint, wheel movement, windscreen and brake lights stay independent.
const detailing=group(car)
for(const part of [...car.children]){
 if(part.isMesh&&part.material.isMeshPhongMaterial&&!part.material.transparent&&part.material!==mats[red])detailing.add(part)
}
batch(detailing,true)
const signs=new Map()
function sign(g,s,x,y,z,w,h,c,b,angle=0){
const key=[s,c,b].join('|')
if(!signs.has(key)){
let a=document.createElement('canvas');a.width=512;a.height=128;let p=a.getContext('2d');p.fillStyle=b;p.fillRect(0,0,512,128);p.fillStyle=c;p.font='900 92px sans-serif';p.textAlign='center';p.fillText(s,256,98,480)
let map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace
signs.set(key,new T.MeshBasicMaterial({map}))
}
mesh(g,new T.PlaneGeometry(w,h),signs.get(key),x,y,z).rotation.y=angle}
sign(car,'WOOF',0,.714,2.227,.611,.241,'#122333','#ffcf33')
const footprints=[],pawTrail=tracks(S)
let G=group(S),blocks=[],posts=[],bones=[]
const sand=0xffd88b,stone=0xe6cfb2
box(G,0x535566,50,-.22,0,120,.44,230)
box(G,sand,-16,-.54,0,17,.6,230)
box(G,stone,-7,-.06,0,4,.34,230)
const sea=ocean(S)
let seed=121,rand=()=> (seed=seed*16807%2147483647)/2147483647
// Preserve the seeded town layout after replacing the original wave meshes.
for(let k=0;k<1100*4;k++)rand()
for(let z=-110;z<=110;z+=5){
box(G,white,0,.01,z,.129,.012,2.38)
for(let i of [-1,1])box(G,white,i*4.68,.01,z,.086,.01,5)
box(G,white,-5,.075,z,.24,.15,4.92)
}
function palm(x,z,h){
posts.push([x,z]);let g=group(G,x,0,z)
for(let k=0;k<9;k++)cyl(g,k%2?0xa35b35:0xb97844,.035*k,(k+.5)*h/9,0,.231-k*.013,h/9+.04,.22-k*.013,9)
for(let i=0;i<13;i++){
let a=group(g,.31,h,0);a.rotation.y=i*2.4
let pts=[],y=i%2?1.52:.58
for(let k=0;k<6;k++){
let u=k/5
for(let j of [-1,0,1])pts.push(3*u,y*4*u*(1-u)-u*u*(i%2?.15:1.35)-abs(j)*.19, j*(.04+sin(P*u)*.47))}
let geo=new T.BufferGeometry,idx=[]
for(let k=0;k<15;k++)if(k%3!==2)idx.push(k,k+1,k+3,k+3,k+1,k+4)
geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(idx);geo.computeVertexNormals()
geo.setAttribute("uv",new T.BufferAttribute(new Float32Array(36),2));mesh(a,geo,[0x16844c,0x66af2b,0x329839][i%3],0,0,0).material.side=T.DoubleSide}
}
for(let z=-105;z<=105;z+=15){
palm(-7.6,z-4,5+rand()*2)
if(z%45!==0)palm(6.6,z,6)
let x=-14-rand()*6
if(z)footprints.push([x,z,.09,.09])
cyl(G,white,x,1,z,.049,2.52)
cyl(G,z%2?0xff5842:gold,x,2.22,z,1.68,.68,.1,10)
box(G,white,x+1,-.216,z,1.18,.08,2.6)
}
const sails=[]
for(let z=-96;z<=96;z+=32){
const x=-32-rand()*17
let boat=group(G,z?x:-76,0,z)
sails.push([boat.position.x,z])
box(boat,white,0,-.153,0,1.85,.75,5.51,.35)
cyl(boat,dark,0,3,0,.045,7)
rod(boat,white,[0,.98,1],[0,6.52,0],1.22,.01,3)
rod(boat,z%3?gold:red,[0,1,-1.23],[0,5.63,0],1,.01,3)
}
for(let i=0;i<50;i++){
let a=i*2.4,r=sin(a)<0?407+rand()*50:266+rand()*50
// Leave a navigable channel between the offshore cliffs and the two islands.
let x=153+r*cos(a),z=r*sin(a)
if(x< -80)x=min(-251,x)
else if(x>350)x=max(1556,x)
else if(z>155)z=max(356,z)
else if(z< -300)z=min(-471,z)
cyl(G,0x538793,x,0,z,42,15+rand()*48,4,8)
let g=group(G,227+305*cos(a),32+rand()*25,203*sin(a))
for(let j=-1;j<=1;j++)mesh(g,new T.SphereGeometry(1,10,6),white,j*6,0,0).scale.set(8,j?2:4,6)
}
for(let z of [-82,79]){
cyl(G,0x998572,-24,.72,z,11,3,8,9)
for(let i=0;i<5;i++)cyl(G,i%2?red:white,-24,3.55+i*2.75,z,2.63-i*.21,2.77,2.42-i*.21)
cyl(G,dark,-24,16,z,2.2,.46);cyl(G,gold,-24,17,z,1.31,2);cyl(G,red,-24,18.75,z,2,1.6,.01)}
batch(G)
let names=['SURF CLUB','GELATO','CAFE','MARINA','PIZZA','PALMS'],colors=[0x52cec0,0xff937c,0xffcf73,0x87c9eb,0xffaf92,0xffe6ad]
town({footprints,G,box,cyl,ball,rod,group,sign,posts,blocks,palm,white,stone,dark,gold,glass,red,P,colors})
batch(G)
for(let x of [25,75])for(let z of [-75,-25,25,75]){
if(z!==-75&&!(x===25&&z===25))continue
blocks.push([x,z,17.25,17.25]);box(G,stone,x,.014,z,40,.22,40)
for(let i=0;i<4;i++)for(let j=0;j<4;j++){
if(i*j&&(i!==3&&j!==3))continue
let g=group(G,x+(i-1.5)*8.55,0,z+(j-1.5)*8.55)
g.rotation.y=i===0?-P/2:i===3?P/2:j===0?P:0
let n=Math.floor(rand()*6),h=7+3*Math.floor(rand()*3),c=colors[n],stripe=[0x009995,red,0x207599][n%3]
box(g,c,0,h/2,0,8.48,h,8.48)
for(let y of [3.8,h])box(g,white,0,y,0,8.74,.26,8.74)
box(g,0xb25233,0,h+.25,0,8.6,.28,8.6)
box(g,white,2,h+.72,1,1.52,1,1.45)
for(let k=-1;k<=1;k++){
for(let y=5.45;y<h;y+=3){
box(g,white,k*2.58,y,4.26,1.74,2.26,.19)
box(g,glass,k*2.58,y,4.37,1.49,1.96,.07)
box(g,white,k*2.58,y,4.43,.07,2,.07)
box(g,white,k*2.58,y-.99,4.57,1.96,.16,.66)}
box(g,glass,k*2.52,1.49,4.26,2.33,2.89,.072)
box(g,dark,k*2.52,.38,4.32,2.35,.49,.08)
box(g,white,k*2.52,2.43,4.32,2.35,.058,.07)
if(k===0){
 for(const i of [-1,1]){
  box(g,white,i*.86,1.44,4.34,.075,2.76,.08)
  box(g,chrome,i*.15,1.32,4.41,.054,.46,.085)
 }
 box(g,dark,0,1.42,4.34,.07,2.77,.07)
}else{
 for(const a of [-.25,.25])box(g,0x43768a,k*2.52+a,1.71,4.31,.16,1.32,.014).rotation.z=-.42
 box(g,white,k*2.52,.62,4.35,2.35,.1,.16)
}
}
for(let k=0;k<15;k++)box(g,k%2?white:stripe,(k-7)*.53,2.98,4.85,.534,.183,1.52).rotation.x=.29
sign(g,names[n],0,3.61,4.49,4,.8,'white','#173448')
}
batch(G)}
for(let x of [0,50,100])for(let z of [-100,-50,0,50,100]){
if(!x&&!z||x===100&&abs(z)===100)continue
let b=group(S,x,1.27,z);bones.push(b)
box(b,gold,0,0,0,1.3,.29,.26,.1)
for(let i of [-1,1])for(let j of [-1,1])ball(b,gold,.64*i,.142*j,0,.218)
batch(b,true);b.rotation.z=.38}
const fly=airport({G,S,box,cyl,ball,rod,group,batch,blocks,sign,white,red,dark,glass,gold,stone,palm,P})
const spin=island({S,G,box,ball,cyl,rod,group,sign,batch,blocks,palm,white,stone,dark,gold,glass,red,P,colors,rand})
downtown({G,box,cyl,sign,glass,blocks,white,dark,batch,palm})
const streamEast=beyond({G,box,cyl,rod,palm,sign,batch,blocks,white,dark,gold})
const updatePeople=pedestrians({batch,S,group,box,cyl,white,dark,colors,P,car})
let keys={},drive=false,v=0,slide=0,turn=0,cam=.52,orbit=.52,drag=false,help=false,time=0,steps=0,score=0,zoom=0
let $=id=>document.getElementById(id)
const pitch=spring(),roll=spring()
let landing=0
function reset(){const z=vehicles.spawn();car.position.set(1,0,z);car.rotation.set(0,0,0);if(drive){vehicles.seat();dog.rotation.y=0}else{dog.position.set(3.21,0,z+.68);dog.rotation.y=-1.85};cam=orbit=.52;turn=v=slide=landing=0;pitch(0,5);roll(0,5)}
function distance(){return dog.position.distanceTo(car.position)}
const occupied=obstacles(blocks,posts)
function blocked(x,z,r){return outside(x,z,r)||occupied(x,z,r)}
function spike(){
 if(!drive||tricks.flying)return
 v*=.34;slide=0;vehicles.crash(14)
 jobs.toast('Spike strip · Tyres hit')
}
const patrol=police({people:updatePeople,spike,S,car,box,sign,blocked,$,red,white,dark})
const music=soundtrack($)
const debris=wrecks({S,box,cyl,batch,note:music.note})
const vehicles=fleet({explode:debris.explode,batch,S,car,dog,box,ball,cyl,group,white,glass,dark,red,sign,blocked,pushBlocked:(x,z,r)=>driveHit(x,z,r)||ruins.blocks(x,z,r),report:patrol.report})
reset()
updatePeople.onCollision=patrol.report
const lighting=coast({style,batch,S,C,sun,sea,car,mats,glass,$,group,box,cyl,ball,patrol})
const arms=arsenal({S,group,box,batch,$,clearInput,note:music.note,blocked,onLoot:()=>jobs.notify('loot')})
updatePeople.onDrop=arms.drop
const panels=barriers({S,group,box,blocked,white,dark,note:music.note})
import {destruction} from './destruction.js'
import {family} from './dogfather.js'
const attacks=combat({arms,explode:boom,marks:()=>cans.state==='live'?canAim():chase.state==='hunt'?markList:noMarks,strike:(w,kind)=>w.alley?canStrike(w):strike(kind),shootVehicle:(x,z)=>ruins.shoot(x,z)||panels.shoot(x,z)||vehicles.shoot(x,z),note:music.note,report:patrol.report,S,C,dog,body,legs,car,people:updatePeople,blocked:(x,z,r)=>footBlocked(x,z,r)||ruins.blocks(x,z,r)||panels.blocks(x,z,r)||vehicles.hit(x,z,r),group,box,ball,$})
const jobs=activities({arms,dog,travel:(x,z,r)=>driveHit(x,z,r)||ruins.blocks(x,z,r),canSwap:()=>!air.active&&!boat.active&&(!drive||abs(v)<1&&!tricks.flying),aircraft:()=>air,boat:()=>boat,note:music.note,S,group,box,blocked,blocks,vehicles,car,patrol,$,clearInput,land})
const smoke=Array.from({length:6},()=>ball(car,new T.MeshBasicMaterial({color:0x555565,transparent:true,opacity:.35,depthWrite:false}),0,0,0,.1))
const fx=driveFX({S,car,vehicles,group,box,ball,dark,$})
const tricks=stunts({S,G,box,group,batch,car,jobs,music,$})
const air=airfield({S,dog,car,vehicles,group,box,cyl,ball,rod,sign,blocked,jobs,white,dark,gold})
const boat=marina({S,dog,car,vehicles,group,box,cyl,rod,sign,blocked,jobs,white,dark,gold,batch,sails})
const don=boss({S,group,box,ball,cyl,batch,sign,R,$,jobs,clearInput,patrol})
const sceneEvents=streets({S,people:updatePeople,patrol,vehicles,blocked,jobs,music,$})
const rescue=response({S,group,box,cyl,batch,sign,people:updatePeople,patrol,blocked,vehicles,jobs,arms,music,$,rep:()=>jobs.rep})
const cityStore=saves
setInterval(saves.retry,10000)
addEventListener("pagehide",saves.retry)
document.addEventListener("visibilitychange",saves.retry)
const stats=ledger(cityStore),stage=fanfare($,music.note)
addEventListener('pagehide',stats.save)
jobs.onMoney=amount=>stats.add(amount>0?'earned':'spent',abs(amount))
jobs.onResult=(kind,name,detail)=>{if(kind==='passed')news.report('job',{name});stage.show(kind,kind==='passed'?'JOB DONE':'JOB FAILED',name+' · '+detail+(kind==='failed'?touchDevice?' · Retry on the phone':' · J to retry':''))}
jobs.onAccept=job=>{endFares();failRush();endBounty();endCans();endMeat();endDash();stage.card(job.name,job.who?'Call from '+job.who:job.duty?'Dispatch shift':'New job')}
tricks.onJump=(metres,launch)=>{
 stats.add('jumps');stats.peak('jump',metres);rush?.add('air')
 if(metres>=24)news.report('stunt',{metres:Math.round(metres),place:hereName()})
 if(launch>=0&&stats.mark('ramps',launch)){
  jobs.earn(250)
  stage.show('bonus','STUNT JUMP',stats.count('ramps')+' of '+jumps.length+' ramps · +$250',2.4)
 }
}
tricks.onDrift=metres=>stats.peak('drift',metres)
const wash=respray({S,group,box,cyl,sign,batch,white,dark})
// Side hustles: cab fares, frenzy tokens, doughnut bribes and loose cash.
const loot=pickups({S,group,box,cyl,ball,batch}),talk=chatter({$,C})
// Fares never start or end inside a respray booth or on a frenzy token.
const cabStops=[],kerb=(a,b)=>!blocked(a,b,1.6)&&!afloat(a,b)&&!washes.some(w=>Math.hypot(w[0]-a,w[1]-b)<16)&&!frenzies.some(c=>Math.hypot(c.at[0]-a,c.at[1]-b)<14)
for(let a=0;a<=1350;a+=50)for(let b=-275;b<=125;b+=50)if(kerb(a,b))cabStops.push([a,b,0])
for(let a=25;a<=1325;a+=50)for(let b=-300;b<=150;b+=50)if(kerb(a,b))cabStops.push([a,b,1])
const cab=cabShift({stops:cabStops,reach:jobs.reach})
const rider=group(S)
box(rider,0x2f7de1,0,1.02,0,.5,.62,.3);box(rider,0xf0b98a,0,1.55,0,.36,.4,.36);box(rider,0x27344d,0,.38,0,.4,.74,.26);box(rider,0xffcd28,0,1.8,0,.4,.12,.4)
batch(rider,true);rider.visible=false
const wave=group(rider,.33,1.26,0)
box(wave,0xf0b98a,0,.3,0,.14,.6,.14)
let rush=null,riderLeft=0,chat=6,hintCool=0
const tokens=frenzies.map(c=>loot.place('token',c.at[0],c.at[1],{challenge:c,off:stats.has('frenzies',c.id)}))
for(const [x,z] of boxes)loot.place('donut',x,z)
const pill=document.createElement('div'),faresButton=document.createElement('button')
pill.id='hustle';$('alerts').append(pill)
faresButton.id='fares';faresButton.dataset.key='KeyB';faresButton.hidden=true;faresButton.textContent='FARES';$('pad').append(faresButton)
const inCab=()=>drive&&vehicles.model.name==='Cab'
const cabLabel=()=>cab.state==='ride'?'Drop off · '+placeName(cab.goal[0],cab.goal[1])+' · '+Math.ceil(cab.left)+'s':'Fare '+(cab.fares+1)+' · Pick up'
function placeRider(stop,seconds=Infinity){
 rider.position.set(stop[0]+(stop[2]?0:4.4),0,stop[1]+(stop[2]?4.4:0))
 rider.rotation.y=stop[2]?P:-P/2
 rider.visible=true;riderLeft=seconds
}
function endFares(reason){
 if(cab.state==='idle')return
 const {fares,total,best}=cab.stop()
 rider.visible=false;jobs.guide(null)
 stats.peak('fareStreak',best)
 if(fares>2)news.report('fares',{fares,total})
 if(fares)stage.show('passed','SHIFT OVER',fares+(fares===1?' fare':' fares')+' · $'+total,2.6)
 else if(reason)jobs.toast(reason)
}
function toggleFares(){
 if(cab.state!=='idle'){endFares('Off the clock');return}
 if(!inCab()){jobs.toast('Fares need a Cab');return}
 if(jobs.onJob||rush||chase.state!=='idle'||cans.state!=='idle'||meat.state!=='idle'){jobs.toast('Finish your current job first');return}
 if(!cab.start(car.position.x,car.position.z)){jobs.toast('No fares nearby');return}
 placeRider(cab.goal);jobs.guide(cab.goal,cabLabel)
 stage.card('Bay Cabs','Stop beside the passenger');music.note(660,.2,.12)
}
function failRush(){rush?.step(Infinity)}
function takePickup(item){
 if(item.type==='cash'){
  jobs.earn(item.value);stats.add('picked',item.value);music.note(880,.12,.1,'sine',1.4)
  return true
 }
 if(item.type==='donut'){
  if(!patrol.bribe()){
   if(hintCool<=0){hintCool=20;jobs.toast('Doughnut box · Worth one star when wanted')}
   return false
  }
  stats.add('bribes');item.rest=150;news.report('bribe',{place:hereName()})
  jobs.toast('Doughnuts for the desk · One star off');music.note(520,.25,.13,'sine',1.5)
  return true
 }
 const c=item.challenge
 if(rush||jobs.onJob||cab.state!=='idle'||chase.state!=='idle'||cans.state!=='idle'||meat.state!=='idle')return false
 if(!!c.foot===drive){
  if(hintCool<=0){hintCool=6;jobs.toast(c.name+(c.foot?' · Collect on foot':' · Collect in a vehicle'))}
  return false
 }
 rush=frenzy(c);item.rest=c.seconds+6
 if(c.kind==='wrecks'){arms.grant();arms.select(1)}
 stage.show('bonus',c.name.toUpperCase(),c.brief+' in '+c.seconds+' s',2.4)
 return true
}
function hustleTick(dt,elapsed,p){
 hintCool-=dt
 const cabbing=inCab()
 if(cab.state!=='idle'){
  if(!cabbing)endFares('Shift over · You left the cab')
  else{
   if(!jobs.guided)jobs.guide(cab.goal,cabLabel)
   const result=cab.step(dt,{x:p.x,z:p.z,speed:v,damage:vehicles.damaged})
   if(result?.event==='boarded'){
    rider.visible=false;jobs.guide(cab.goal,cabLabel)
    talk.react('fare',car.position,2.4,2.7);music.note(620,.2,.12,'sine',1.5)
   }else if(result?.event==='paid'){
    jobs.earn(result.amount);stats.add('fares');stats.add('fareCash',result.amount);stats.peak('fareStreak',result.streak)
    placeRider(result.at,2.5);talk.react(result.rough?'rough':'paid',rider.position,2.4,2.4)
    if(result.bonus)stage.show('bonus','FIVE IN A ROW','Fare streak · +$'+result.bonus,2.2)
    if(result.more)jobs.guide(cab.goal,cabLabel);else endFares()
   }else if(result?.event==='lost'){
    talk.react('lost',car.position,2.4,2.7);jobs.toast('Fare lost · Streak reset')
    if(result.more){placeRider(cab.goal);jobs.guide(cab.goal,cabLabel)}else endFares()
   }else if(result?.event==='none')endFares('No fares nearby')
  }
 }
 if(rider.visible){
  wave.rotation.z=-.4+sin(time*9)*.5
  if(riderLeft!==Infinity&&(riderLeft-=dt)<=0){
   if(cab.state==='seek'){placeRider(cab.goal);talk.react('hail',rider.position,2,2.4)}
   else rider.visible=false
  }
 }
 faresButton.hidden=!cabbing||jobs.onJob||!!rush
 const label=cab.state==='idle'?'FARES':'END'
 if(faresButton.textContent!==label){faresButton.textContent=label;faresButton.classList.toggle('active',label==='END')}
 if(rush){
  if(tricks.drifting)rush.add('drift',abs(v)*dt)
  if(drive&&abs(v)*3.6>=120)rush.add('speed',dt)
  const over=rush.step(dt),c=rush.challenge,text=rush.text
  if(pill.textContent!==text)pill.textContent=text
  if(over){
   const token=tokens.find(t=>t.challenge===c)
   if(over==='won'){
    const pay=reward(stats.count('frenzies'))
    stats.mark('frenzies',c.id);token.off=true;jobs.earn(pay);news.report('frenzy',{name:c.name,place:hereName()})
    stage.show('passed','FRENZY DONE',c.name+' · +$'+pay+' · '+stats.count('frenzies')+' of '+frenzies.length,2.8)
    if(stats.count('frenzies')===frenzies.length){jobs.earn(2000);stage.show('bonus','TOP DOG','Every frenzy beaten · +$2000',3)}
   }else{
    token.rest=20
    stage.show('failed','FRENZY OVER',c.name+' · '+Math.floor(rush.count)+' of '+c.goal+(c.unit?' '+c.unit:''),2.4)
   }
   rush=null;pill.textContent=''
  }
 }
 $('ui').classList.toggle('hustling',!!rush||chase.state==='hunt'||cans.state==='live'||meat.state==='run'||dashOn>=0)
 loot.tick(dt,time,p,drive?2.7:1.5,takePickup)
 talk.tick(elapsed)
 if((chat-=dt)<=0){
  chat=4+Math.random()*7
  if(!boat.active&&(!drive||abs(v)<9)){
   let who=null,best=drive?81:49
   for(const w of updatePeople.crowd){
    if(w.down||w.defeated||w.inside||w.retired||!w.root.visible)continue
    const d=w.root.position.distanceToSquared(p)
    if(d<best){best=d;who=w}
   }
   if(who)talk.react(who.role||who.weapon===3?(patrol.wanted?'police':''):who.rival?'':patrol.wanted?'panic':drive?'driver':'greet',who.root.position)
  }
 }
}
const hustles={menu({item,label,route,close}){
 label('Bay Cabs · Drive any Cab, then tap FARES or press B')
 if(cab.state!=='idle')item('■','End cab shift',cab.fares+' fares · $'+cab.total,()=>{close();endFares('Off the clock')})
 else if(inCab())item('▶','Start cab fares','Pick up, drop off and beat the meter',()=>{close();toggleFares()})
 else item('➤','Find a cab','Waypoint to the nearest Cab',()=>{
  const q=vehicles.locate('Cab')
  if(q)route([q.x,q.z]);else $('phoneMsg').textContent='No cabs nearby'
 },'GPS')
 const claimed=stats.get('bounties')
 label('Bounty board · '+claimed+' claimed · Ram, shoot or blast the red car')
 if(chase.state==='hunt')item('■','Drop bounty',chase.mark.name+' · '+Math.ceil(chase.left)+' s left',()=>{close();endBounty('Bounty dropped')})
 else item('◎','Take a bounty',wanted[claimed%wanted.length]+' · Red '+rides[claimed%rides.length],()=>{
  const problem=startBounty()
  if(problem)$('phoneMsg').textContent=problem;else close()
 },'$'+purse(claimed))
 const golds=stats.count('golds')
 label('Speed traps · '+golds+' of '+traps.length+' gold · '+tiers.map(t=>t.name+' '+t.kmh).join(', ')+' km/h')
 {
  const q=drive?car.position:dog.position,open=traps.filter(t=>!stats.has('golds',t.id))
  const near=(open.length?open:traps).reduce((a,b)=>Math.hypot(a.at[0]-q.x,a.at[1]-q.z)<=Math.hypot(b.at[0]-q.x,b.at[1]-q.z)?a:b)
  item('➤',open.length?'Nearest open trap':'Nearest speed trap',near.name+' · '+(trapBest(near)?'Best '+trapBest(near)+' km/h'+(medal(trapBest(near))?' · '+medal(trapBest(near)):''):'No pass yet'),()=>route(near.at),'GPS')
 }
 const runs=stats.get('sausageRuns')
 label('Sausage runs · '+runs+' delivered · PUNCH a butcher’s stall, then run')
 if(meat.state==='run')item('■','Drop the sausages','$'+meat.pay+' · '+Math.ceil(meat.left)+' s left',()=>{close();endMeat('Sausages dropped')})
 else item('➤','Nearest butcher','Red dots on the radar · The police are called at once',()=>{
  const q=drive?car.position:dog.position
  route(butchers.reduce((a,b)=>Math.hypot(b.x-q.x,b.z-q.z)<Math.hypot(a.x-q.x,a.z-q.z)?b:a).door)
 },'GPS')
 const casino=venues.find(v=>v.kind==='casino')
 label('Lucky Bone slots · '+stats.get('spins')+' spins · Biggest win $'+stats.get('slotBest'))
 item('➤',casino.name,'Slots along the back wall · One free spin a day',()=>route([casino.x,casino.z]),fruit.free?'Free spin':'GPS')
 const canBest=stats.get('canBest')
 label('Tin Can Alley · Best '+canBest+(canMedal(canBest)?' · '+canMedal(canBest):'')+' · '+canTiers.map(t=>t.name+' '+t.score).join(', '))
 item('➤','Tin Can Alley','Sunset Commons · Step on the pad, shoot cans, spare the duck',()=>route(canPad),'GPS')
 label('Dog Dash · '+stats.count('dashMedals')+' of '+dashKit.courses.length*dashKit.tiers.length+' medals · Step on a paw pad, then sprint the gates on foot')
 if(dashOn>=0)item('■','Stop the dash',dashRuns[dashOn].course.name+' · '+dashRuns[dashOn].time.toFixed(1)+' s',()=>{close();endDash('Dog Dash · Run abandoned')})
 for(const c of dashKit.courses){
  const best=dashBest(c),top=dashTop(c)
  item(top==='Gold'?'★':'➤',c.name,c.place+' · '+(best?'Best '+best.toFixed(1)+' s · ':'')+'Gold '+dashKit.par(c,dashKit.tiers.length-1).toFixed(1)+' s',()=>route(c.points[0]),top||'GPS')
 }
 const beaten=stats.count('frenzies')
 label('Frenzies · '+beaten+' of '+frenzies.length+' beaten'+(beaten<frenzies.length?' · Next pays $'+reward(beaten):''))
 for(const c of frenzies){
  const done=stats.has('frenzies',c.id)
  item(done?'✓':'!',c.name,c.brief+' in '+c.seconds+' s · '+(c.foot?'On foot':'By vehicle'),()=>route(c.at),done?'Done':'GPS')
 }
 const fetched=stats.count('balls')
 label('Lost balls · '+fetched+' of '+balls.length+' found · $'+fee+' each, more every fifth')
 if(fetched<balls.length)item('◔','Ask your nose','Names the district of the nearest lost ball',()=>{
  const q=drive?car.position:dog.position,ball=lost.nearest(q.x,q.z)
  $('phoneMsg').textContent=ball.distance<46?'Very close. Follow the scent':'Your nose points to '+placeName(ball.x,ball.z)
 },'Sniff')
 label('A doughnut box takes one star off. Loose cash falls from anyone you bowl over.')
 item('◍','Nearest doughnut box','Pink dots on the radar',()=>{
  const q=drive?car.position:dog.position
  route(boxes.reduce((a,b)=>Math.hypot(b[0]-q.x,b[1]-q.z)<Math.hypot(a[0]-q.x,a[1]-q.z)?b:a))
 },'GPS')
}}
// Lost tennis balls, the nose that finds them and Bay News.
const lost=hunt({S,group,ball,batch,found:i=>stats.has('balls',i)}),news=newsroom()
const nose=document.createElement('span')
nose.id='sniff';nose.hidden=true;$('vitals').append(nose)
let smell=0,blasts=0,blastClock=0,rankClock=3
const hereName=()=>{const q=drive?car.position:dog.position;return placeName(q.x,q.z)}
function takeBall(item){
 if(!stats.mark('balls',item.index))return
 const count=stats.count('balls'),bonus=prize(count),extra=perk(count)
 jobs.earn(fee+bonus);music.note(700,.16,.13,'sine',1.5)
 if(extra==='kit'){arms.grant();rescue.heal()}
 if(count===balls.length)stage.show('passed','BEST IN SHOW','Every lost ball found · +$'+(fee+bonus),3.4)
 else if(bonus)stage.show('bonus','GOOD FETCH',count+' of '+balls.length+' balls · +$'+(fee+bonus)+(extra?' · Full kit':''),2.8)
 else stage.card('Lost ball',count+' of '+balls.length+' · +$'+fee)
 if(bonus)news.report('balls',{count})
}
function noseTick(dt,p){
 const near=lost.tick(time,p,drive?2.6:1.45,takeBall),level=scent(near)
 if(level!==smell){
  if(level>smell)music.note(420+level*160,.09,.07,'sine',1.3)
  smell=level;nose.hidden=!level;nose.dataset.level=level;nose.textContent=words[level]
 }
 if((blastClock-=dt)<=0)blasts=0
 if((rankClock-=dt)<=0){
  rankClock=4
  trophyTick();errandTick()
  const rank=stats.rating(jobs.rep)
  if(stats.peak('rank',rank.index)&&!stage.busy)stage.card(rank.title,'Criminal rating up · '+rank.points+' points',4)
 }
 const line=news.tick(dt,stage.busy||!!rush||jobs.onJob)
 if(line){stage.card('Bay News',line,5.5);music.note(880,.08,.06,'square');music.note(1175,.12,.05,'square')}
}
music.onTune=(name,blurb)=>stage.card('♫ '+name,blurb,3)
const radio={dial:music.dial,blurb:i=>i>1?airwaves[i-2].blurb:i?'Effects only':'Sound off',get mode(){return music.mode},tune:music.tune}
const ruins=destruction({S,group,box,cyl,ball,batch,sign,vehicles,patrol,jobs,rescue,car,music,store:cityStore})
const crews=responders({S,group,box,ball,vehicles,people:updatePeople,ruins,jobs,blocked,music})
const sagaUI=family({jobs,city:ruins,store:cityStore,$,clearInput,car,dog})
// Speed traps: a gantry over each long straight clocks every car that passes under it.
const trapKey=id=>'trap-'+id,trapBest=t=>stats.get(trapKey(t.id))
const lens=cameras({best:id=>stats.get(trapKey(id))})
for(const t of traps){
 const [x,z]=t.at,g=group(S,x,0,z),reach=[-1,1].map(s=>{let d=4;while(d<12.5&&!blocked(t.axis?x+s*d:x,t.axis?z:z+s*d,.5))d+=.25;return s*(d+.3)})
 const span=reach[1]-reach[0],mid=(reach[0]+reach[1])/2,across=(u,y,w,h,d,c)=>t.axis?box(g,c,u,y,0,w,h,d):box(g,c,0,y,u,d,h,w)
 for(const u of reach){across(u,2.9,.36,5.8,.36,dark);across(u,.25,.7,.5,.7,0xffd23c)}
 across(mid,5.95,span+.5,.34,.44,dark)
 // Painted lines on the road show where the camera reads.
 across(mid,.035,span-.6,.03,.55,0xffd23c);across(mid,.035,span-.6,.03,.16,0x15181f)
 const stripes=Math.max(4,Math.round(span/1.6))
 for(let i=0;i<stripes;i++)across(reach[0]+(i+.5)*span/stripes,5.5,span/stripes,.5,.3,i%2?0x15181f:0xffd23c)
 for(const u of [mid-span/4,mid+span/4]){across(u,5.05,.5,.36,.9,0xf4f6fa);across(u,5.05,.22,.22,.96,0x15181f)}
 batch(g,true)
 t.g=g
}
let hornCool=0
function trapTick(dt,p){
 hornCool-=dt
 for(const t of traps)t.g.visible=(t.at[0]-p.x)**2+(t.at[1]-p.z)**2<260*260
 const e=drive?lens.step(dt,p.x,p.z,abs(v)*3.6):null
 if(!e)return
 const {trap,kmh,pay}=e
 if(e.record)stats.peak(trapKey(trap.id),kmh)
 stats.peak('trapBest',kmh)
 if(!e.grade){stage.card('Speed trap · '+kmh+' km/h','Too slow · '+tiers[0].name+' starts at '+tiers[0].kmh+' km/h',2.4);return}
 stats.add('snaps');music.note(1500,.05,.12,'square',1);music.note(1100,.09,.1,'square',1)
 if(!reduceMotion){const f=$('flash');f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}
 if(pay)jobs.earn(pay)
 const next=tiers[e.grade]
 stage.card('Speed trap · '+kmh+' km/h',medal(kmh)+(pay?' · +$'+pay:e.record?' · New best':'')+(next?' · '+next.name+' at '+next.kmh:''),2.8)
 if(e.grade===tiers.length&&stats.mark('golds',trap.id)){
  news.report('trap',{place:trap.name,speed:kmh})
  if(stats.count('golds')===traps.length){jobs.earn(jackpot);stage.show('bonus','SPEED DEMON','Gold at every speed trap · +$'+jackpot,3)}
 }
}
function drawTraps(m){
 for(const t of traps){
  const [x,z]=t.at
  m.fillStyle=stats.has('golds',t.id)?'#8d97a8':'#ffd23c';m.strokeStyle='#15181f';m.lineWidth=1
  m.fillRect(x-2.6,z-2.6,5.2,5.2);m.strokeRect(x-2.6,z-2.6,5.2,5.2)
 }
}
// A horn clears the pavement ahead: nearby pedestrians run for it.
function honk(){
 if(!drive||boat.active||air.active||hornCool>0)return
 hornCool=.5
 const pitch=vehicles.rider?1.6:1
 music.note(392*pitch,.32,.15,'square',1);music.note(494*pitch,.32,.12,'square',1)
 stats.add('honks');updatePeople.scatter(car.position)
 let who=null,best=16*16
 for(const w of updatePeople.crowd){
  if(w.down||w.defeated||w.inside||w.role||w.weapon||w.rival||!w.root.visible)continue
  const d=w.root.position.distanceToSquared(car.position)
  if(d<best){best=d;who=w}
 }
 if(who)talk.react('honk',who.root.position)
}
// Treat carts: walk up hungry with a few dollars and the health bar fills.
const cartModel=group(S)
box(cartModel,0xfff4e2,0,.78,0,1.6,.72,.9,.06)
box(cartModel,0xff5f9e,0,1.17,0,1.68,.08,.98,.03)
box(cartModel,0xffe14d,0,.8,.46,.62,.2,.04)
for(const i of [-1,1]){
 box(cartModel,dark,i*.52,.3,.47,.5,.5,.1,.24)
 box(cartModel,dark,i*.52,.3,-.47,.5,.5,.1,.24)
 box(cartModel,white,i*.74,1.72,0,.06,1.06,.06)
}
for(let i=0;i<5;i++)box(cartModel,i%2?0xffffff:0xff5f9e,-.68+i*.34,2.28,0,.34,.1,1.2)
box(cartModel,0xd9964a,0,1.3,-.2,.34,.16,.24,.06);box(cartModel,0xc98a45,.42,1.28,.12,.3,.12,.22,.05);box(cartModel,0xe8b06a,-.42,1.28,.1,.26,.12,.26,.05)
batch(cartModel,true);S.remove(cartModel)
const stalls=carts.map(([x,z])=>{
 const turned=facing(x,z,(a,b)=>!blocked(a,b,.3)),[w,d]=half(turned),g=cartModel.clone()
 g.position.set(x,0,z);g.rotation.y=turned?P/2:0;S.add(g)
 return {x,z,w,d,g}
})
let treatWait=0,treatHint=0,treatWhy=''
function treatTick(dt,p){
 treatWait-=dt;treatHint-=dt
 for(const s of stalls)s.g.visible=(s.x-p.x)**2+(s.z-p.z)**2<170*170
 if(drive||treatWait>0)return
 const stall=stalls.find(s=>abs(s.x-p.x)<s.w+1.5&&abs(s.z-p.z)<s.d+1.5)
 if(!stall)return
 const why=order(rescue.health,jobs.cash)
 if(why){
  if(why!=='out'&&(treatHint<=0||why!==treatWhy)){treatHint=14;treatWhy=why;jobs.toast(why==='full'?'Treat cart · Come back hungry':'Treat cart · A treat costs $'+treatPrice)}
  return
 }
 jobs.spend(treatPrice);rescue.feed();stats.add('treats');treatWait=treatRest
 jobs.toast('Treat · −$'+treatPrice+' · Health full');music.note(660,.16,.12,'sine',1.4);music.note(880,.2,.1,'sine',1.4)
 talk.react('treat',stall.g.position,2.6,2.4)
}
function drawStalls(m){
 for(const {x,z} of stalls){
  m.fillStyle='#ff5f9e';m.beginPath();m.arc(x,z,2.6,0,7);m.fill()
  m.strokeStyle='white';m.lineWidth=1;m.stroke()
 }
}
// Bounty hunts: a marked car flees along the roads until it is wrecked or the clock runs out.
const fleeField=roads(blocked)
function fleeRoute(from,to){
 const cells=fleeField({x:to[0],z:to[1]})
 let start=null,best=100
 for(const n of cells){const d=(n.x-from[0])**2+(n.z-from[1])**2;if(d<best){best=d;start=n}}
 if(!start)return null
 const points=[]
 for(let n=start,k=0;n;n=n.next,k++)if(k%3===2||!n.next)points.push([n.x,n.z])
 return points
}
const chase=bountyHunt({stops:cabStops,route:fleeRoute})
const markRoot=group(S),markCars=new Map(),markList=[{root:markRoot,vehicle:true}],noMarks=[],wreckSpot=new V()
const beacon=new T.Mesh(new T.ConeGeometry(.6,1.2,4),new T.MeshBasicMaterial({color:0xff3b3b}))
beacon.rotation.x=P;markRoot.add(beacon);markRoot.visible=false
let markCar=null,ramCool=0,guideClock=0
function clearMark(){markRoot.visible=false;jobs.guide(null);pill.textContent=''}
function strike(kind){
 const result=chase.hit(kind)
 if(!result)return
 music.note(210,.16,.14,'square',.5)
 if(result.event!=='wrecked')return
 clearMark()
 wreckSpot.set(result.x,0,result.z);debris.explode(wreckSpot,result.heading,false)
 jobs.earn(result.pay);stats.add('bounties')
 stage.show('passed','BOUNTY CLAIMED',result.name+' · +$'+result.pay,2.8)
 news.report('bounty',{name:result.name,place:placeName(result.x,result.z)})
}
// Returns a reason when a hunt cannot start.
function startBounty(){
 if(chase.state!=='idle')return 'A bounty is already running'
 if(jobs.onJob||rush||cab.state!=='idle'||cans.state!=='idle'||meat.state!=='idle')return 'Finish your current job first'
 if(air.active||boat.active||rooms.active||rail.active||tricks.flying)return 'Try again on the street'
 const q=drive?car.position:dog.position
 if(!chase.start(q.x,q.z,stats.get('bounties')))return 'No marks nearby'
 const m=chase.mark
 if(markCar)markRoot.remove(markCar)
 markCar=markCars.get(m.ride)
 if(!markCar)markCars.set(m.ride,markCar=vehicles.display(models.find(k=>k.name===m.ride),0x8a1423))
 markRoot.add(markCar);markRoot.position.set(m.x,0,m.z);markRoot.visible=true
 guideClock=ramCool=0
 stage.show('bonus','BOUNTY',m.name+' · Red '+m.ride+' · $'+m.pay,2.6)
 return ''
}
function endBounty(reason){
 if(!chase.stop())return
 clearMark()
 if(reason)jobs.toast(reason)
}
function bountyTick(dt,p){
 if(chase.state!=='hunt')return
 ramCool-=dt
 const result=chase.step(dt,p)
 if(result){
  clearMark()
  stage.show('failed','GOT AWAY',result.name+' slipped the net',2.6)
  return
 }
 const m=chase.mark
 markRoot.position.set(m.x,0,m.z);markRoot.rotation.y=m.heading
 beacon.position.y=3.5+.25*sin(time*5);beacon.rotation.y=time*2
 if((guideClock-=dt)<=0){guideClock=1.5;jobs.guide([m.x,m.z],()=>'Chase the red '+m.ride)}
 // A ram counts when the hunter arrives fast enough to dent it.
 if(drive&&ramCool<=0&&abs(v)>7&&chase.near(p.x,p.z,3.2)){ramCool=.9;v*=-.35;strike('ram')}
 if(chase.state==='hunt'&&pill.textContent!==chase.text)pill.textContent=chase.text
}
function drawMark(m){
 if(chase.state!=='hunt')return
 const {x,z}=chase.mark
 m.save();m.translate(x,z);m.rotate(P/4)
 m.fillStyle='#ff3b3b';m.strokeStyle='white';m.lineWidth=1.4
 m.fillRect(-3.6,-3.6,7.2,7.2);m.strokeRect(-3.6,-3.6,7.2,7.2)
 m.restore()
}
// An explosive round lands: fireball, wrecked traffic, burning buildings and flying bystanders.
const blastSpot=new V()
function boom(x,z,radius){
 blastSpot.set(x,0,z)
 debris.explode(blastSpot,0,false,true)
 vehicles.blast(blastSpot);ruins.explosion(blastSpot)
 for(const w of updatePeople.crowd){
  const q=w.root.position,d=Math.hypot(q.x-x,q.z-z)
  if(d<radius&&!w.inside)updatePeople.knock(w,Math.atan2(x-q.x,z-q.z)+P,5)
 }
 stats.add('blasts');patrol.report();patrol.report()
 if(chase.near(x,z,radius))strike('blast')
 canBlast(x,z,radius)
}
const injured=updatePeople.onInjury
updatePeople.onInjury=w=>{
 injured?.(w);stats.add('knocked');rush?.add('knocked')
 if(w.role||w.rival||w.weapon)return
 const q=w.root.position
 if(Math.random()<.6)loot.drop('cash',q.x,q.z,wad())
 if(Math.random()<.4)talk.react('hit',q,1.8)
}
debris.onBlast=(p,bike,bare)=>{if(!bare){stats.add('wrecks');rush?.add('wrecks');blastClock=25;if(++blasts>2)news.report('wrecks',{count:blasts,place:placeName(p.x,p.z)})}ruins.explosion(p);updatePeople.scatter(p);if(!drive&&!air.active&&!boat.active&&dog.position.distanceTo(p)<(bike?3:5))rescue.hurt(45)}
const rooms=interiors({gallery:()=>phone.gallery().map(name=>({name,build:()=>vehicles.display(models.find(m=>m.name===name),jobs.paint(name)),paint:jobs.paint(name)})),S,R,C,dog,body,head,tail,legs,group,box,cyl,ball,sign,batch,blocked,white,dark,glass})
const rail=railway({S,C,dog,group,box,cyl,sign,batch,white,dark,gold,glass})
for(const stop of railStops)blocks.push([stop.x,stop.z+1.1,1.8,.74])
const lightsAt=signals({S,group,box,batch,white,dark})
const wildlife=marine({S,group,box,ball,cyl,rod,batch,white,dark,gold})
const city=streetLife({S,group,box,ball,cyl,batch,white,dark,people:updatePeople,blocked,jobs,vehicles,music})
const lawns=blocks.filter(b=>b.walkable)
for(const plot of lawns)if(plot.beds)footprints.push(...plot.beds)
const landHit=walking(blocks,posts,footprints)
const roamHit=freeTravel(blocks,posts,footprints,sails),driveHit=(x,z,r)=>cartHit(stalls,x,z,r)||cartHit(butchers,x,z,r)||alleyHit(x,z,r)||roamHit(x,z,r)
const showChannel=channel({S,group,cyl,batch})
const buoy=buoyancy({S,group,box,batch,car,vehicles,lawns})
function footBlocked(x,z,r){
 if(cartHit(stalls,x,z,r)||cartHit(butchers,x,z,r))return true
 // Shots, traced with a hair-thin radius, pass over the low counter.
 if(r>.05&&alleyHit(x,z,r))return true
 if(afloat(x,z)||x< -7&&Math.abs(z)>106)return driveHit(x,z,r)
 // Test the centre at the shore so a swimmer can cross both ways.
 return outside(x,z,r)?driveHit(x,z,r):landHit(x,z,r)
}
const cameraBlocks=blocks.filter(b=>!b.walkable).concat(footprints.filter(b=>b[2]>2))
// Tin Can Alley: pop-up cans on a counter in Sunset Commons, shot from behind the rope.
const cans=canRound(),canRow=rowZ(),turf=elevation(lane.x,lane.z,lawns),canSpan=canCount*canGap+.8,canTop=.8,canLow=-.12,canSize=1.6
const alleyG=group(S,lane.x,turf,canRow),canMarks=[],canPad=[lane.x,lane.z+1.6],canNone=[]
{
 const g=alleyG,rope=lane.depth-.45,pad=canPad[1]-canRow
 box(g,0x8a5a34,0,canTop/2,-.05,canSpan,canTop,1.3,.05)
 for(let i=0;i<14;i++)box(g,i%2?0xfff1d6:0xd8343f,-canSpan/2+(i+.5)*canSpan/14,.42,.61,canSpan/14,.7,.04)
 box(g,0x1f4f5c,0,1.9,-.95,canSpan+1,3.8,.22)
 for(const x of [-canSpan/2-.36,canSpan/2+.36])box(g,0xfff1d6,x,2.1,-.8,.3,4.2,.3)
 for(let i=0;i<15;i++)box(g,[0xffd23c,0xd8343f,0x2fb8a6][i%3],-canSpan/2+(i+.5)*canSpan/15,3.5,-.8,.5,.4,.05)
 for(const x of [-4.2,0,4.2]){cyl(g,0xfff1d6,x,2.25,-.82,.62,.05).rotation.x=P/2;cyl(g,0xd8343f,x,2.25,-.8,.42,.05).rotation.x=P/2;cyl(g,0xfff1d6,x,2.25,-.78,.2,.05).rotation.x=P/2}
 sign(g,'TIN CAN ALLEY',0,4.45,-.8,7.6,1.05,'#ffe14d','#b3202c')
 // The rope line and the start pad.
 box(g,0xfff7e6,0,.04,rope,lane.half*2,.06,.22)
 for(const x of [-lane.half,lane.half])box(g,0xd8343f,x,.3,rope,.24,.6,.24)
 cyl(g,0xffd23c,0,.03,pad,1.3,.05,1.3,24);cyl(g,0x1f4f5c,0,.045,pad,.98,.05,.98,24);cyl(g,0xffd23c,0,.06,pad,.5,.05,.5,24)
 batch(g,true)
}
for(let i=0;i<canCount;i++){
 const g=group(S,standX(i),turf+canLow,canRow),can=group(g),prize=group(g),duck=group(g)
 cyl(can,0xc3ccd6,0,.2,0,.16,.4);cyl(can,0xd8343f,0,.2,0,.167,.2);cyl(can,0x8d97a8,0,.405,0,.13,.02)
 cyl(prize,0xffc928,0,.2,0,.16,.4);cyl(prize,0xfff1d6,0,.2,0,.167,.12);cyl(prize,0xe0a800,0,.405,0,.13,.02)
 ball(duck,0xffd83a,0,.18,0,.2,.17,.25);ball(duck,0xffd83a,0,.42,.1,.125);box(duck,0xff8a3d,0,.4,.25,.1,.05,.12)
 for(const x of [-.06,.06])ball(duck,0x15181f,x,.46,.2,.025)
 for(const part of [can,prize,duck]){batch(part,true);part.visible=false}
 g.scale.setScalar(canSize)
 canMarks.push({root:g,vehicle:true,alley:true,slot:i,down:true,ping:'PING!',parts:{can,gold:prize,duck},shown:'',fly:0})
}
canMarks.drill=true
function alleyHit(x,z,r){return Math.abs(x-lane.x)<canSpan/2+.5+r&&z>canRow-1.1-r&&z<canRow+.6+r}
// Targets only take aim from behind the rope.
function canAim(){return !drive&&inLane(dog.position.x,dog.position.z)?canMarks:canNone}
function canDrop(m,result){
 m.fly=.34;m.down=true
 if(result.kind==='duck'){music.note(1500,.07,.12,'sine',1.6);music.note(1100,.12,.1,'sine',.6);m.ping='SQUEAK −'+-result.points}
 else if(result.kind==='gold'){music.note(1320,.07,.12,'square',1);music.note(1760,.12,.1,'square',1);m.ping='GOLD +'+result.points;stats.add('cans')}
 else{music.note(980,.06,.12,'square',.7);m.ping='PING!';stats.add('cans')}
}
function canStrike(m){
 const result=cans.hit(m.slot)
 if(result)canDrop(m,result)
 return 'quiet'
}
function canBlast(x,z,radius){
 if(cans.state!=='live')return
 for(const m of canMarks)if(Math.hypot(m.root.position.x-x,m.root.position.z-z)<radius){const result=cans.hit(m.slot);if(result)canDrop(m,result)}
}
// Returns a reason when a round cannot start.
function startCans(){
 if(jobs.onJob||rush||cab.state!=='idle'||chase.state!=='idle'||meat.state!=='idle')return 'Finish your current job first'
 if(!cans.start())return 'A round is already running'
 orbit=0
 stage.show('bonus','TIN CAN ALLEY','Cans +'+canKinds.can.points+' · Gold +'+canKinds.gold.points+' · Duck −'+-canKinds.duck.points+' · '+canSeconds+' s',2.2)
 music.note(660,.12,.12,'square',1);music.note(880,.2,.12,'square',1)
 return ''
}
function endCans(reason){
 if(!cans.stop())return
 pill.textContent=''
 if(reason)jobs.toast(reason)
}
function finishCans({score}){
 pill.textContent=''
 const out=settle(stats.get('canBest'),score),total=out.pay+out.bonus,name=canMedal(score)
 stats.add('canRounds');stats.peak('canBest',score)
 if(total)jobs.earn(total)
 if(out.bonus)news.report('alley',{score,medal:name})
 const next=canTiers[out.grade]
 if(name)stage.show('passed',name.toUpperCase()+' ROUND',score+' points · +$'+total+(out.bonus?' · Medal bonus':out.record?' · New best':''),3)
 else stage.show('failed','ROUND OVER',score+(score===1?' point':' points')+(total?' · +$'+total:'')+' · '+next.name+' needs '+next.score,2.8)
 music.note(name?880:330,.3,.13,'triangle',1)
}
let canArmed=true,canWhy=0,canView=0,canHint=0
function alleyTick(dt,p){
 canHint-=dt
 canView+=((cans.state==='live'&&!drive&&p.z>canRow+2?1:0)-canView)*(1-Math.exp(-dt*5))
 const near=(lane.x-p.x)**2+(lane.z-p.z)**2<210*210
 alleyG.visible=near
 canWhy-=dt
 if(cans.state==='live'){
  const result=cans.step(dt)
  if(result)finishCans(result)
  else if(drive||Math.hypot(lane.x-p.x,lane.z-p.z)>45)endCans('Tin Can Alley · Round abandoned')
  else if(pill.textContent!==cans.text)pill.textContent=cans.text
 }else if(drive||(p.x-canPad[0])**2+(p.z-canPad[1])**2>1.5*1.5){
  canArmed=true
  // A passer-by on foot is told how a round starts, once in a while.
  if(!drive&&canHint<=0&&(p.x-canPad[0])**2+(p.z-canPad[1])**2<14*14&&!jobs.onJob&&!rush){canHint=60;jobs.toast('Tin Can Alley · Step on the yellow pad to play')}
 }else if(canArmed){
  canArmed=false
  const why=startCans()
  if(why&&canWhy<=0){canWhy=8;jobs.toast('Tin Can Alley · '+why)}
 }
 for(const m of canMarks){
  const s=cans.slots[m.slot],g=m.root
  g.visible=near
  if(!near)continue
  m.down=!s.kind||m.fly>0
  if(m.fly>0){
   // A hit sends the target spinning back over the counter.
   const u=1-(m.fly-=dt)/.34
   g.position.y=turf+canTop+2.2*u*(1-u);g.position.z=canRow-u*1.1;g.rotation.x=-u*7
   if(m.fly<=0){g.position.set(g.position.x,turf+canLow,canRow);g.rotation.x=0;m.shown='';for(const k in m.parts)m.parts[k].visible=false}
   continue
  }
  if(s.kind&&s.kind!==m.shown){m.shown=s.kind;for(const k in m.parts)m.parts[k].visible=k===s.kind}
  g.position.y+=(turf+(s.kind?canTop:canLow)-g.position.y)*(1-Math.exp(-dt*18))
 }
}
function drawAlley(m){
 const [x,z]=canPad
 m.fillStyle='#2fb8a6';m.strokeStyle='white';m.lineWidth=1
 m.beginPath();m.arc(x,z,3.4,0,7);m.fill();m.stroke()
 m.fillStyle='white';m.beginPath();m.arc(x,z,1.3,0,7);m.fill()
}
// Sausage runs: snatch a string from a butcher's stall, then get it across town with the police called.
const meat=sausageRun({stops:cabStops,count:pitches.length})
const stallModel=group(S)
{
 const g=stallModel
 box(g,0xfff4e2,0,.5,.2,2.4,1,.9,.05)
 for(let i=0;i<8;i++)box(g,i%2?0xfff4e2:0xc8323c,-1.05+i*.3,.5,.66,.3,.9,.03)
 box(g,0xe9ecef,0,1.03,.2,2.5,.06,1,.02)
 for(const x of [-1.15,1.15]){box(g,dark,x,1.35,.62,.08,2.7,.08);box(g,dark,x,1.35,-.55,.08,2.7,.08)}
 for(let i=0;i<8;i++)box(g,i%2?0xffffff:0xc8323c,-1.12+i*.32,2.76,.03,.32,.1,1.5)
 box(g,0xc8323c,0,2.6,.8,2.56,.22,.05)
 sign(g,'BUTCHER',0,2.6,.83,1.9,.2,'#ffffff','#c8323c')
 box(g,dark,0,2.2,.5,2.2,.05,.05)
 // The butcher, arms folded, behind the counter.
 box(g,0xffffff,0,1.2,-.42,.62,.9,.36,.08);box(g,0x2f6d8a,0,.42,-.42,.5,.84,.3,.05)
 ball(g,0xe8b48c,0,1.88,-.42,.2);box(g,0xffffff,0,2.12,-.42,.36,.2,.36,.05);box(g,0xe8b48c,0,1.3,-.2,.7,.16,.16,.06)
 batch(g,true)
 const links=group(g);links.name='links'
 for(const x of [-.75,-.25,.25,.75])for(let i=0;i<4;i++)ball(links,i%2?0xb5482f:0xa33c26,x+(i%2?.04:-.04),2.08-i*.17,.5,.07,.1,.07)
 batch(links,true)
 S.remove(g)
}
const butchers=pitches.map(pitch=>{
 const [x,z,a,b]=pitch,[w,d]=footing(pitch),g=stallModel.clone()
 g.position.set(x,0,z);g.rotation.y=Math.atan2(a,b);S.add(g)
 return {x,z,w,d,g,links:g.getObjectByName('links'),door:[x+a*2.2,z+b*2.2]}
})
// The string carried in the dog's mouth, and the ring where the pack is waiting.
const carried=group(head,0,-.1,-.36)
for(let i=0;i<5;i++)ball(carried,i%2?0xb5482f:0xa33c26,i%2?.05:-.05,-.03-i*.12,.02*i,.07,.09,.07)
batch(carried,true);carried.visible=false
const packRing=new T.Mesh(new T.CylinderGeometry(3.4,3.4,2.4,28,1,true),new T.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false}))
packRing.visible=false;S.add(packRing)
function clearMeat(){carried.visible=packRing.visible=false;jobs.guide(null);pill.textContent=''}
function endMeat(reason){
 if(!meat.drop())return
 clearMeat()
 if(reason)jobs.toast(reason)
}
let meatHint=0
const nearStall=p=>butchers.findIndex(s=>abs(s.x-p.x)<s.w+2&&abs(s.z-p.z)<s.d+2)
// A punch at a stall is a snatch. The butcher is not amused.
function snatch(){
 const i=nearStall(dog.position)
 if(i<0||rooms.active||rail.active)return
 if(meat.state==='run'){jobs.toast('One string at a time');return}
 if(jobs.onJob||rush||cab.state!=='idle'||chase.state!=='idle'||cans.state!=='idle'){jobs.toast('Finish your current job first');return}
 const why=meat.grab(i,dog.position.x,dog.position.z)
 if(why){jobs.toast(why==='empty'?'Butcher · Sold out · Back in '+Math.ceil(meat.wait(i))+' s':'Butcher · Nobody nearby is hungry');return}
 carried.visible=true
 for(let k=0;k<meatHeat;k++)patrol.report()
 stats.add('snatched')
 packRing.position.set(meat.goal[0],1.2,meat.goal[1]);packRing.visible=true
 jobs.guide(meat.goal,()=>'Take the sausages to the pack')
 stage.show('bonus','SAUSAGE RUN','Get them to the pack · $'+meat.pay+' · '+meatSeconds+' s',2.4)
 music.note(520,.1,.12,'square',1);music.note(390,.16,.12,'square',1)
 talk.react('butcher',butchers[i].g.position,2.6,2.6)
}
function meatTick(dt,p){
 meatHint-=dt
 for(let i=0;i<butchers.length;i++){
  const s=butchers[i]
  s.g.visible=(s.x-p.x)**2+(s.z-p.z)**2<170*170
  s.links.visible=meat.wait(i)<=0
 }
 const result=meat.step(dt,p)
 if(result){
  clearMeat()
  if(result.event==='delivered'){
   jobs.earn(result.pay);stats.add('sausageRuns');stats.add('sausageCash',result.pay)
   stage.show('passed','DELIVERED','The pack eats well · +$'+result.pay,2.8)
   news.report('sausage',{place:placeName(p.x,p.z)})
   music.note(660,.12,.12,'triangle',1);music.note(990,.24,.12,'triangle',1)
  }else stage.show('failed','GONE COLD','Nobody wants a cold sausage',2.6)
  return
 }
 if(meat.state==='run'){
  packRing.rotation.y=time;packRing.scale.y=1+.12*sin(time*4)
  if(pill.textContent!==meat.text)pill.textContent=meat.text
 }else if(!drive&&meatHint<=0&&!jobs.onJob&&!rush){
  const i=nearStall(p)
  if(i>=0){meatHint=20;jobs.toast(meat.wait(i)>0?'Butcher · Sold out · Back in '+Math.ceil(meat.wait(i))+' s':'Butcher’s stall · PUNCH to snatch the sausages')}
 }
}
function drawMeat(m){
 for(let i=0;i<butchers.length;i++){
  const {x,z}=butchers[i]
  m.fillStyle=meat.wait(i)>0?'#8d97a8':'#c8323c';m.beginPath();m.arc(x,z,2.6,0,7);m.fill()
  m.strokeStyle='white';m.lineWidth=1;m.stroke()
 }
 if(meat.state!=='run')return
 const [x,z]=meat.goal
 m.strokeStyle='#ffb347';m.lineWidth=2.4;m.beginPath();m.arc(x,z,5,0,7);m.stroke()
}
// Dog Dash: step on a paw pad, then sprint through the gates on foot against three par times.
const dashRuns=dashKit.courses.map(dashKit.sprint),dashPads=dashKit.courses.map(c=>c.points[0])
const dashBest=c=>dashKit.recall(stats.get('dash-'+c.id)),dashHad=c=>dashKit.tiers.map((t,i)=>i).filter(i=>stats.has('dashMedals',c.id+':'+i))
const dashTop=c=>dashKit.medal(Math.max(-1,...dashHad(c))),dashLevel=(x,z)=>elevation(x,z,lawns)
for(const [x,z] of dashPads){
 const g=group(S,x,dashLevel(x,z),z)
 cyl(g,0x1f5fd0,0,.03,0,1.6,.05,1.6,28);cyl(g,0xffffff,0,.045,0,1.3,.05,1.3,28);cyl(g,0x1f5fd0,0,.06,.32,.5,.05,.42,18)
 for(const [a,b] of [[-.6,-.16],[-.23,-.56],[.23,-.56],[.6,-.16]])cyl(g,0x1f5fd0,a,.06,b,.2,.05,.25,14)
 // A chequered flag on a pole marks the pad from a distance.
 box(g,dark,-1.9,1.5,0,.09,3,.09)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(g,(i+j)%2?0xffffff:0x15181f,-1.74+i*.22,2.88-j*.22,0,.22,.22,.04)
 batch(g,true)
}
const dashGlow=color=>new T.MeshBasicMaterial({color,transparent:true,opacity:.36,side:T.DoubleSide,depthWrite:false})
const dashRing=new T.Mesh(new T.CylinderGeometry(dashKit.reach,dashKit.reach,2.6,30,1,true),dashGlow(0x4da3ff)),dashNext=new T.Mesh(dashRing.geometry,dashGlow(0x4da3ff))
dashNext.material.opacity=.1
// A tall beam shares the ring's colour so the next gate shows over walls and crowds.
dashRing.add(new T.Mesh(new T.CylinderGeometry(.22,.22,26,8,1,true),dashRing.material)).position.y=11.7
// A flat arrow on the ground ahead of the dog points at the next gate.
const dashArrow=group(S),dashHead=new T.Mesh(new T.ConeGeometry(.42,1.1,3),new T.MeshBasicMaterial({color:0xffe14d}))
dashHead.rotation.x=P/2;dashHead.scale.z=.18;dashArrow.add(dashHead)
dashRing.visible=dashNext.visible=dashArrow.visible=false;S.add(dashRing,dashNext)
let dashOn=-1,dashArmed=true,dashWhy=0,dashSaid='',dashHint=0
function dashGates(){
 const run=dashRuns[dashOn],gate=run?.gate,after=gate&&run.course.points[run.next+1]
 dashRing.visible=!!gate;dashNext.visible=!!after
 // The last gate glows gold.
 if(gate){dashRing.position.set(gate[0],dashLevel(gate[0],gate[1])+1.3,gate[1]);dashRing.material.color.setHex(after?0x4da3ff:0xffd23c)}
 if(after)dashNext.position.set(after[0],dashLevel(after[0],after[1])+1.3,after[1])
}
function clearDash(){dashOn=-1;dashRing.visible=dashNext.visible=dashArrow.visible=false;pill.textContent=''}
function endDash(reason){
 if(dashOn<0)return
 dashRuns[dashOn].stop();clearDash()
 if(reason)jobs.toast(reason)
}
const dashBusy=()=>jobs.onJob||rush||cab.state!=='idle'||chase.state!=='idle'||cans.state!=='idle'||meat.state!=='idle'
// Returns a reason when a run cannot start.
function startDash(i){
 if(phone.cheat('ZOOMIES'))return 'Switch the ZOOMIES cheat off first'
 if(dashBusy())return 'Finish your current job first'
 const run=dashRuns[i],c=run.course
 run.start();dashOn=i;dashGates()
 stage.show('bonus',c.name.toUpperCase(),dashKit.tiers.map((t,k)=>t.name+' '+dashKit.par(c,k).toFixed(1)+' s').reverse().join(' · '),2.2)
 music.note(660,.1,.12,'square',1);music.note(990,.18,.12,'square',1)
 return ''
}
function finishDash(c,time){
 const best=dashBest(c),out=dashKit.settle(c,time,dashHad(c),best),name=dashKit.medal(out.tier),seconds=time.toFixed(1)+' s'
 clearDash()
 stats.add('dashRuns');stats.peak('dash-'+c.id,dashKit.store(time))
 for(const t of out.won)stats.mark('dashMedals',c.id+':'+t)
 if(out.pay){jobs.earn(out.pay);stats.add('dashCash',out.pay)}
 if(out.won.includes(dashKit.tiers.length-1))news.report('dash',{name:c.name,time:time.toFixed(1),place:c.place})
 if(out.won.length)stage.show('passed',name.toUpperCase()+' MEDAL',c.name+' · '+seconds+' · +$'+out.pay,3)
 else if(name)stage.show('passed','FINISHED',c.name+' · '+seconds+' · '+name+(out.record?' · New best':' · Best '+best.toFixed(1)+' s'),2.8)
 else stage.show('failed','TOO SLOW',c.name+' · '+seconds+' · Bronze needs '+dashKit.par(c,0).toFixed(1)+' s',2.8)
 music.note(name?880:330,.3,.13,'triangle',1)
 stats.save()
}
function dashTick(dt,p){
 dashWhy-=dt;dashHint-=dt
 if(dashOn>=0){
  const run=dashRuns[dashOn]
  if(drive||dashBusy()){endDash('Dog Dash · Run abandoned');return}
  const result=run.step(dt,p)
  if(result?.event==='finish'){finishDash(run.course,result.time);return}
  if(result?.event==='abandon'){clearDash();jobs.toast('Dog Dash · '+result.why);return}
  if(result?.event==='gate'){dashGates();music.note(700+run.next*90,.08,.1,'square',1)}
  if(pill.textContent!==run.text)pill.textContent=run.text
  const [gx,gz]=run.gate,gap=Math.hypot(gx-p.x,gz-p.z)
  dashRing.rotation.y=time;dashRing.scale.y=1+.1*sin(time*5)
  dashArrow.visible=gap>6
  if(gap>6){dashArrow.position.set(p.x+(gx-p.x)/gap*2.6,p.y+.3,p.z+(gz-p.z)/gap*2.6);dashArrow.rotation.y=Math.atan2(gx-p.x,gz-p.z)}
  return
 }
 let near=-1,d=Infinity
 for(let i=0;i<dashPads.length;i++){const g=Math.hypot(p.x-dashPads[i][0],p.z-dashPads[i][1]);if(g<d){d=g;near=i}}
 if(drive||d>dashKit.rearm){
  dashArmed=true
  // A passer-by on foot is told how a run starts, once in a while.
  if(!drive&&d<20&&dashHint<=0&&!dashBusy()){dashHint=60;jobs.toast('Dog Dash · '+dashKit.courses[near].name+' · Step on the paw pad to run')}
 }else if(dashArmed&&d<1.6){
  dashArmed=false
  const why=startDash(near)
  // The same refusal is not repeated for a while; a new one is said at once.
  if(why&&(dashWhy<=0||why!==dashSaid)){dashWhy=8;dashSaid=why;jobs.toast('Dog Dash · '+why)}
 }
}
function drawDash(m){
 for(const [x,z] of dashPads){
  m.fillStyle='#1f5fd0';m.strokeStyle='white';m.lineWidth=1
  m.beginPath();m.arc(x,z,3.2,0,7);m.fill();m.stroke()
  m.fillStyle='white';m.fillRect(x-1.7,z-1.7,1.7,1.7);m.fillRect(x,z,1.7,1.7)
 }
 if(dashOn<0)return
 const run=dashRuns[dashOn],points=run.course.points
 m.strokeStyle='#4da3ff';m.lineWidth=1.6;m.beginPath()
 for(let i=run.next-1;i<points.length;i++)m[i<run.next?'moveTo':'lineTo'](points[i][0],points[i][1])
 m.stroke()
 m.strokeStyle='#ffe14d';m.lineWidth=2.2;m.beginPath();m.arc(run.gate[0],run.gate[1],4,0,7);m.stroke()
}
// Bay Cabs also carry passengers: a paid lift to a named rank, made in the dark.
const cabRanks=kerbs(ranks,cabStops,(x,z)=>!footBlocked(x,z,.7)&&!afloat(x,z)),lift=trip(),shade=$('shade')
let liftFare=0
const liftWhy=()=>refusal({riding:drive||air.active||boat.active,street:!rooms.active&&!rail.active&&!tricks.flying&&!fall,wet:afloat(dog.position.x,dog.position.z),wanted:!!patrol.wanted,
 busy:!!jobs.onJob||!!rush||cab.state!=='idle'||chase.state!=='idle'||cans.state!=='idle'||meat.state!=='idle'||dashOn>=0})
const taxi={
 rows:()=>board(cabRanks,dog.position.x,dog.position.z,jobs.cash),
 get why(){return liftWhy()},
 // Says why not, or nothing when the cab is on its way.
 ride(name){
  const row=taxi.rows().find(r=>r.name===name),why=liftWhy()
  if(!row||lift.state!=='idle')return 'No cab is free'
  if(why)return why
  if(row.here)return 'You are already here'
  if(row.short)return 'Need $'+row.short+' more'
  liftFare=row.fare;clearInput();lift.start(row)
  shade.lastChild.textContent=row.name+' · $'+row.fare;shade.classList.add('on')
  music.note(660,.12,.1,'sine',1.3)
 }
}
function endLift(){lift.cancel();shade.style.opacity=0;shade.classList.remove('on')}
function liftTick(dt){
 if(lift.state==='idle')return
 const e=lift.step(dt)
 shade.style.opacity=lift.shade;shade.classList.toggle('on',lift.state!=='idle')
 if(!e)return
 const {rank}=e
 if(e.event==='arrive'){
  if(!jobs.spend(liftFare)){endLift();return}
  stats.add('cabRides');stats.add('cabSpent',liftFare)
  if(rank.metres>=500)news.report('ride',{place:rank.name})
  // Set down facing the road, with the camera out over it.
  const [sx,sz]=rank.stop
  clearInput();dog.position.set(rank.x,0,rank.z);C.position.set(0,0,0)
  cam=orbit=Math.atan2(sx-rank.x,sz-rank.z);dog.rotation.y=Math.atan2(rank.x-sx,rank.z-sz)
 }else{
  jobs.toast('Bay Cabs · '+rank.name+' · $'+liftFare+' on the meter');music.note(784,.1,.09,'sine',1.2)
 }
}
const pack=empire({music,S,group,box,cyl,ball,batch,dog,car,people:updatePeople,blocked:(x,z,r)=>footBlocked(x,z,r)||ruins.blocks(x,z,r),vehicles,jobs,$,clearInput,streets:sceneEvents})
const shiftScene=scenes({S,group,box,ball,cyl,car,white,dark})
let surrendered=false
// Lucky Bone slots stand along the back wall of the Lucky Star Casino.
let luck=Math.random
const fruit=machine({$,jobs,stats,music,news,clearInput,random:()=>luck()})
const atSlots=()=>rooms.active?.kind==='casino'&&dog.position.z< -4.6
const jail=custody({$,clearInput,release(escaped){
 if(escaped){patrol.report();patrol.report();jobs.toast('Breakout · Lose the police')}
 else{
  const bail=min(200,Math.floor(jobs.cash*.08))
  if(bail&&jobs.spend(bail))stats.add('fines',bail)
  jobs.toast('Released from police HQ'+(bail?' · Bail $'+bail:''))
 }
}})
const visuals=details({S,dog,car,body,head,white,tan,style,vehicles})
const occlusion=corners(S,blocks)
const photos=photography({$,R,C,dog,head,car,rooms,blocks,drawScene,clearInput,
 subject:()=>air.active?air.craft:boat.active?boat.craft:drive?car:dog,
 atmosphere:()=>lighting.positionSky()})
$('indoorPhoto').onclick=photos.open
const completion=()=>progress([
 ['Jobs and story',jobs.rep,jobs.total,40],
 ['Rival courts',sceneEvents.held,sceneEvents.turf.length,6],
 ['Stunt ramps',stats.count('ramps'),jumps.length,6],
 ['Frenzies',stats.count('frenzies'),frenzies.length,8],
 ['Lost balls',stats.count('balls'),balls.length,8],
 ['Speed traps',stats.count('golds'),traps.length,6],
 ['Tin Can Alley medals',canGrade(stats.get('canBest')),canTiers.length,3],
 ['Trophies',shelf.won(),shelf.total,8],
 ['Places discovered',stats.count('places'),atlasNames().length,10],
 ['Car collection',jobs.collection.length,models.length,12],
 ['Property',phone.properties,phone.estate,8],
 ['Golden bones',stats.get('bones'),12,4]
])
function deliverRide(name){
 if(air.active||boat.active||tricks.flying||rooms.active||rail.active)return 'Try again on the street'
 if(!drive){
  const p=dog.position
  let spot=null
  outer:for(const radius of [4.5,6.5,9])for(let i=0;i<16;i++){
   const x=p.x+radius*sin(dog.rotation.y+i*P/8),z=p.z+radius*cos(dog.rotation.y+i*P/8)
   if(!driveHit(x,z,2.3)&&!ruins.blocks(x,z,2.3)&&!vehicles.hit(x,z,2.4)){spot=[x,z];break outer}
  }
  if(!spot)return 'No room for a delivery here'
  car.position.set(spot[0],0,spot[1]);car.rotation.set(0,dog.rotation.y,0);tricks.clear()
 }
 vehicles.switchCar(name);vehicles.repair()
 if(drive)rideCard()
 return name+' delivered'
}
function applyCheat({code,on,ride}){
 stats.add('cheats')
 const word=code.word
 if(word==='TREATS')jobs.earn(5000)
 else if(word==='GOODBOY')patrol.stop()
 else if(word==='BADDOG'){patrol.report();patrol.report()}
 else if(word==='FETCH')arms.grant()
 else if(word==='VET'){rescue.heal();vehicles.repair()}
 else if(word==='WALKIES')return deliverRide(ride)
 else if(word==='MOONBONE')tricks.gravity=on?.4:1
 else if(word==='BIGHEAD')head.scale.setScalar(on?1.85:1)
 else if(word==='THUNDER'){
  lighting.weather=weatherOptions[(weatherOptions.indexOf(lighting.weather??weatherOptions[0])+1)%weatherOptions.length]
  return 'Weather · '+lighting.weather
 }else if(word==='MIDNIGHT'){$('sky').click();return 'Time · '+$('sky').textContent}
 else if(word==='SQUIRREL')updatePeople.scatter(drive?car.position:dog.position)
 return code.name+(code.toggle?on?' · On':' · Off':'')
}
// Trophies: goals read from the rap sheet. A ready one waits on the phone until it is collected.
const shelf=cabinet({has:id=>stats.has('trophies',id),mark:id=>stats.mark('trophies',id)})
const trophyFacts=()=>({get:stats.get,count:stats.count,jobs:jobs.rep,cars:jobs.collection.length,property:phone.properties,rank:stats.rating(jobs.rep).index})
let trophyReady=-1
function trophyTick(){
 const waiting=shelf.ready(trophyFacts()).length
 if(waiting>trophyReady&&trophyReady>=0){music.note(988,.1,.08,'sine',1.2);music.note(1319,.18,.08,'sine',1.2)}
 trophyReady=waiting
 $('phone').classList.toggle('ready',waiting>0)
}
const trophyCase={
 view:()=>{const facts=trophyFacts();return {won:shelf.won(),total:shelf.total,ready:shelf.ready(facts),rows:shelf.rows(facts)}},
 collect(id){
  const taken=shelf.collect(trophyFacts(),id),cash=trophyPurse(taken)
  if(!taken.length)return null
  jobs.earn(cash);stats.save();trophyTick()
  music.note(784,.1,.1,'triangle',1);music.note(1175,.22,.1,'triangle',1)
  if(taken.length>2||shelf.won()===shelf.total)news.report('trophy',{count:shelf.won()})
  return {taken,cash}
 }
}
// Daily errands: three goals a day that count from when they appear and are paid on the phone.
const chores=errandBoard({store:cityStore,get:stats.get})
let errandReady=-1
function errandTick(){
 const waiting=chores.ready().length
 if(waiting>errandReady&&errandReady>=0){music.note(880,.1,.08,'sine',1.2);music.note(1175,.16,.08,'sine',1.2)}
 errandReady=waiting
 $('phone').classList.toggle('errand',waiting>0)
}
const errandBook={
 view:()=>({rows:chores.rows(),streak:chores.streak,swept:chores.swept,bonus:chores.bonus,wait:chores.wait()}),
 collect(id){
  const got=chores.collect(id)
  if(!got)return null
  const cash=got.cash+got.bonus
  jobs.earn(cash);stats.add('errands');stats.add('errandCash',cash);stats.peak('errandStreak',got.streak);stats.save();errandTick()
  music.note(659,.1,.1,'triangle',1);music.note(988,.2,.1,'triangle',1)
  if(got.bonus)news.report('errands',{streak:got.streak})
  return got
 }
}
const phone=mobile({radio,news,hustles,taxi,install:()=>fitted.tip,trophies:trophyCase,errands:errandBook,stats,completion,applyCheat,crews,sagaUI,photo:photos.open,patrol,surrender(){
 if(air.active||boat.active||drive&&abs(v)>1||tricks.flying)return false
 surrendered=true;return true
},boat,renderer:R,pack,city,$,clearInput,jobs,vehicles,arms,style,lighting,rooms,quality(level){
 if(level===qualityMode)return
 qualityMode=level;tune=governor();occlusion.visible=level!=='Low';lighting.low=level==='Low'
 resolution=level==='High'?2:level==='Low'?.78:pixelCap
 R.shadowMap.enabled=level!=='Low';onresize()
},recall(v){
 if(drive||air.active||boat.active||rooms.active||patrol.wanted||jobs.onJob)return false
 dog.position.set(v.x,0,v.z);C.position.set(0,0,0);cam=orbit=0;return true
}})
const jumpShot=stuntShot(),spray=roadMist(S),reflected=wetLights(S)
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
let view=0
const driftButton=document.querySelector('#pad .drift')
dashboard({$,R,car,dog,vehicles,sceneEvents})
onkeydown=e=>{
if(e.target?.tagName==='INPUT'||fall||lift.state!=='idle')return
if(photos.active){if(e.code==='KeyO'&&!e.repeat)photos.close();return}
if(jail.paused){jail.key(e);return}
if(fruit.paused){fruit.key(e);return}
if(sagaUI.paused||don.paused||pack.paused)return
if(rail.active){
 if(!e.repeat&&e.code==='KeyE')rail.use()
 if(!e.repeat&&e.code==='KeyC')orbit+=P
 return
}
if(phone.paused){if(e.code==='KeyP'&&!e.repeat)$('hangup').click();return}
if(e.code==='KeyO'&&!e.repeat&&!arms.paused&&!jobs.paused){photos.open();return}
if(rooms.active){
 if(e.code==='KeyE'&&!e.repeat&&atSlots())fruit.open()
 else if(e.code==='KeyE'&&!e.repeat){rooms.leave();clearInput();$('ui').classList.remove('indoors');lastPrompt=lastHint=lastStreet=null;C.position.set(0,0,0)}
 else if(e.code==='KeyC'&&!e.repeat)zoom=1-zoom
 else keys[e.code]=1
 return
}
if(!jobs.paused&&!arms.paused&&e.code==='KeyP'&&!e.repeat){$('phone').click();return}
if(!jobs.paused&&!drive&&!air.active&&!boat.active){
 if(e.code==='KeyT'&&!e.repeat){attacks.lock();return}
 if(e.code==='KeyQ'&&!e.repeat){arms.toggle();return}
 if(/^Digit[1-5]$/.test(e.code)&&!e.repeat){arms.select(+e.code.at(-1)-1);return}
}
if(arms.paused)return
if(e.code==='KeyM'&&!e.repeat){jobs.toggle();return}
if(jobs.paused)return
if(e.code==='KeyJ'&&!e.repeat){if(!patrol.wanted&&jobs.retry())music.note(620,.2,.12);return}
if(e.code==='KeyB'&&!e.repeat){if(drive||cab.state!=='idle')toggleFares();return}
if(e.code==='KeyN'&&!e.repeat){music.tune(music.mode+1);return}
if(e.code==='KeyF'&&!e.repeat&&!drive&&!air.active&&!boat.active)snatch()
if((!drive||e.code==='KeyG')&&!air.active&&!boat.active&&!e.repeat)attacks.press(e.code)
keys[e.code]=1;if(e.repeat)return
if(e.code==='KeyR'){endFares();failRush();endBounty();endCans();endMeat();endDash();city.clear();rescue.reset();sceneEvents.reset();clearInput();jobs.cancel('Free roam');patrol.stop();air.reset();boat.reset();reset();tricks.clear()}
if(e.code==='KeyC'){if(drive)view=(view+1)%4;else zoom=1-zoom}
if(e.code==='KeyL'&&drive)vehicles.toggleSiren()
if(e.code==='KeyX'&&!e.repeat){honk();return}
if(e.code==='KeyH')help=!help
if(e.code==='KeyE'&&!tricks.flying){
if(air.active){clearInput();air.land();return}
if(boat.active){
 if(boat.dock()){clearInput();orbit=dog.rotation.y}
 return
}
if(!drive&&rail.near(dog.position)){
 if(patrol.wanted||jobs.onJob){jobs.toast('Ride in free roam without stars');return}
 clearInput();rail.use();if(rail.active)orbit=0;return
}
if(!drive&&rooms.near(dog.position)){
 if(patrol.wanted){jobs.toast('Lose police to enter');return}
 clearInput();cam=orbit=0;rooms.enter(rooms.near(dog.position));$('ui').classList.add('indoors');return
}
if(!drive&&don.near(dog.position)){don.talk();return}
if(!drive&&sceneEvents.rob())return
if(!drive&&boat.ready()){clearInput();orbit=0;boat.board();return}
if(!drive&&air.ready()){clearInput();orbit=-1.52;air.board();return}
if(!drive&&vehicles.nearest()){const target=vehicles.nearest();vehicles.take(target);if(target.route)stats.add('hijacks');jobs.toast((target.route?"Hijacked  ·  ":"Driving  ·  ")+vehicles.model.name);turn=v=slide=0}
if(!drive&&distance()<3.65){fx.open(Math.sign(car.worldToLocal(dog.position.clone()).x)||1);releaseStick();drive=true;car.add(dog);vehicles.seat();dog.rotation.y=0;orbit=0;rideCard()}
else if(drive&&abs(v)<2){
for(let i of [1,-1]){
let p=car.localToWorld(new V(i*2,0,0))
if(!ruins.blocks(p.x,p.z,.37)&&!footBlocked(p.x,p.z,.37)&&!vehicles.hit(p.x,p.z,.37)){fx.open(i);releaseStick();keys.Space=keys.KeyW=keys.KeyS=0;drive=false;S.add(dog);dog.position.set(p.x,0,p.z);dog.rotation.y=car.rotation.y;turn=v=slide=0;break}}}
}}
const held=new Map()
onkeyup=e=>{if(!held.has(e.code))keys[e.code]=0}
let stickX=0,stickY=0,stickId=null,lookId,lastX,centerX,centerY
const stick=$('stick'),knob=stick.firstElementChild
function releaseStick(){
 const id=stickId
 stickX=stickY=0
 stickId=null
 stick.style.transform=''
 knob.style.transform=''
 if(id!==null&&stick.hasPointerCapture(id))stick.releasePointerCapture(id)
}
function steer(e){
 if(stickId!==e.pointerId)return
 const input=axes(centerX-e.clientX,centerY-e.clientY,drive||boat.active,phone.stickFeel)
 stickX=input[0];stickY=input[1]
 knob.style.transform='translate('+(-36*stickX)+'px,'+(-36*stickY)+'px)'
}
stick.onpointerdown=e=>{
 if(stickId!==null)return
 e.preventDefault()
 const b=stick.getBoundingClientRect()
 centerX=b.left+b.width/2
 centerY=b.top+b.height/2
 if(phone.floating){
  stick.style.transform='translate('+(e.clientX-centerX)+'px,'+(e.clientY-centerY)+'px)'
  centerX=e.clientX;centerY=e.clientY
 }
 stickId=e.pointerId
 stick.setPointerCapture(stickId)
 steer(e)
}
stick.onpointermove=steer
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{
 if(e.pointerId===stickId)releaseStick()
}
for(let button of document.querySelectorAll('#pad button,footer')){
 const code=button.dataset.key||'KeyE'
 button.onpointerdown=e=>{
  if(held.has(code))return
  held.set(code,e.pointerId)
  button.setPointerCapture(e.pointerId)
  onkeydown({code})
 }
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
  if(held.get(code)!==e.pointerId)return
  held.delete(code);keys[code]=0
 }
}
function clearInput(){attacks.clear();held.clear();keys={};drag=false;releaseStick()}
onblur=clearInput
addEventListener('pagehide',clearInput)
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();stats.save()}})
addEventListener('orientationchange',clearInput)
// Fit the canvas again after a turn, a return from the background or a Home Screen launch.
const fitted=fit({resize:onresize,stale:()=>R.domElement.style.width!==innerWidth+'px'||R.domElement.style.height!==innerHeight+'px'})
R.domElement.onpointerdown=e=>{if(drag)return;R.domElement.setPointerCapture(lookId=e.pointerId);lastX=e.clientX;drag=true}
R.domElement.onpointerup=R.domElement.onpointercancel=R.domElement.onlostpointercapture=e=>{if(lookId===e.pointerId)drag=false}
R.domElement.onpointermove=e=>{if(drag&&e.pointerId===lookId){orbit-=(e.clientX-lastX)*.009*phone.sensitivity;lastX=e.clientX}}
let ctx=$('map').getContext('2d')
// The rotated radar spans up to 272 world units from its centre in flight.
const terrain=document.createElement('canvas')
terrain.width=terrain.height=768
const base=terrain.getContext('2d')
let tileX=Infinity,tileZ=Infinity,lastRadar=-Infinity
function map(p){
 if(prev-lastRadar<(qualityMode==='Low'?65:32)&&abs(p.x-tileX)<96&&abs(p.z-tileZ)<96)return
 lastRadar=prev
 if(abs(p.x-tileX)>=96||abs(p.z-tileZ)>=96){
  tileX=Math.round(p.x);tileZ=Math.round(p.z)
  base.fillStyle='#34bed4';base.fillRect(0,0,768,768)
  base.save();base.translate(384-tileX,384-tileZ);terrainMap(base);base.restore()
 }
let m=ctx;m.save();m.translate(150,150);m.rotate(cam);const scale=air.active||boat.active?.78:afloat(p.x,p.z)?.78:drive||rail.active?2:2.75;m.scale(scale,scale);m.translate(-p.x,-p.z)
land(m);jobs.draw(m,true,scale)
for(let b of bones)if(b.visible){m.fillStyle='#ffc329';m.strokeStyle='#995808';m.beginPath();m.arc(b.position.x,b.position.z,2.9,0,7);m.fill();m.stroke()}
if(!drive){m.fillStyle='#e32e31';m.fillRect(car.position.x-2,car.position.z-2,4,4)}
vehicles.draw(m,p);patrol.draw(m);don.draw(m,cam);m.restore();m.save();m.translate(150,150);m.rotate(cam-(air.active?air.craft:boat.active?boat.craft:drive?car:dog).rotation.y);m.fillStyle='white';m.strokeStyle='#17263b';m.lineWidth=5;m.beginPath();m.moveTo(0,-21);m.lineTo(15,16);m.lineTo(0,10);m.lineTo(-15,16);m.closePath();m.fill();m.stroke();m.restore()
m.save();m.translate(150+Math.sin(cam)*127,150-Math.cos(cam)*127)
m.beginPath();m.arc(0,0,17,0,P*2);m.fillStyle='#13283d';m.fill()
m.fillStyle='white';m.font='bold 22px sans-serif';m.textAlign='center';m.fillText('N',0,8);m.restore()}
let lastHint,lastPrompt,lastSpeed,lastStreet
// A short slow-motion beat before the trip to hospital or lockup.
let fall=null,heat=0,odoMode='',odoX=0,odoZ=0
function odometer(mode,q){
 const d=Math.hypot(q.x-odoX,q.z-odoZ)
 if(mode===odoMode&&d<6)stats.add(mode,d)
 odoMode=mode;odoX=q.x;odoZ=q.z
}
function rideCard(){
 const model=vehicles.model
 stats.mark('rides',model.name)
 stage.card(model.name,vehicles.cruiser?'Emergency':vehicles.rider?'Two wheels':model.power>=20?'Supercar':model.power>=16?'Sports':model.power>=12?'Street':'Utility')
}
function placeName(x,z){
 return (x>355&&x<550&&z>105||x>405&&x<495&&z>55)?'Sunset Commons':beach(x,z)?(z<0?'Lighthouse Beach':'South Sands'):district(x,z)||(x<-8?'Ferry Pier':x<6?'Ocean Drive':abs(x-50)<5?'Palm Avenue':x>95?'East Quay':abs(z+100)<6?'Lighthouse Road':abs(z+50)<6?'Coral Street':abs(z)<6?'Pier Street':abs(z-50)<6?'Market Street':z>94?'South Beach':z<-55?'Old Port':x<50?(z<0?'Fountain Park':'Fish Market'):z>55?'Clock Square':z<0?'Rose Lane':'Shell Lane')
}
// Every named place that can be reached on foot counts towards completion.
let places
function atlasNames(){
 if(places)return places
 const found=new Set()
 for(let x=-40;x<=1354;x+=6)for(let z=-302;z<=154;z+=6)if(!afloat(x,z)&&!footBlocked(x,z,.4))found.add(placeName(x,z))
 return places=[...found]
}
let intro=!matchMedia('(prefers-reduced-motion: reduce)').matches
for(const type of ['pointerdown','keydown'])addEventListener(type,()=>{intro=false},{once:true,capture:true})
let diff=a=>Math.atan2(sin(a),cos(a)),prev=performance.now()
let lastShadow=-Infinity
function drawScene(){
 // Limit extra shadow passes on high refresh touch displays.
 R.shadowMap.autoUpdate=!touchDevice||qualityMode!=='Balanced'||photos.active
 if(!R.shadowMap.autoUpdate&&prev-lastShadow>=32){
  lastShadow=prev;R.shadowMap.needsUpdate=true
 }
 // Keep the streets readable from the helicopter.
 S.fog.density=(.009-.0028*min(1,max(0,(C.position.y-12)/46)))*lighting.fog
 // Exponential fog hides objects beyond 240 m at road level. Cull by the closest
 // point on the block so long bridges and roads never vanish early.
 streamEast(C.position.x)
 for(const mesh of chunks)mesh.visible=mesh.geometry.boundingBox.distanceToPoint(C.position)<2.16/S.fog.density
 R.render(S,C)
}
function frame(now){
 // Skip extra ProMotion callbacks on battery-sensitive modes. Keep elapsed time for physics.
 if(document.hidden){prev=now;requestAnimationFrame(frame);return}
 if(touchDevice&&qualityMode!=='High'&&now-prev<12){requestAnimationFrame(frame);return}
const boating=boat.active,riding=drive||boating
if(air.active||rooms.active||rail.active)$('cover').hidden=true
const paused=sagaUI.paused||photos.active||jail.paused||pack.paused||jobs.paused||don.paused||phone.paused
music.update(riding,boating?boat.speed:v,patrol.wanted||drive&&vehicles.siren,paused)
for(const [i,puff] of smoke.entries()){
 puff.visible=vehicles.damaged>=60
 if(!puff.visible)continue
 const age=(time*1.35+i/6)%1
 puff.position.set(.56+.1*sin(i*7+time),1.04+age*1.67,-1.62+age*.47)
 puff.scale.setScalar(.074+age*.21);puff.material.opacity=.52*(1-age)
}
if(paused){prev=now;requestAnimationFrame(frame);return}
if(qualityMode==='Balanced'){
 const next=tune((now-prev)/1000,resolution,pixelCap)
 if(next!==resolution){resolution=next;R.setPixelRatio(min(devicePixelRatio,resolution))}
}
const elapsed=max(0,min(.08,(now-prev)/1000))
const shot=jumpShot(elapsed,drive&&!drag&&!view&&!reduceMotion&&phone.stuntCam&&!jobs.onJob&&!patrol.wanted,tricks.flying)
let dt=elapsed*(arms.paused?.1:shot.scale)*(fall?.3:1);prev=now
stats.tick(elapsed);stage.tick(elapsed)
if(heat&&!patrol.wanted&&$('heat').textContent==='ESCAPED'){stats.add('escapes');if(heat>1)news.report('escape',{stars:heat,place:hereName()})}
heat=patrol.level;stats.peak('stars',heat)
if(fall)clearInput()
if(rooms.active){
 visuals.update(qualityMode==='Low',0);visuals.indoors()
 cam+=diff(orbit-cam)*(1-Math.exp(-dt*7))
 rooms.tick(dt,((keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0))||stickY,((keys.KeyA||keys.ArrowLeft||0)-(keys.KeyD||keys.ArrowRight||0))||stickX,cam,keys.ShiftLeft,zoom)
 $('street').textContent=rooms.active.name
 $('promptBox').style.display='flex';$('promptBox').innerHTML=atSlots()?'<kbd>E</kbd> Play Lucky Bone'+(fruit.free?' · Free spin':''):'<kbd>E</kbd> Leave '+rooms.active.name+(rooms.active.kind==='casino'?' · Slots at the back':'')
 requestAnimationFrame(frame);return
}
visuals.outdoors()
time+=dt;phone.tick(dt);shiftScene(jobs.current,time)
rail.tick(dt)
$('ui').classList.toggle('onrail',rail.active)
const hero=air.active?air.craft.position:boating?boat.craft.position:drive?car.position:dog.position
showChannel(hero)
ruins.tick(dt,hero,drive,v);crews.tick(dt,hero);sagaUI.tick(dt)
pack.tick(dt,hero,!rail.active&&!riding&&!air.active&&!afloat(hero.x,hero.z),drive&&!afloat(hero.x,hero.z))
lightsAt(time,hero);wildlife(time,hero)
if(rail.active){
 vehicles.tick(dt,hero,true,lighting.night)
 updatePeople(dt,hero,false,0)
 city.tick(dt,hero,time,false,false)
 arms.update(dt,hero,false,time);attacks.update(dt,true,keys)
 rail.camera(orbit);cam=orbit;map(hero);spin(time);fly(time)
 sun.position.copy(hero).add(new V(-32,46,19));sun.target.position.copy(hero)
 $('street').textContent='Bay Metro'
 $('promptBox').style.display='flex';$('promptBox').innerHTML='<kbd>E</kbd> '+rail.label(hero)
 lastStreet=lastPrompt=lastHint=null
 lighting(time,hero,false);drawScene();requestAnimationFrame(frame);return
}
don.update(hero,time,C)
arms.update(dt,hero,!riding&&!air.active,time)
debris.tick(dt)
vehicles.animate(time,drive?v*dt:0,dt)
$('siren').hidden=!(drive&&vehicles.cruiser)
$('siren').classList.toggle('active',vehicles.siren)
let f=+(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0),s=+(keys.KeyA||keys.ArrowLeft||0)-(keys.KeyD||keys.ArrowRight||0),a=boating?boat.craft:drive?car:dog,p=a.position,h=a.rotation.y,oldH=h,dx=0,dz=0
let braking=false,burnout=false
const boost=vehicles.nitro(dt,drive&&!!(keys.ShiftLeft||keys.ShiftRight)&&f>0&&!keys.Space)
const charge='N₂O '+Math.round(vehicles.charge)
if($('nitro').textContent!==charge)$('nitro').textContent=charge
s=s||stickX
if(!riding)f=f||stickY
if(drive){
 const command=pack.drive(s||f<0||keys.Space,v,h)
 if(command){f=command.f;s=command.s}
}
$('ui').classList.toggle('driving',riding)
$('pad').classList.toggle('driving',riding)
$('pad').classList.toggle('boating',boating)
const brakeLabel=boating?'BRAKE':'DRIFT'
if(driftButton.textContent!==brakeLabel)driftButton.textContent=brakeLabel
boat.update(dt,f,s,keys.Space,time)
$('pad').classList.toggle('airborne',air.active)
if(air.active){
 visuals.update(qualityMode==='Low',lighting.night||0)
 $('cluster').hidden=true
 air.update(dt,f,s,cam,time)
 if(air.plane)orbit=air.craft.rotation.y
 const position=air.craft.position
 odometer('flown',position)
 vehicles.tick(dt,position,true,lighting.night);city.tick(dt,position,time,false,false)
 spin(time);fly(time);updatePeople(dt,position,false,0)
 patrol.update(dt,position,true,50)
 attacks.update(dt,true,keys)
 cam+=diff(orbit-cam)*(1-Math.exp(-dt*5))
 const pull=(zoom?1.6:1)*max(1,.73/C.aspect)
 const focus=position.clone();focus.y+=1.3
 const altitude=position.y/62
 const eye=focus.clone().add(new V(sin(cam)*18*pull,(air.plane?6+altitude*3:7+altitude*18)*pull,cos(cam)*18*pull))
 C.position.lerp(eye,1-Math.exp(-dt*6));C.lookAt(focus)
 sun.position.copy(focus).add(new V(-32,46,19));sun.target.position.copy(focus)
 sceneEvents.tick(dt,position,false);jobs.update(dt,position,false,time,0);map(position)
 $('street').textContent=(air.plane?'Skylark · ':'Bay Air · ')+Math.round(position.y)+'m'
 $('promptBox').style.display='flex';$('promptBox').innerHTML='<kbd>E</kbd> '+air.label
 $('hint').innerHTML=air.plane?'A D　 Bank<br>W S　 Speed<br>E　 Return': 'W A S D　 Fly<br>Drag　 Look around<br>E　 Land on clear ground'
 $('speed').hidden=true
 lastPrompt=lastHint=lastStreet=null
 lighting(time,position,false);drawScene();requestAnimationFrame(frame);return
}
vehicles.tick(dt,p,riding,lighting.night)
if(boating){
 h=boat.craft.rotation.y
 if(!drag&&abs(boat.speed)>1)orbit*=Math.exp(-dt*3)
}else if(drive){
burnout=!vehicles.rider&&keys.Space&&f>0&&abs(v)<1.5&&!tricks.flying
if(burnout){v=slide=0}
const afloatNow=afloat(p.x,p.z)
if(afloatNow){v*=Math.exp(-dt*.52);slide*=Math.exp(-dt*3)}
const motion=handle(dt,vehicles.model,jobs.boost*boost*(1-vehicles.damaged*.0035)*(phone.cheat('ZOOMIES')?1.55:1),burnout?0:f,s,keys.Space,v,turn,slide,h,vehicles.suspension)
const {brake,yaw}=motion
braking=brake||keys.Space
v=motion.v;turn=motion.turn;slide=motion.slide
a.rotation.y=h=motion.heading
dx=motion.dx;dz=motion.dz
car.rotation.order='YXZ'
const lean=vehicles.bike?max(-.47,min(.47,yaw*v*.013)):max(-.09,min(.09,-yaw*v*(vehicles.suspension===1?.001:vehicles.suspension===2?.003:.002)))
car.rotation.z=roll(lean,dt,vehicles.bike?19:13)
car.rotation.x=pitch(brake?Math.sign(v)*.052:-f*.018,dt,14,landing)
landing=0
for(let w of wheels){w.rotation.x-=dt*(burnout&&w.parent.position.z>0?24:v)/(.408*w.parent.scale.y);if(w.parent.position.z<0)w.parent.rotation.y=turn*.48}
for(let l of lights)l.material.color.set(brake||keys.Space?0xff9871:0xef1a0b)
if(!drag&&abs(v)>1)orbit*=Math.exp(-dt*3)
}else if(s||f){
let angle=cam+Math.atan2(s,f);a.rotation.y+=diff(angle-h)*(1-Math.exp(-13*dt))
let speed=(afloat(p.x,p.z)?keys.ShiftLeft?5:3.2:keys.ShiftLeft?8:4.7)*min(1,Math.hypot(s,f))*(phone.cheat('ZOOMIES')?1.9:1);dx=-sin(angle)*speed;dz=-cos(angle)*speed;steps+=dt*speed*3
}
function damageCar(){
 if(vehicles.crash(v)){
  music.note(130,.28,.22,'sawtooth',.16)
  jobs.toast('Condition '+(100-vehicles.damaged)+'% · Repair in Garage')
 }
}
function impact(){
 damageCar();v*=-.23;slide=0
}
function hit(x,z){
if(drive)return ruins.contact(x,z,v)||footprint(x,z,h,vehicles.bike,driveHit)||vehicles.contact(x,z,h,vehicles.bike,p)
let d=new V(x,0,z).sub(car.position).applyAxisAngle(new V(0,1,0),-car.rotation.y)
return ruins.blocks(x,z,.35)||panels.blocks(x,z,.35)||vehicles.hit(x,z,.32)||footBlocked(x,z,.37)||abs(d.x)<(vehicles.bike?.83:1.36)&&abs(d.z)<(vehicles.bike?1.58:2.52)}
if(drive&&hit(p.x,p.z))a.rotation.y=h=oldH
for(let k=0;!boating&&k<4;k++){
 if(drive&&vehicles.contact(p.x+dx*dt/4,p.z+dz*dt/4,h,vehicles.bike)){
  const pace=vehicles.push(p,h,vehicles.bike,dx,dz,dt/4)
  if(pace){
   damageCar()
   const scale=pace/Math.hypot(dx,dz)
   v=Math.sign(v)*min(abs(v),pace);slide*=scale;dx*=scale;dz*=scale
   continue
  }
 }
if(!hit(p.x+dx*dt/4,p.z))p.x+=dx*dt/4;else if(drive&&abs(dx)>abs(dz)){impact();break}
if(!hit(p.x,p.z+dz*dt/4))p.z+=dz*dt/4;else if(drive&&abs(dz)>=abs(dx)){impact();break}}
const swimming=!riding&&afloat(p.x,p.z)
odometer(boating||drive&&afloat(p.x,p.z)?'sailed':drive?'driven':swimming?'swum':'walked',p)
if(!riding)p.y=swimming?-.95+.04*sin(time*6):elevation(p.x,p.z,lawns)
pawTrail(p,h,!riding&&(s||f))
fx.tick(dt,drive,v,slide,burnout,view)
const airborne=tricks.flying
tricks.update(dt,drive,v,slide)
buoy(dt,time,drive,v,tricks.flying)
if(airborne&&!tricks.flying&&drive)landing=-Math.sign(v)*min(2,abs(v)*.085)
spin(time);fly(time);updatePeople(dt,p,drive,v,!boating&&patrol.wanted)
const speed=boating?boat.speed:v
city.tick(dt,p,time,!riding,!jobs.onJob&&!patrol.wanted&&!boating)
panels.tick(dt,p,drive,v)
const covered=!riding&&!s&&!f&&(patrol.wanted||arms.slot||sceneEvents.raid||updatePeople.crowd.some(w=>w.rival&&!w.down&&!w.defeated&&w.root.position.distanceToSquared(p)<144))&&!keys.KeyF&&!keys.KeyG&&attacks.resting&&
 (blocks.some(([a,b,w,d])=>abs(p.x-a)<w+1.25&&abs(p.z-b)<d+1.25)||vehicles.hit(p.x,p.z,1.18)||distance()<2.7||panels.blocks(p.x,p.z,1.15))
rescue.covered=covered;patrol.covered=covered
$('cover').hidden=!covered
if(!boating)rescue.tick(dt,p,drive,v,time)
if(!fall&&(surrendered||rescue.dead||patrol.update(dt,p,riding,riding?speed:Math.hypot(dx,dz),updatePeople.officerDistance))){
 fall={dead:rescue.dead,left:surrendered&&!rescue.dead?0:1.5}
 stats.add(fall.dead?'knockouts':'busts');news.report(fall.dead?'vet':'collared',{place:hereName()})
 if(fall.left){
  stage.show(fall.dead?'dead':'busted',fall.dead?'DOG TIRED':'COLLARED',fall.dead?'Next stop · Bay Hospital':'Next stop · Bay County Lockup',2.5)
  R.domElement.style.filter='grayscale(.9) contrast(1.06)';$('ui').classList.add('fallen')
 }
}
if(fall&&(fall.left-=elapsed)<=0){
 if(boating)boat.reset()
 const dead=fall.dead,[x,z]=dead?stations.hospital:stations.police
 fall=null;R.domElement.style.filter='';$('ui').classList.remove('fallen')
 if(dead||surrendered)patrol.stop()
 surrendered=false
 endFares();failRush();endBounty();endCans();endMeat('The sausages were confiscated');endDash();endLift()
 rescue.reset();sceneEvents.reset();clearInput();jobs.cancel('Job failed');drive=false;S.add(dog);reset();tricks.clear()
 dog.position.set(x,0,z);C.position.set(0,0,0)
 if(!vehicles.hit(x+2.6,z,1.6))car.position.set(x+2.6,0,z)
 if(dead){
  const bill=min(250,Math.floor(jobs.cash*.1))
  if(bill&&jobs.spend(bill))stats.add('fines',bill)
  jobs.toast('Recovered at hospital'+(bill?' · Vet bill $'+bill:''))
 }else jail.open()
 requestAnimationFrame(frame);return
}
const visit=fall?null:wash.tick(dt,time,car.position,drive,v,{level:patrol.level,seen:patrol.seen,cash:jobs.cash,damage:vehicles.damaged})
if(visit?.paid){
 jobs.spend(visit.paid);vehicles.paint(nextPaint(vehicles.color));vehicles.repair()
 if(visit.cleared){patrol.stop('RESPRAYED');news.report('respray')}
 stats.add('resprays');music.note(700,.3,.13,'sine',1.6)
 stage.show('bonus','FRESH COAT',(visit.cleared?'Heat lost · ':'Good as new · ')+'$'+visit.paid,2.2)
 jobs.toast('Wag & Wax · -$'+visit.paid)
}else if(visit?.hint)jobs.toast(visit.hint)
if(drive&&vehicles.damaged>=100){
 const exit=p.clone()
 outer:for(let radius of [3,5,2,7])for(let i=0;i<16;i++){
  const x=p.x+radius*sin(i*P/8),z=p.z+radius*cos(i*P/8)
  if(!footBlocked(x,z,.37)&&!vehicles.hit(x,z,.37)){exit.set(x,0,z);break outer}
 }
 clearInput();drive=false;v=turn=slide=0
 S.add(dog);dog.position.copy(exit);dog.rotation.y=h
 vehicles.destroy();tricks.clear();orbit=cam
 jobs.toast('Wrecked! Find a ride · Reset to recover')
 requestAnimationFrame(frame);return
}
let walk=!riding&&(s||f)
const onBike=drive&&vehicles.rider
body.scale.y+=( (covered?.76:1)-body.scale.y)*(1-Math.exp(-dt*17))
body.rotation.z=fall?.dead&&!riding?1.45:drive&&vehicles.closed?.39:0
stride(legs,swimming?time*10:steps,walk||swimming,!!keys.ShiftLeft)
legs.forEach((l,i)=>{
 const front=i%2===0
 if(onBike&&front)l.rotation.x=.96
 l.rotation.z=onBike&&front?(i<2?-.43:.43):0
})
body.position.y=fall?.dead&&!riding?.24:walk?(keys.ShiftLeft?.09:.042)*abs(cos(steps)):sin(time*3)*.011
tail.rotation.z=.55*sin(time*10);style.look=onBike?turn*.38:!riding&&!walk&&distance()<3.65?-.76:0;head.rotation.z=.09*sin(time*2)
for(let b of bones)if(b.visible){b.rotation.y=time*1.7;b.position.y=1.25+.17*sin(time*3)
if(Math.hypot(b.position.x-p.x,b.position.z-p.z)<(drive?2.45:1.28)){b.visible=false;music.note(540,.23,.14,"sine",2);jobs.earn(50);$('count').textContent=++score===12?'BAY CHAMP!':score+' / 12';stats.peak('bones',score)}}
// Look at the lift from the street side when the default camera would be inside it.
if(!riding&&rail.near(p)&&cos(orbit)>.1&&!drag){
 cam=orbit=P;C.position.set(0,0,0)
}
cam+=diff(orbit+(riding?h:0)-cam)*(1-Math.exp(-dt*5))
let focus=p.clone();focus.y=!riding&&rail.near(p)?1.86:boating?1.18:drive?(vehicles.bike?1.26:1.12)+car.position.y*.7:.9+p.y
if(!riding&&distance()<3.65)focus.lerp(new V(car.position.x,1,car.position.z),C.aspect<.8?.76:.59)
let d=(!riding&&rail.near(p)?6.2:boating?8.6+abs(speed)*.067:drive?(vehicles.bike?5.25:6.85)+abs(v)*.062:distance()<3.65?5.68:4.2)*((drive?view===1:zoom)?1.47:1)*max(1,1.23/C.aspect)
let goal=focus.clone().add(new V(sin(cam)*d,d*(boating?.45:drive?.391:.285),cos(cam)*d))
if(shot.mix){
 const angle=h+1.12*shot.mix
 goal.lerp(new V(focus.x+sin(angle)*d*1.16,focus.y+.64,focus.z+cos(angle)*d*1.16),shot.mix)
}
if(drive&&view===2){
 goal.copy(p).add(new V(-sin(h)*1.18,vehicles.rider?1.9:vehicles.model.name==='Bigfoot'?2.17:1.69,-cos(h)*1.18))
 focus.copy(p).add(new V(-sin(h)*14,1.25,-cos(h)*14))
 C.position.copy(goal)
}else if(drive&&view===3)goal.copy(focus).add(new V(sin(h+.95)*d*1.46,d*.44,cos(h+.95)*d*1.46))
if(!drive||view!==2)for(let k=1;k<=20;k++){let q=focus.clone().lerp(goal,k/20);if(cameraBlocks.some(([x,z,w,d])=>abs(q.x-x)<w+.3&&abs(q.z-z)<d+.3)){goal.lerpVectors(focus,goal,max(.18,(k-1)/20));break}}
if(intro&&time<3.25&&!walk&&!riding&&!drag){
 const sweep=(1-time/3.25)**2
 goal.lerp(new V(.7,5.3,car.position.z+9.5),sweep)
}
// During a Tin Can Alley round the camera looks past the dog to the row of targets.
if(canView>.01){focus.z-=(p.z-canRow)*.42*canView;focus.y+=.5*canView}
C.position.lerp(goal,now<100||!C.position.length()?1:1-Math.exp(-dt*10));C.lookAt(focus)
visuals.update(qualityMode==='Low',lighting.night||0)
C.updateMatrixWorld();attacks.update(dt,riding,keys,drive&&!boating)
sun.position.copy(focus).add(new V(-32,46,19));sun.target.position.copy(focus)
sceneEvents.tick(dt,p,!riding);jobs.update(dt,p,drive,time,speed);hustleTick(dt,elapsed,p);noseTick(dt,p);bountyTick(dt,p);treatTick(dt,p);trapTick(dt,p);alleyTick(dt,p);meatTick(dt,p);dashTick(dt,p);liftTick(elapsed);map(p)
let {x,z}=p
const ashore=!boating&&!afloat(x,z)
const street=!boating&&afloat(x,z)?(drive?'Bay crossing':'Swimming'):boating&&!(x>355&&x<550&&z>105||x>405&&x<495&&z>55)?(boat.jet?'Ripple · Jet ski':'Salty · Speedboat'):placeName(x,z)
if(street!==lastStreet){
 $('street').textContent=street;lastStreet=street
 if(ashore&&stats.mark('places',street))stage.card(street,'Discovered · '+stats.count('places')+' of '+atlasNames().length)
}
if(riding)stats.peak('topSpeed',Math.round(abs(speed)*3.6))
$("speed").style.bottom=help?"auto":"";$("speed").style.top=help?"18%":"";$("speed").hidden=!riding;const kmh=Math.round(abs(speed)*3.6)
const damage=drive?vehicles.damaged:0
if(riding&&lastSpeed!==kmh+damage*1000){
 lastSpeed=kmh+damage*1000
 $('speed').innerHTML=kmh+' <b>KM/H</b>'+(damage?'<i style="width:'+((100-vehicles.damaged)*.9)+'%"></i>':'')
}
const nearby=riding?null:vehicles.nearest()
const venue=!riding&&rooms.near(p)
let msg=!riding&&rail.near(p)?'<kbd>E</kbd> '+rail.label(p):venue?'<kbd>E</kbd> Enter '+venue.name:!riding&&don.near(p)?'<kbd>E</kbd> '+(jobs.returning?'Collect pay':'Talk to Don'):!riding&&sceneEvents.prompt?'<kbd>E</kbd> '+sceneEvents.prompt:boating?(boat.label?'<kbd>E</kbd> '+boat.label:''):!drive&&boat.ready()?(boat.jet?'<kbd>E</kbd> Ride jet ski':'<kbd>E</kbd> Board speedboat'):!drive&&air.ready()?(air.plane?'<kbd>E</kbd> Fly Skylark':'<kbd>E</kbd> Fly helicopter'):drive?abs(v)<2&&!tricks.flying?'<kbd>E</kbd> '+(vehicles.rider?'Dismount':'Exit car'):'':nearby?'<kbd>E</kbd> '+(nearby.route?'Hijack':nearby.k===5?'Ride bike':nearby.k===6?'Steal cruiser':'Take car'):distance()<3.65?'<kbd>E</kbd> '+(vehicles.rider?'Ride bike':'Enter car'):''
if(msg!==lastPrompt){lastPrompt=msg;$('promptBox').style.display=msg?'flex':'none';$('promptBox').innerHTML=msg}
if(lastHint!==drive+2*help+4*boating+8*vehicles.cruiser){lastHint=drive+2*help+4*boating+8*vehicles.cruiser;$('hint').innerHTML=(boating?'W A S D　 Steer & throttle<br>Space　 Brake　 ·　 E　 Dock':drive?'W A S D　 Drive<br>Space　 Handbrake<br>G　 Fire　 ·　 X　 Horn' + (vehicles.cruiser?'<br>L　 Siren':''):'W A S D　 Move<br>F　 Punch　 ·　 G　 Shoot<br>Q　 Weapons　 ·　 1–5　 Swap')+'<br>O　 Photo mode<br>M　 Map & jobs<br>C　 Camera　 ·　 H　 Help'+(help?'<br>Drag　 Look around<br>Shift　 Run　 ·　 R　 Reset<br>Stop to exit with E<br>Collect 12 golden bones':'')}
lighting.rider=vehicles.rider;lighting(time,p,drive)
const wet=drive&&!afloat(p.x,p.z)&&qualityMode!=='Low'?lighting.rain:0
reflected(car.position,car.rotation.y,wet,lighting.night,braking,vehicles.bike,time)
spray(dt,car.position,car.rotation.y,v,slide,wet,lighting.night,R.domElement.height,vehicles.bike)
drawScene();if($('loading')){$('loading').remove();$('opening').classList.add('play')}requestAnimationFrame(frame)}
requestAnimationFrame(frame)

function terrainMap(m){
m.fillStyle='#34bed4';m.fillRect(-600,-800,2600,1500);m.strokeStyle='#ffae52';m.lineWidth=2;m.strokeRect(-205,-425,1715,735);m.lineWidth=1;m.fillStyle="#fff5df";m.fillRect(-8,-306,364,100);m.fillRect(344,-206,12,50);for(let z=-206;z<-106;z++)m.fillRect(causeway(z)-6,z,12,1.7);m.fillStyle="#aec7cb";m.fillRect(0,-299,350,26);m.fillStyle='#f6d990';m.fillRect(-24,-114,136,228);m.fillStyle='#fff5df';m.fillRect(-6,-106,112,212);m.fillRect(144,-156,412,312);for(const z of [-100,0,100])m.fillRect(106,z-6,38,12)
districtMap(m);regionalMap(m);m.fillStyle='#f07723'
for(const [x,z,side] of jumps)m.fillRect(x-(side?5:2),z-(side?2:5),side?10:4,side?4:10)
m.fillStyle='#859fa6';m.fillRect(-45,-3,40,6);for(const plot of blocks){
 const [x,z,w,d]=plot
 m.fillStyle=plot.walkable?'#a2d993':'#859fa6'
 m.fillRect(x-w,z-d,w*2,d*2)
}
for(const [x,z,w,d] of footprints){
 m.fillStyle=x>700?'#b49a47':'#708395'
 m.fillRect(x-w,z-d,w*2,d*2)
}
for(const z of [-82,79]){
 m.fillStyle='#968a78';m.beginPath();m.arc(-24,z,11,0,2*P);m.fill()
 m.fillStyle='#faf3db';m.beginPath();m.arc(-24,z,4,0,2*P);m.fill()
 m.fillStyle='#ee5443';m.beginPath();m.arc(-24,z,2,0,2*P);m.fill()
}
}
function land(m){
if(m===ctx)m.drawImage(terrain,tileX-384,tileZ-384)
else terrainMap(m)
rail.draw(m);wash.draw(m);loot.draw(m);drawStalls(m);drawTraps(m);drawAlley(m);drawMeat(m);drawDash(m);drawMark(m);ruins.draw(m);crews.draw(m);city.draw(m);air.draw(m);boat.draw(m);sceneEvents.draw(m);rooms.draw(m);rescue.draw(m);arms.draw(m);if(m!==ctx)don.draw(m)
}
