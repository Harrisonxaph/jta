import {saves} from './persistence.js'
import {Mesh,MeshBasicMaterial,RingGeometry} from 'three'

export const weapons=[
 {name:'Sidearm',short:'Pistol',source:'Standard issue',desc:'Unlimited ammo',range:25,delay:.31,kick:2.1,hz:700,tint:'#ffcc39',path:'M6 13h45l4 4v7H32l-5 8h-8l-2 9H5l5-17H6z'},
 {name:'Street SMG',short:'SMG',source:'Rival crews',desc:'Rapid fire · 20 m',range:20,delay:.115,kick:1.8,hz:540,pack:36,tint:'#ff7799',path:'M3 14h41v3h13v5H44v4h-9l4 14h-9l-4-14h-6l-3 12H7l4-12H3zM10 9h15v4H10z'},
 {name:'Scattergun',short:'Scatter',source:'Gang enforcers',desc:'Hits up to 3 · 12 m',range:12,delay:.78,kick:4,hz:220,pack:12,tint:'#b994ff',path:'M1 28l17-9h40v5H45v5H28v-4h-8L4 38H1zM21 14h37v4H21z'},
 {name:'Patrol carbine',short:'Carbine',source:'Police officers',desc:'Long range · 42 m',range:42,delay:.43,kick:3,hz:395,pack:24,tint:'#64dcff',path:'M1 17h34v2h15v2h10v4H35v3h-4l4 10h-9l-3-10h-4l-3 8H9l3-11L1 29zM17 10h17v5H17z'},
 // blast is the radius in metres. Rounds are lobbed and explode where they land.
 {name:'Fetch cannon',short:'Cannon',source:'Rusty’s supply',desc:'Explosive · 34 m',range:34,delay:1.05,kick:5,hz:120,pack:4,price:450,blast:5.4,tint:'#ff8a3d',path:'M2 15h30l7-6h21v24H39l-7-6h-7l-3 14h-9l3-14H2zM7 8h13v5H7z'}
]
export function icon(w){
 return '<svg viewBox="0 0 62 48" aria-hidden="true"><path fill="'+w.tint+'" d="'+w.path+'"/></svg>'
}
export function inventory(saved={}){
 const ammo=weapons.map((w,i)=>i===0?Infinity:Math.min(w.pack*4,Math.max(0,Math.floor(Number(saved?.ammo?.[i])||0))))
 let slot=Number.isInteger(saved?.slot)&&ammo[saved.slot]>0?saved.slot:0
 function equip(i){
  if(!ammo[i])return false
  slot=i
  return true
 }
 function collect(i){
  const before=ammo[i]
  ammo[i]=Math.min(weapons[i].pack*4,before+weapons[i].pack)
  if(!before)slot=i
  return ammo[i]-before
 }
 function fire(){
  const old=slot
  if(--ammo[slot]===0)slot=0
  return old
 }
 function fill(){
  for(const [i,w] of weapons.entries())if(i)ammo[i]=w.pack*4
 }
 return {ammo,get slot(){return slot},equip,collect,fire,fill}
}

// Held models and street pickups share the same silhouettes and accent colours.
export function weaponModel(parent,i,{group,box}){
 const g=group(parent),dark=0x192139,steel=0x52637a
 const tint=parseInt(weapons[i].tint.slice(1),16)
 const length=[.48,.64,.95,1.05,.86][i]
 box(g,dark,0,0,0,.16,.17,length,.026)
 box(g,tint,0,.066,0,.17,.084,length*.86,.018)
 box(g,dark,0,-.13,.1,.135,.23,.14,.017).rotation.x=-.21
 box(g,steel,0,0,-length/2-.065,.11,.1,.16)
 box(g,tint,0,0,-length/2-.15,.135,.125,.06)
 if(i===1||i===3)box(g,steel,0,-.17,-.12,.113,.31,.15).rotation.x=.23
 if(i===2)box(g,0xb87049,0,-.101,-.22,.187,.12,.36,.03)
 if(i===3)box(g,dark,0,.16,.07,.107,.13,.38,.026)
 if(i>1)box(g,steel,0,-.04,length/2,.12,.2,.28,.03)
 if(i===4){box(g,tint,0,.03,-length/2+.12,.3,.3,.46,.07);box(g,dark,0,.03,-length/2-.1,.24,.24,.06)}
 g.userData.muzzle=length/2+.19
 return g
}

export function arsenal({S,group,box,batch,$,clearInput,note,blocked,onLoot}){
 let saved
 try{saved=JSON.parse(saves.getItem('bay-arms'))}catch{}
 const bag=inventory(saved),menu=$('armory'),button=$('weapon'),drops=[]
 let pickupTime=0,serial=0
 function refresh(){
  const w=weapons[bag.slot]
  button.innerHTML=icon(w)+'<span>'+w.short+' · '+(bag.slot?bag.ammo[bag.slot]:'∞')+'</span>'
  button.title='Weapons (Q) · '+w.name
  try{saves.setItem('bay-arms',JSON.stringify({ammo:bag.ammo,slot:bag.slot}))}catch{}
 }
 function notify(text){$('pickup').textContent=text;pickupTime=2.5}
 function select(i){
  if(!bag.equip(i))return
  if(menu.open)menu.close()
  refresh();note(490,.095,.085,'triangle',1.5)
 }
 function toggle(){
  clearInput()
  if(menu.open){menu.close();return}
  const list=$('slots')
  list.replaceChildren()
  weapons.forEach((w,i)=>{
   const b=document.createElement('button')
   b.disabled=!bag.ammo[i]
   b.setAttribute('aria-pressed',String(i===bag.slot))
   b.innerHTML='<span>'+(i+1)+'</span>'+icon(w)+'<strong>'+w.name+'</strong><small>'+(b.disabled?'Find on '+w.source.toLowerCase():w.desc)+'</small><b>'+(b.disabled?'Locked':i?bag.ammo[i]+' rounds':'∞')+'</b>'
   b.onclick=()=>select(i)
   list.append(b)
  })
  menu.showModal()
 }
 button.onclick=$('closeArms').onclick=toggle
 const templates=weapons.map((w,i)=>{
  if(!i)return null
  const g=group(S),gun=weaponModel(g,i,{group,box})
  gun.rotation.y=Math.PI/2;gun.position.y=.22;gun.scale.setScalar(1.35)
  batch(g,true)
  const hoop=new Mesh(new RingGeometry(.72,.84,28),new MeshBasicMaterial({color:w.tint,side:2}))
  hoop.rotation.x=-Math.PI/2;hoop.position.y=-.46;g.add(hoop)
  S.remove(g)
  return g
 })
 function drop(w){
  if(!w.weapon)return
  if(drops.length>=20)S.remove(drops.shift().g)
  const g=templates[w.weapon].clone(),p=w.root.position
  for(let j=0;j<=8;j++){
   const x=p.x+Math.cos(j*.785)*(j===8?0:.88),z=p.z+Math.sin(j*.785)*(j===8?0:.88)
   if(!blocked(x,z,.37)||j===8){g.position.set(x,.69,z);break}
  }
  S.add(g)
  drops.push({g,i:w.weapon,life:75,point:[g.position.x,g.position.z]})
 }
 function update(dt,p,foot,t){
  button.hidden=!foot
  if(pickupTime>0&&(pickupTime-=dt)<=0)$('pickup').textContent=''
  for(let k=drops.length-1;k>=0;k--){
   const item=drops[k],{g,i}=item
   const distance=Math.hypot(p.x-g.position.x,p.z-g.position.z)
   item.life-=dt
   g.visible=distance<55&&(item.life>5||Math.sin(14*t)>0)
   g.rotation.y=t*1.85+k
   g.position.y=.68+.055*Math.sin(t*3+k)
   if(item.life>0){
    if(!foot||distance>1.55)continue
    const amount=bag.collect(i)
    if(i!==3)onLoot()
    if(!amount){S.remove(g);drops.splice(k,1);notify(weapons[i].name+' · Ammo full');continue}
    serial++
    refresh();note(630,.22,.14,'sine',1.7)
    notify(weapons[i].name+' +'+amount+' · '+(bag.slot===i?'Equipped':'Ammo'))
   }
   S.remove(g);drops.splice(k,1)
  }
 }
 function draw(m){
  for(const {g,i} of drops){
   m.beginPath();m.arc(g.position.x,g.position.z,3.5,0,7)
   m.fillStyle=weapons[i].tint;m.fill();m.strokeStyle='#152135';m.lineWidth=1;m.stroke()
  }
 }
 function fire(){
  const i=bag.fire()
  if(i)refresh()
  if(i!==bag.slot)notify('Empty · Back to sidearm')
  return i
 }
 refresh()
 return {grant(){bag.fill();refresh()},refill(){const i=bag.slot||1,n=bag.collect(i);refresh();return n},purchase(i,pay){if(bag.ammo[i]>=weapons[i].pack*4||!pay(weapons[i].price||125))return false;bag.collect(i);refresh();return true},fire,drop,update,draw,select,toggle,get crewDrop(){return drops.findLast(d=>d.i!==3)?.point},get slot(){return bag.slot},get paused(){return menu.open},get collected(){return serial}}
}
