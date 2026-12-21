// Daily errands: three small goals a day, read from the rap sheet.
// An errand counts what is done after it first appears, and is paid when it is collected on the phone,
// so it never interrupts a job, a chase or a round.
// need is in the rap sheet's own units: metres for distances, dollars for money, a count for the rest.
export const pool=[
 {id:'walk',group:'move',stat:'walked',need:1000,unit:'km',text:'Cover 1 km on foot',pay:150},
 {id:'drive',group:'move',stat:'driven',need:5000,unit:'km',text:'Drive 5 km',pay:150},
 {id:'swim',group:'move',stat:'swum',need:150,unit:'m',text:'Swim 150 m',pay:150},
 {id:'sail',group:'move',stat:'sailed',need:1500,unit:'km',text:'Sail 1.5 km',pay:200},
 {id:'fly',group:'move',stat:'flown',need:3000,unit:'km',text:'Fly 3 km',pay:200},
 {id:'jump',group:'move',stat:'jumps',need:3,text:'Land 3 jumps',pay:150},
 {id:'dash',group:'move',stat:'dashRuns',need:1,text:'Finish a Dog Dash run',pay:200},
 {id:'ride',group:'move',stat:'cabRides',need:1,text:'Take a cab ride',pay:100},
 {id:'flash',group:'move',stat:'snaps',need:3,text:'Set off 3 speed traps',pay:150},
 {id:'hijack',group:'trouble',stat:'hijacks',need:2,text:'Hijack 2 cars',pay:200},
 {id:'bowl',group:'trouble',stat:'knocked',need:8,text:'Bowl over 8 pedestrians',pay:150},
 {id:'wreck',group:'trouble',stat:'wrecks',need:2,text:'Wreck 2 vehicles',pay:250},
 {id:'escape',group:'trouble',stat:'escapes',need:1,text:'Escape a pursuit',pay:250},
 {id:'honk',group:'trouble',stat:'honks',need:10,text:'Sound the horn 10 times',pay:100},
 {id:'cans',group:'trouble',stat:'cans',need:10,text:'Shoot 10 cans at Tin Can Alley',pay:200},
 {id:'fare',group:'hustle',stat:'fares',need:2,text:'Deliver 2 cab fares',pay:250},
 {id:'bounty',group:'hustle',stat:'bounties',need:1,text:'Claim a bounty',pay:300},
 {id:'treat',group:'hustle',stat:'treats',need:1,text:'Buy a treat from a cart',pay:100},
 {id:'sausage',group:'hustle',stat:'sausageRuns',need:1,text:'Deliver a sausage run',pay:250},
 {id:'spin',group:'hustle',stat:'spins',need:3,text:'Spin the Lucky Bone 3 times',pay:150},
 {id:'earn',group:'hustle',stat:'earned',need:1500,unit:'$',text:'Earn $1,500',pay:200},
 {id:'pick',group:'hustle',stat:'picked',need:100,unit:'$',text:'Pick up $100 of loose cash',pay:150},
 {id:'spend',group:'hustle',stat:'spent',need:500,unit:'$',text:'Spend $500',pay:150}
]
export const groups=['move','trouble','hustle']
// How far each group's list moves on each day. A stride that shares no factor with the length of its list
// visits every errand before any comes round again, and never gives the same one two days running.
export const strides={move:2,trouble:5,hustle:3}
// Days since 1970 by the player's own clock, so the errands change at their midnight.
export const dayNumber=date=>Math.floor((date.getTime()-date.getTimezoneOffset()*60000)/86400000)
export function pick(day,list=pool){
 return groups.map(group=>{
  const set=list.filter(e=>e.group===group)
  return set[(((day*strides[group])%set.length)+set.length)%set.length]
 })
}
// Collecting all three in a day pays a sweep bonus that grows with each day in a row, up to a week.
export const sweep=streak=>Math.min(7,Math.max(1,streak))*100
const whole=n=>Math.floor(n).toLocaleString('en-US')
// '0.4 / 1 km', '$300 / $1,500', '2 / 3'
export function tally(errand,have){
 const value=Math.max(0,Math.min(have,errand.need)),{need,unit}=errand
 if(unit==='$')return '$'+whole(value)+' / $'+whole(need)
 if(unit==='km')return Math.floor(value/100)/10+' / '+need/1000+' km'
 return whole(value)+' / '+whole(need)+(unit?' '+unit:'')
}
// '5 h', '40 min': the wait until the player's next midnight.
export function wait(date){
 const next=new Date(date.getFullYear(),date.getMonth(),date.getDate()+1),left=next-date
 return left>=3600000?Math.floor(left/3600000)+' h':Math.max(1,Math.ceil(left/60000))+' min'
}
// get reads a rap-sheet counter. store keeps the day, where each counter stood when it began and what has been paid.
export function board({store,get,now=()=>new Date(),list=pool}){
 let data={day:null,base:{},paid:[],streak:0,last:null}
 try{
  const saved=JSON.parse(store?.getItem('bay-errands'))
  if(saved&&typeof saved==='object'&&!Array.isArray(saved))data={day:Number.isInteger(saved.day)?saved.day:null,base:saved.base&&typeof saved.base==='object'?saved.base:{},
   paid:Array.isArray(saved.paid)?saved.paid.filter(id=>typeof id==='string'):[],streak:Number.isInteger(saved.streak)&&saved.streak>0?saved.streak:0,last:Number.isInteger(saved.last)?saved.last:null}
 }catch{}
 const save=()=>{try{store?.setItem('bay-errands',JSON.stringify(data))}catch{}}
 const count=stat=>{const n=Number(get(stat));return Number.isFinite(n)?n:0}
 // A new day brings three new errands and starts each count from where the rap sheet stands.
 function roll(){
  const today=dayNumber(now())
  if(data.day===today)return false
  data.day=today;data.paid=[]
  data.base=Object.fromEntries(pick(today,list).map(e=>[e.stat,count(e.stat)]))
  save();return true
 }
 function rows(){
  roll()
  let moved=false
  const out=pick(data.day,list).map(e=>{
   const now=count(e.stat)
   // A rap sheet that was wiped starts the count again rather than leaving the errand out of reach.
   if(!(data.base[e.stat]<=now)){data.base[e.stat]=now;moved=true}
   const have=now-data.base[e.stat],paid=data.paid.includes(e.id)
   return {...e,have:Math.min(have,e.need),done:have>=e.need,paid,text:e.text,progress:tally(e,have)}
  })
  if(moved)save()
  return out
 }
 // The streak a sweep today would continue: yesterday's, or today's own once it is swept.
 const run=()=>data.last===data.day||data.last===data.day-1?data.streak:0
 return {
  rows,roll,
  ready:()=>rows().filter(r=>r.done&&!r.paid),
  get streak(){roll();return run()},
  get swept(){roll();return data.last===data.day},
  // What the next full sweep would pay on top of the three errands.
  get bonus(){roll();return sweep(run()+(data.last===data.day?0:1))},
  wait:()=>wait(now()),
  // Pays one finished errand. The third of the day adds the sweep bonus and moves the streak on.
  collect(id){
   const row=rows().find(r=>r.id===id&&r.done&&!r.paid)
   if(!row)return null
   data.paid.push(id)
   let bonus=0
   if(data.paid.length>=groups.length&&data.last!==data.day){data.streak=run()+1;data.last=data.day;bonus=sweep(data.streak)}
   save()
   return {errand:row,cash:row.pay,bonus,streak:run()}
  }
 }
}
