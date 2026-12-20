import {MeshBasicMaterial} from 'three'
export const BIKE=5,CRUISER=6
export const stands=[
 [3.5,6,0,BIKE],[3.5,-24,0,CRUISER],[147,18,0,BIKE],[397,-25,0,CRUISER],
 [427,3.6,Math.PI/2,BIKE],[547,20,0,BIKE],[302,-32,0,CRUISER],[103,-228,0,BIKE]
]
export function motorcycle(g,paint,{group,box,cyl,white,dark}){
 const steel=0xb5c5cf,rubber=0x151824
 const rims=[]
 for(const i of [-1,1]){
  const rim=group(g,0,.36,i*.91)
  rims.push(rim)
  for(const [r,w,c] of [[.36,.25,rubber],[.269,.26,steel],[.206,.27,dark],[.08,.31,steel]]){
   cyl(rim,c,0,0,0,r,w,r,24).rotation.z=Math.PI/2
  }
  for(let k=0;k<4;k++)box(rim,steel,0,0,0,.285,.025,.43).rotation.x=k*Math.PI/4
  box(g,steel,i*.16,.72,-.79,.063,.91,.072).rotation.x=.3
  box(g,dark,i*.15,.45,.38,.063,.11,1.1).rotation.x=.19
  box(g,steel,i*.22,.4,.62,.12,.12,.99).rotation.x=-.16
  box(g,dark,i*.44,1.2,-.55,.27,.079,.084)
  box(g,paint,i*.385,1.37,-.59,.19,.12,.07)
  box(g,steel,i*.345,1.27,-.59,.038,.2,.046)
 }
 box(g,dark,0,.55,0,.41,.46,.96,.09)
 for(let k=0;k<4;k++)box(g,steel,0,.425+k*.081,-.12,.45,.037,.38)
 box(g,paint,0,.86,-.33,.47,.39,.69,.11).rotation.x=.26
 box(g,paint,0,.79,.49,.46,.21,1.04,.08).rotation.x=-.18
 box(g,rubber,0,.93,.35,.46,.13,.88,.06)
 box(g,white,0,.875,.981,.36,.1,.09)
 box(g,0xff2a25,0,.936,1,.32,.08,.08)
 box(g,paint,0,.83,-.97,.32,.09,.48,.035)
 box(g,steel,0,1.2,-.57,.88,.053,.056)
 cyl(g,white,0,1.05,-.89,.149,.16).rotation.x=Math.PI/2
 return rims
}

export function interceptor(g,{box,white,dark,sign,glass},active){
 box(g,glass,0,1.3,.19,1.75,.69,1.9)
 box(g,white,0,1.67,.18,1.86,.14,1.97)
 box(g,dark,0,1.8,.25,1.56,.12,.33)
 const lamps=[]
 for(const i of [-1,1]){
  const c=i===1?0x2295ff:0xff213d
  const lamp=active?new MeshBasicMaterial({color:c}):c
  box(g,lamp,i*.39,1.93,.25,.73,.2,.32)
  lamps.push(lamp)
  box(g,white,i*1.03,.75,.1,.04,.53,1.82)
  sign(g,'POLICE',i*1.06,.78,.13,1.64,.36,'#132140','white',i*Math.PI/2)
 }
 sign(g,'POLICE',0,1.36,1.16,1.56,.36,'white','#102139')
 box(g,dark,0,.69,-2.23,1.64,.14,.1)
 return lamps
}
