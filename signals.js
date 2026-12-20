import {MeshBasicMaterial} from 'three'
export const junctions=[[0,0],[0,-50],[0,50],[50,0],[50,-50],[100,0],[150,-100],[200,0],[250,0],[300,100],[350,0],[600,0],[650,50]]
for(const x of [400,450,500])for(const z of [-100,0,100])junctions.push([x,z])
const grid=new Set(junctions.map(([x,z])=>x*1000+z))
export function signal(t,horizontal){
 const phase=(t+(horizontal?12:0))%24
 return phase<9?'green':phase<11?'amber':'red'
}
export function stopAt(t,p,x,z){
 const a=Math.round(p.x/50)*50,b=Math.round(p.z/50)*50
 if(!grid.has(a*1000+b))return false
 const across=Math.abs(x-p.x)>Math.abs(z-p.z)
 const d=across?(a-p.x)*Math.sign(x-p.x):(b-p.z)*Math.sign(z-p.z)
 return d>=9.6&&d<10.8&&signal(t,across)!=='green'
}
export function signals({S,group,box,batch,white,dark}){
 const sets=[false,true].map(()=>[0x39ff96,0xffb320,0xff303b].map(color=>new MeshBasicMaterial({color})))
 const lights=junctions.map(([x,z])=>{
  const root=group(S,x,0,z)
  for(let i=0;i<4;i++){
   const arm=group(root)
   arm.rotation.y=i*Math.PI/2
   box(arm,dark,-5.2,2.4,6.6,.15,4.8,.15)
   box(arm,dark,-3.6,4.8,6.6,3.35,.15,.15)
   box(arm,dark,-2,4.03,6.6,.64,1.58,.44)
   for(let j=0;j<3;j++)box(arm,sets[i%2][j],-2,3.56+.47*j,6.84,.35,.34,.06)
   for(let j=-4;j<=4;j++)box(arm,white,j,.064,6,.47,.02,1.85)
   box(arm,white,-2.3,.063,7.56,4.6,.018,.23)
  }
  batch(root,true)
  return root
 })
 return (t,p)=>{
  for(const light of lights)light.visible=light.position.distanceToSquared(p)<110**2
  sets.forEach((lamps,i)=>{
   const phase=signal(t,i)
   lamps.forEach((mat,j)=>mat.color.set([0x39ff96,0xffb320,0xff303b][j]).multiplyScalar(['green','amber','red'][j]===phase?1.8:.055))
  })
 }
}
export const services=[
 {name:'Shuttle',color:0x00b8a1,power:10,steer:.91,grip:15},
 {name:'Ambulance',color:0xfff9ec,power:15,steer:.98,grip:13},
 {name:'Courier',color:0xff9e27,power:13,steer:1,grip:13}
]
export function service(g,k,paint,{box,sign,dark,white,glass},active){
 const bus=k===11,ambulance=k===12,accent=ambulance?0xf2384c:bus?white:0x412761
 const lamps=[]
 if(!active)for(const side of [-1,1])for(const end of [-1,1]){
  box(g,dark,side*.96,.39,end*1.39,.33,.79,.79,.16)
  box(g,white,side*1.14,.39,end*1.39,.03,.35,.35)
 }
 box(g,paint,0,1.52,0,2.02,1.9,4.35,.15)
 box(g,glass,0,1.72,-2.16,1.82,.94,.06)
 box(g,dark,0,.54,-2.21,1,.25,.07)
 for(const i of [-1,1]){
  box(g,accent,1.018*i,1.1,0,.03,.24,4.12)
  box(g,glass,1.02*i,1.77,-1.47,.05,.91,1.04)
  if(bus)for(let j=0;j<3;j++)box(g,glass,i*1.02,1.77,-.41+j,.05,.91,.89)
  else sign(g,ambulance?'✚  EMS':'BAY POST',i*1.03,1.79,.57,2.4,.62,'white',ambulance?'#da2433':'#49245b',i*Math.PI/2)
  box(g,white,.71*i,.83,-2.18,.38,.2,.08)
  box(g,0xec3229,.84*i,.78,2.18,.21,.34,.08)
  box(g,glass,.44*i,1.75,2.18,.78,.62,.04)
  if(ambulance){
   const lamp=active?new MeshBasicMaterial():i===1?0xff1533:0x117cff
   box(g,lamp,i*.5,2.55,-1.49,.77,.18,.3)
   if(active)lamps.push(lamp)
  }
 }
 if(bus)sign(g,'01  PIER',0,2.3,-2.19,1.54,.26,'#ffdb68','#162239',Math.PI)
 return lamps
}
