// Tin Can Alley: a timed pop-up shooting round on the lawn of Sunset Commons.
// The shooter slides along a rope line; whatever stands straight ahead takes the shot.
export const site={x:470,z:130,depth:8,half:7.4,back:5.5}
export const stands=7,spacing=1.8,seconds=30,rate=5
export const kinds={can:{points:1,life:2.4},gold:{points:3,life:1.3},duck:{points:-3,life:2.4}}
export const tiers=[{name:'Bronze',score:12,pay:150},{name:'Silver',score:21,pay:350},{name:'Gold',score:30,pay:800}]
export const grade=score=>tiers.filter(t=>score>=t.score).length
export const medal=score=>tiers[grade(score)-1]?.name||''
export const standX=(i,s=site)=>s.x+(i-(stands-1)/2)*spacing
export const rowZ=(s=site)=>s.z-s.depth
// Shots only count from behind the rope, inside the lane.
export function inLane(x,z,s=site){return Math.abs(x-s.x)<=s.half&&z>=s.z-.2&&z<=s.z+s.back}
// Every point pays a little; each medal also pays once, the first time it is reached.
export function settle(best,score){
 const reached=grade(score)
 let bonus=0
 for(let i=grade(best);i<reached;i++)bonus+=tiers[i].pay
 return {grade:reached,pay:Math.max(0,score)*rate,bonus,record:score>best}
}
export function round({random=Math.random,length=seconds,count=stands,every=.8,gold=.12,duck=.34}={}){
 const slots=Array.from({length:count},()=>({kind:'',t:0,rest:0}))
 let state='idle',left=0,wait=0,score=0,hits=0,ducks=0,shown=0
 function clear(){for(const s of slots){s.kind='';s.t=s.rest=0}}
 function raise(){
  const open=[]
  for(let i=0;i<count;i++)if(!slots[i].kind&&slots[i].rest<=0)open.push(i)
  if(!open.length)return -1
  const i=open[Math.min(open.length-1,Math.floor(random()*open.length))],r=random()
  // The round opens on plain cans, and only one duck is ever up.
  const kind=shown<2?'can':r<duck?slots.some(s=>s.kind==='duck')?'can':'duck':r>=1-gold?'gold':'can'
  slots[i].kind=kind;slots[i].t=kinds[kind].life;shown++
  return i
 }
 return {
  slots,
  get state(){return state},get left(){return left},get score(){return score},get hits(){return hits},get ducks(){return ducks},
  get text(){return 'Tin Can Alley · '+score+(score===1?' pt':' pts')+' · '+Math.max(0,Math.ceil(left))+' s'},
  start(){
   if(state!=='idle')return false
   clear();state='live';left=length;wait=every;score=hits=ducks=shown=0
   return true
  },
  stop(){
   if(state==='idle')return false
   state='idle';clear()
   return true
  },
  // A shot at stand i. Returns what fell, or null when nothing was up.
  hit(i){
   const s=slots[i]
   if(state!=='live'||!s?.kind)return null
   const kind=s.kind,points=kinds[kind].points
   s.kind='';s.t=0;s.rest=.6
   score=Math.max(0,score+points)
   if(kind==='duck')ducks++;else hits++
   return {kind,points,score}
  },
  step(dt){
   if(state!=='live')return null
   left-=dt
   for(const s of slots){
    if(s.kind){if((s.t-=dt)<=0){s.kind='';s.rest=.4}}
    else if(s.rest>0)s.rest-=dt
   }
   if(left<=0){
    state='idle';clear()
    return {event:'over',score,hits,ducks}
   }
   if((wait-=dt)<=0){wait+=every;raise()}
   return null
  }
 }
}
