import {Mesh,MeshBasicMaterial,RingGeometry} from 'three'
import {furniture} from './wrecks.js'

export const stations={hospital:[44,25],police:[94,-75]}
const types=[
 {name:'Health',color:0xef3955,ink:'#ee3450',glyph:'+'},
 {name:'Armor',color:0x2077dd,ink:'#2077dd',glyph:'A'},
 {name:'Ammo',color:0xf6ad15,ink:'#bb7410',glyph:'III'}
]
function vitals($){
 if(typeof document==='undefined')return ()=>{}
 const el=document.createElement('div'),style=document.createElement('style')
 style.textContent=`
 #vitals{position:absolute;left:3%;top:calc(3% + clamp(75px,5vw + 29px,115px));display:flex;gap:9px;background:#102338ec;padding:4px 9px;border-radius:9px;font-size:17px}
 #vitals span{display:flex;align-items:center;gap:4px}
 #vitals svg{width:13px;height:13px}
 @media(any-pointer:coarse),(max-width:780px){
  #vitals{top:calc(3% + 79px + min(21vw,18vh));font-size:14px;gap:6px;padding:2px 6px}
 }
 @media(max-height:410px){#vitals{top:calc(3% + 70px);left:calc(3% + 12px + min(21vw,18vh));flex-direction:column;gap:2px}}
 @media(max-height:370px){#vitals{left:calc(3% + 57px)}}
 `
 document.head.append(style)
 el.id='vitals'
 el.innerHTML='<span><svg viewBox="0 0 20 20"><path fill="#ff5266" d="M1 5Q4 -2 10 4Q16 -2 19 5Q21 10 10 19Q-1 10 1 5"/></svg><output></output></span><span><svg viewBox="0 0 20 20"><path fill="#51ccff" d="M10 0L19 4V10Q18 16 10 20Q2 16 1 10V4Z"/></svg><output></output></span>'
 $('ui').append(el)
 const [life,shield]=el.querySelectorAll('output')
 return (hp,armor)=>{
  life.value=hp;shield.value=armor
  el.setAttribute('aria-label','Health '+hp+', armor '+armor)
  el.style.background=hp<=25?'#831d30':''
 }
}

export function response({S,group,box,cyl,batch,sign,people,blocked,vehicles,jobs,arms,music,$,rep=()=>0}){
 const paint=vitals($),hunters=[],loot=[],props=furniture({S,group,box,cyl,batch,blocked,note:music.note})
 let covered=false,hp=100,armor=0,immune=0,hunt=22,age=0
 function hurt(amount){
  if(immune>0||amount<=0||!hp)return false
  if(covered)amount=Math.ceil(amount*.45)
  const absorbed=Math.min(amount,armor)
  armor-=absorbed;hp=Math.max(0,hp-amount+absorbed);immune=1.1
  music.note(145,.21,.16,'triangle',.31);paint(hp,armor)
  return true
 }
 people.hurt=hurt
 function retire(){
  for(const hunter of hunters)people.retire(hunter)
  hunters.length=0;hunt=68
 }
 function reset(){
  retire();covered=false;hp=100;armor=0;immune=2;hunt=22;paint(hp,armor)
 }
 paint(hp,armor)
 for(const [i,[x,z]] of Object.values(stations).entries()){
  const g=group(S,x-1.12,0,z),color=types[i].color
  g.name=i?'police station':'hospital'
  for(const side of [-1,1])box(g,color,-.1,1.56,side*2.58,.29,3.12,.23)
  box(g,color,0,3.41,0,1.58,.5,6.7)
  box(g,0xfff9ee,.7,3.14,0,.1,.12,6.5)
  sign(g,i?'POLICE':'BAY HOSPITAL',.81,3.41,0,6.34,.85,'white',types[i].ink,Math.PI/2)
  batch(g,true)
 }
 const templates=types.map(({color},i)=>{
  const g=group(S)
  if(i===0){
   box(g,color,0,0,0,.95,.75,.45,.1)
   box(g,0xffffff,0,0,0,.61,.16,.48)
   box(g,0xffffff,0,0,0,.16,.59,.48)
  }else if(i===1){
   box(g,color,0,0,0,.81,.69,.38,.08)
   for(const side of [-1,1])box(g,color,side*.26,.39,0,.21,.29,.31,.05)
   box(g,0x9ee7ff,0,.12,0,.53,.105,.403)
   box(g,0x11355a,0,-.18,0,.83,.16,.4)
  }else{
   box(g,0x514437,0,-.18,0,.93,.44,.54,.062)
   for(const x of [-.27,0,.27]){
    cyl(g,color,x,.22,0,.102,.51)
    cyl(g,0xda6432,x,.53,0,.095,.17,.02)
   }
  }
  batch(g,true);S.remove(g)
  const halo=new Mesh(new RingGeometry(.72,.82,24),new MeshBasicMaterial({color,side:2}))
  halo.rotation.x=-Math.PI/2;halo.position.y=-.55;g.add(halo)
  return g
 })
 for(const [i,coords] of [
  [[-5.55,10],[44,32],[95,-55],[154,-33],[255,73],[394,25],[505,-90],[655,28],[794,-110]],
  [[5.35,-26],[54,-16],[94,-68],[205,21],[304,86],[405,-87],[545,65],[604,-78],[745,26]],
  [[-5.57,36],[45,-37],[96,34],[195,52],[305,-32],[356,22],[455,-66],[554,76],[695,-29],[805,76]]
 ].entries())for(const [x,z] of coords){
  if(blocked(x,z,.44))continue
  const g=templates[i].clone();g.name=types[i].name+' pickup';g.position.set(x,.82,z)
  S.add(g);loot.push({g,i,x,z,cool:0})
 }
 function collect(i){
  let gain=0
  if(i===0){gain=Math.min(40,100-hp);hp+=gain}
  if(i===1){gain=Math.min(50,100-armor);armor+=gain}
  if(i===2)gain=arms.refill()
  if(!gain)return false
  paint(hp,armor);jobs.toast(types[i].name+' +'+gain)
  music.note(535,.23,.12,'sine',1.72)
  return true
 }
 const obstructed=(x,z,r)=>blocked(x,z,r)||vehicles.hit(x,z,r)
 function bounty(dt,p,drive){
  if(rep()<4){if(hunters.length)retire();return}
  if(!hunters.length){
   if(drive||(hunt-=dt)>0)return
   hunt=4
   for(let k=0;k<16&&hunters.length<2;k++){
    const a=k*2.4,x=p.x+Math.cos(a)*19,z=p.z+Math.sin(a)*19
    let free=true
    for(let j=1;j<=19;j++)if(obstructed(p.x+(x-p.x)*j/19,p.z+(z-p.z)*j/19,.33)){free=false;break}
    if(free)hunters.push(people.deploy('hunter',x,z))
   }
   if(hunters.length){jobs.toast('Bounty hunters spotted · Escape or fight');age=0}
  }
  age+=dt
  if(age>35||hunters.every(w=>w.defeated||w.root.position.distanceTo(p)>42)){retire();return}
  for(const w of hunters){
   const d=people.chase(w,p,dt,obstructed,drive?2.35:.91)
   if(!drive&&d<1.35)hurt(24)
  }
 }
 function tick(dt,p,drive,v,time){
  immune-=dt
  props(dt,p,drive,v)
  for(const item of loot){
   const {x,z,g,i}=item,d=(x-p.x)**2+(z-p.z)**2
   item.cool=Math.max(0,item.cool-dt)
   g.visible=!item.cool&&d<55*55
   if(!g.visible)continue
   g.position.y=.83+.06*Math.sin(time*3+x);g.rotation.y=time*1.7
   if(!drive&&hp&&d<2.25&&collect(i)){g.visible=false;item.cool=55}
  }
  bounty(dt,p,drive)
 }
 function draw(m){
  function badge(x,z,c,label,size){
   m.fillStyle=c;m.beginPath();m.arc(x,z,size,0,7);m.fill()
   m.fillStyle='white';m.font='bold '+(size*1.57)+'px sans-serif';m.textAlign='center';m.fillText(label,x,z+size*.52)
  }
  for(const {x,z,i,cool} of loot)if(!cool)badge(x,z,types[i].ink,types[i].glyph,3.2)
  badge(...stations.hospital,'#bb1739','H',5)
  badge(...stations.police,'#1744a3','P',5)
  for(const w of hunters)if(!w.defeated)badge(w.root.position.x,w.root.position.z,'#8f2a12','!',3)
 }
 function heal(){hp=100;armor=100;paint(hp,armor)}
 // A street treat fills health and leaves armour alone.
 function feed(){if(hp>0){hp=100;paint(hp,armor)}}
 return {tick,draw,hurt,heal,feed,reset,set covered(value){covered=value},get dead(){return hp<=0},get health(){return hp},get armor(){return armor}}
}
