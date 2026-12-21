import {Vector3} from 'three'

// Short lines for bystanders, officers and cab passengers.
export const lines={
 greet:["Who's a good boy?",'Nice collar!','Aww, look at him!','Is that dog lost?','Morning, pup!','Somebody call his owner.'],
 driver:['Is that dog... driving?','Nice wheels, pup!','Eyes on the road, Rover!','He has a licence?'],
 hit:['Oof!','My latte!','Bad dog!','Watch it!','Not the shins!','I just ironed this!'],
 panic:['Run!',"It's that terrier!",'Mad dog!','Call the pound!','Not again!'],
 police:['Sit! Stay!','Drop it!','Bad dog! Heel!','Paws where I can see them!'],
 hail:['Taxi!','Over here!','Hey, cab!'],
 fare:['Step on it!','Mind the bumps.','Scenic route, please.','And no barking.'],
 paid:['Keep the change!','Five stars!','Good boy!','Smoothest ride in the bay.'],
 rough:['My spine!','No tip for you.','I want a refund.'],
 lost:["I'll walk, thanks.",'Too slow, pup.','Let me out!'],
 honk:['Alright, alright!','Keep your fur on!','I’m walking here!','Easy, Rover!','Rude.'],
 butcher:['Oi! Those are for customers!','Stop, thief!','Not the chipolatas!','Police! He took the lot!','Come back with my bangers!'],
 treat:['Fresh biscuits!','One for the good boy.','Best treats in the bay!','Mind the crumbs.']
}
// Never repeats the line used last for the same kind.
export function chooser(random=Math.random){
 const last={}
 return kind=>{
  const set=lines[kind]
  if(!set)return ''
  let i=Math.floor(random()*set.length)%set.length
  if(set.length>1&&i===last[kind])i=(i+1)%set.length
  last[kind]=i
  return set[i]
 }
}
export function chatter({$,C,random=Math.random}){
 const pick=chooser(random)
 if(typeof document==='undefined')return {say(){},react(){},tick(){},pick}
 const style=document.createElement('style')
 style.textContent=`
 .say{position:absolute;transform:translate(-50%,-100%);background:#fffdf5;color:#14243a;font:17px B,Arial;padding:3px 10px 4px;border-radius:12px;white-space:nowrap;pointer-events:none;box-shadow:0 2px 0 #14243a55;opacity:0;transition:opacity .2s}
 .say.on{opacity:1}
 .say::after{content:'';position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-top-color:#fffdf5;border-bottom:0}
 #ui.indoors .say,#ui.onrail .say,#ui.fallen .say{display:none}
 @media(max-height:430px){.say{font-size:14px;padding:2px 8px 3px}}
 `
 document.head.append(style)
 const point=new Vector3()
 const pool=[0,1,2].map(()=>{
  const el=document.createElement('div')
  el.className='say';$('ui').append(el)
  return {el,left:0,target:null,height:2.1}
 })
 function say(target,text,seconds=2.2,height=2.1){
  if(!text)return
  // Reuse a bubble already above the same speaker, else the one nearest its end.
  const slot=pool.find(b=>b.target===target&&b.left>0)||pool.reduce((a,b)=>b.left<a.left?b:a)
  slot.el.textContent=text
  Object.assign(slot,{left:seconds,target,height})
 }
 function tick(dt){
  for(const slot of pool){
   if(slot.left<=0)continue
   slot.left-=dt
   point.copy(slot.target);point.y=slot.height;point.project(C)
   const shown=slot.left>0&&Math.abs(point.x)<.94&&Math.abs(point.y)<.9&&Math.abs(point.z)<1
   slot.el.classList.toggle('on',shown)
   if(shown){
    slot.el.style.left=(point.x+1)*50+'%'
    slot.el.style.top=(1-point.y)*50+'%'
   }
  }
 }
 return {say,tick,pick,react:(kind,target,seconds,height)=>say(target,pick(kind),seconds,height)}
}
