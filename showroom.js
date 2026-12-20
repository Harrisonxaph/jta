import {APEX,RUMBLE,MAMMOTH,SPECTRE} from './motor.js'
import {BIKE,motorcycle} from './specials.js'

export const releases=[
 ['Scrambler','Dirt bike',BIKE,0xff8222,18,1.34,11,30,850],
 ['Wasp','Quad',BIKE,0xddf530,16,1.17,14,28,950],
 ['Bigfoot','Monster truck',MAMMOTH,0xf14c29,17,.74,14,29,2800],
 ['Sandcat','Desert truck',MAMMOTH,0xe5a44c,19,.93,12,33,1900],
 ['Alpine','Rally',APEX,0x2366f3,21,1.17,17,34,2050],
 ['Sidewinder','Drift',RUMBLE,0xb341d4,23,1.09,5.3,36,1750],
 ['Tempest','Track',SPECTRE,0x018f81,27,1.21,17,43,4200],
 ['Courier GT','Sport tourer',APEX,0x62899a,17,1.04,14,32,1350],
 ['Nightshift','Street',RUMBLE,0x282532,21,1,8,35,1500],
 ['Ridgeline','Rescue',MAMMOTH,0xd73027,14,.86,16,27,1400],
 ['Marlin','Coastal GT',APEX,0x13daba,18,1.12,12,35,1650],
 ['Firefly','Drag',RUMBLE,0xf8450a,28,.81,10,41,3000],
 ['Mirage','Hypercar',SPECTRE,0xf6e9db,30,1.06,14,46,4800],
 ['Crosswind','Trail bike',BIKE,0x00b8a7,20,1.29,12,33,1100],
 ['Mudskipper','Utility quad',BIKE,0x6b833f,14,1.1,16,26,1050],
 ['Silverline','Endurance',SPECTRE,0xacc4d1,24,1.16,16,40,3600]
].map(([name,type,base,color,power,steer,grip,maxSpeed,price])=>({name,type,base,color,power,steer,grip,maxSpeed,price,quad:type.includes('quad')||type==='Quad'}))

// One public Dutch auction per minute. Never charge more than the displayed quote.
export function lot(now=Date.now()){
 const id=Math.floor(now/60000),seconds=Math.floor(now/1000)%60
 const model=releases[id%releases.length]
 return {id,model,seconds:60-seconds,price:Math.floor(model.price*(.9-.08*Math.floor(seconds/10)))}
}
export function trail(g,paint,parts,model){
 const {group,cyl,box,dark,white}=parts
 if(!model.quad){
  const wheels=motorcycle(g,paint,parts)
  box(g,paint,0,.91,-1.06,.36,.075,.68).rotation.x=.13
  box(g,white,0,1.12,-.89,.38,.38,.09).rotation.x=.18
  for(const w of wheels)for(let i=0;i<14;i++){
   const angle=i*Math.PI/7
   box(w,dark,0,.36*Math.cos(angle),.36*Math.sin(angle),.265,.046,.09).rotation.x=angle
  }
  if(model.name==='Crosswind')for(const s of [-1,1])box(g,paint,s*.32,.76,.62,.27,.39,.61)
  return wheels
 }
 const wheels=[]
 box(g,dark,0,.58,0,.82,.39,1.78)
 box(g,paint,0,.81,-.43,.97,.36,.85,.1)
 box(g,dark,0,.94,.33,.51,.13,.95,.05)
 box(g,0xaaaeb8,0,1.14,-.38,.085,.52,.085)
 box(g,dark,0,1.36,-.38,1.12,.08,.08)
 for(const i of [-1,1]){
  box(g,white,i*.29,.83,-.87,.22,.13,.03)
  box(g,0xff2410,i*.32,.74,.91,.2,.11,.08)
  for(const j of [-1,1]){
   const w=group(g,i*.57,.37,j*.71)
   wheels.push(w)
   cyl(w,0x151721,0,0,0,.37,.38,.37,14).rotation.z=Math.PI/2
   cyl(w,0xbec5ce,0,0,0,.21,.4,.21,10).rotation.z=Math.PI/2
   box(w,dark,0,0,0,.41,.05,.35)
   box(g,paint,i*.56,.8,j*.7,.43,.09,.69)
  }
 }
 if(model.name==='Mudskipper')box(g,0x302a20,0,1,.88,1.26,.32,.54)
 return wheels
}
export function trimKit(g,model,{box,cyl,white,dark}){
 const accent=model.color===0xf6e9db?0xd33c38:0xffd139
 const truck=model.base===MAMMOTH
 const roof=truck?2.08:model.base===RUMBLE?1.71:model.base===APEX?1.57:1.44
 const wing=['Tempest','Silverline','Sidewinder','Mirage'].includes(model.name)
 for(const i of [-1,1]){
  box(g,accent,1.048*i,truck?.82:.55,0,.04,.095,1.85)
  if(wing){
   box(g,dark,.72*i,1.23,1.83,.08,.57,.19)
   box(g,accent,1.09*i,1.51,1.83,.045,.24,.46)
  }
  if(truck)box(g,dark,i*.68,2.1,0,.09,.12,1.14)
 }
 if(wing)box(g,dark,0,1.51,1.83,2.2,.09,.39)
 if(['Sandcat','Courier GT','Marlin'].includes(model.name)){
  box(g,dark,0,roof+.1,0,1.35,.17,1.45)
  box(g,model.name==='Marlin'?accent:0xb0becb,0,roof+.28,0,.75,.22,model.name==='Marlin'?3.76:1.57,.1)
 }else if(model.name==='Ridgeline'){
  box(g,white,0,2.22,0,1.45,.2,.36)
  box(g,white,0,1.56,1.38,1.76,.6,1.22)
  box(g,0xdc2421,0,1.56,2,.56,.14,.04)
  box(g,0xdc2421,0,1.56,2,.14,.5,.04)
 }else if(model.name==='Firefly'){
  for(const i of [-1,1])cyl(g,0xbabdc0,i*.86,1.24,1.73,.09,1.12)
 }else if(model.name==='Alpine'||model.name==='Bigfoot'){
  box(g,dark,0,roof+.08,0,1.6,.12,.19)
  for(const x of [-.6,-.2,.2,.6])cyl(g,white,x,roof+.21,0,.145,.2).rotation.x=Math.PI/2
 }else{
  const c=model.name==='Nightshift'?0xf63364:accent
  for(const i of [-1,1])box(g,c,.22*i,roof-.025,.1,.18,.027,.69)
 }
}
