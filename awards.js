// Trophy cabinet. Every trophy reads the saved rap sheet, so an old save is paid for what it already did.
// value(s) is the progress figure and a trophy is won when it reaches goal.
// s is {get,count,jobs,cars,property,rank}: counters, discovery sets and a few live totals.
export const trophies=[
 {id:'walkies',name:'Walkies',desc:'Cover 5 km on foot',goal:5,unit:'km',cash:150,value:s=>s.get('walked')/1000},
 {id:'roadhound',name:'Road Hound',desc:'Drive 50 km',goal:50,unit:'km',cash:400,value:s=>s.get('driven')/1000},
 {id:'seadog',name:'Sea Dog',desc:'Sail 10 km',goal:10,unit:'km',cash:300,value:s=>s.get('sailed')/1000},
 {id:'paddle',name:'Doggy Paddle',desc:'Swim 500 m',goal:500,unit:'m',cash:150,value:s=>s.get('swum')},
 {id:'wings',name:'Flying Fur',desc:'Fly 20 km',goal:20,unit:'km',cash:300,value:s=>s.get('flown')/1000},
 {id:'greyhound',name:'Greyhound',desc:'Reach 150 km/h',goal:150,unit:'km/h',cash:300,value:s=>s.get('topSpeed')},
 {id:'hangtime',name:'Hang Time',desc:'Land a 40 m jump',goal:40,unit:'m',cash:300,value:s=>s.get('jump')},
 {id:'sideways',name:'Sideways',desc:'Hold a 60 m drift',goal:60,unit:'m',cash:300,value:s=>s.get('drift')},
 {id:'baddog',name:'Bad Dog',desc:'Reach four wanted stars',goal:4,unit:'★',cash:400,value:s=>s.get('stars')},
 {id:'offleash',name:'Off the Leash',desc:'Escape 10 pursuits',goal:10,cash:500,value:s=>s.get('escapes')},
 {id:'bowling',name:'Bowling Night',desc:'Bowl over 100 pedestrians',goal:100,cash:300,value:s=>s.get('knocked')},
 {id:'scrapyard',name:'Scrapyard',desc:'Wreck 50 vehicles',goal:50,cash:500,value:s=>s.get('wrecks')},
 {id:'joyrider',name:'Joyrider',desc:'Hijack 25 cars',goal:25,cash:300,value:s=>s.get('hijacks')},
 {id:'firstbone',name:'First Bone',desc:'Earn $1,000',goal:1000,unit:'$',cash:100,value:s=>s.get('earned')},
 {id:'deeppockets',name:'Deep Pockets',desc:'Earn $100,000',goal:100000,unit:'$',cash:2000,value:s=>s.get('earned')},
 {id:'spender',name:'Big Spender',desc:'Spend $25,000',goal:25000,unit:'$',cash:1000,value:s=>s.get('spent')},
 {id:'cabbie',name:'Knows Every Street',desc:'Finish 25 cab fares',goal:25,cash:500,value:s=>s.get('fares')},
 {id:'catcher',name:'Dog Catcher',desc:'Claim 5 bounties',goal:5,cash:600,value:s=>s.get('bounties')},
 {id:'cheese',name:'Say Cheese',desc:'Take Gold at 5 speed traps',goal:5,cash:600,value:s=>s.count('golds')},
 {id:'sharpeyes',name:'Sharp Eyes',desc:'Score 30 at Tin Can Alley',goal:30,unit:'pts',cash:500,value:s=>s.get('canBest')},
 {id:'frenzied',name:'Frenzied',desc:'Beat 5 frenzies',goal:5,cash:600,value:s=>s.count('frenzies')},
 {id:'goodnose',name:'Good Nose',desc:'Find 15 lost balls',goal:15,cash:500,value:s=>s.count('balls')},
 {id:'daredevil',name:'Daredevil',desc:'Clear 5 stunt ramps',goal:5,cash:500,value:s=>s.count('ramps')},
 {id:'tourist',name:'Tourist',desc:'Discover 30 places',goal:30,cash:400,value:s=>s.count('places')},
 {id:'collector',name:'Collector',desc:'Own 10 cars',goal:10,cash:800,value:s=>s.cars},
 {id:'landlord',name:'Landlord',desc:'Own 3 properties',goal:3,cash:800,value:s=>s.property},
 {id:'madedog',name:'Made Dog',desc:'Clear 10 jobs',goal:10,cash:800,value:s=>s.jobs},
 {id:'retriever',name:'Golden Retriever',desc:'Hold all 12 golden bones at once',goal:12,cash:500,value:s=>s.get('bones')},
 {id:'sweettooth',name:'Sweet Tooth',desc:'Buy 10 treats',goal:10,cash:200,value:s=>s.get('treats')},
 {id:'packleader',name:'Leader of the Pack',desc:'Reach the Pack Leader rating',goal:5,unit:'rank',cash:1500,value:s=>s.rank}
]
export function progress(trophy,s){
 const raw=Number(trophy.value(s)),value=Number.isFinite(raw)?Math.max(0,raw):0
 return {value:Math.min(value,trophy.goal),done:value>=trophy.goal,share:Math.min(1,value/trophy.goal)}
}
const whole=n=>Math.floor(n).toLocaleString('en-US')
// '3.2 / 5 km', '$400 / $1,000', '2 / 4 ★'
export function tally(trophy,s){
 const {value}=progress(trophy,s),{goal,unit}=trophy
 if(unit==='$')return '$'+whole(value)+' / $'+whole(goal)
 if(unit==='km')return (Math.floor(value*10)/10)+' / '+goal+' km'
 if(unit==='rank')return 'Rank '+whole(value)+' of '+goal
 return whole(value)+' / '+whole(goal)+(unit?' '+unit:'')
}
// A trophy is ready once its goal is met and collected once the player takes the cash on the phone.
// Nothing is paid until then, so a trophy never interrupts a job, a chase or a round.
export function cabinet({list=trophies,has,mark}){
 const ready=s=>list.filter(t=>!has(t.id)&&progress(t,s).done)
 return {
  total:list.length,
  won:()=>list.filter(t=>has(t.id)).length,
  ready,
  // Collects one trophy, or every ready one when no id is given. Returns what was collected.
  collect(s,id){
   const taken=ready(s).filter(t=>id===undefined||t.id===id)
   for(const t of taken)mark(t.id)
   return taken
  },
  // Rows for the phone: unfinished trophies nearest to done first, collected ones last.
  rows(s){
   return list.map((t,i)=>({t,i,won:has(t.id),share:progress(t,s).share})).filter(r=>r.won||r.share<1)
    .sort((a,b)=>a.won-b.won||b.share-a.share||a.i-b.i)
    .map(({t,won})=>({id:t.id,name:t.name,desc:t.desc,cash:t.cash,won,text:won?'✓':tally(t,s)}))
  }
 }
}
export const purse=list=>list.reduce((sum,t)=>sum+t.cash,0)
