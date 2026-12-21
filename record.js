// Lifetime statistics. Counters, peaks and discovery sets share one saved
// object so older saves simply start from zero.
export const sheet=[
 ['Getting around'],
 ['driven','Driven','km'],['walked','On foot','km'],['swum','Swum','km'],['sailed','At sea','km'],['flown','In the air','km'],
 ['topSpeed','Top speed','km/h'],['jump','Longest jump','m'],['drift','Longest drift','m'],['jumps','Jumps landed'],
 ['cabRides','Cab rides taken'],['cabSpent','Cab ride money','$'],
 ['Trouble'],
 ['stars','Highest wanted level','★'],['escapes','Pursuits escaped'],['busts','Times collared'],['knockouts','Trips to the vet'],
 ['hijacks','Cars hijacked'],['knocked','Pedestrians bowled over'],['wrecks','Vehicles wrecked'],['blasts','Cannon rounds landed'],['resprays','Resprays'],
 ['Money'],
 ['earned','Total earned','$'],['spent','Total spent','$'],['fines','Vet bills and fines','$'],['picked','Loose cash collected','$'],
 ['spins','Slot spins'],['slotStaked','Staked at the slots','$'],['slotWon','Won at the slots','$'],['slotBest','Biggest slot win','$'],
 ['Side hustles'],
 ['fares','Cab fares'],['fareStreak','Best fare streak'],['fareCash','Fare money','$'],['bribes','Doughnut bribes'],['bounties','Bounties claimed'],['treats','Treats bought'],
 ['snaps','Speed trap flashes'],['trapBest','Fastest trap pass','km/h'],['honks','Horn blasts'],
 ['sausageRuns','Sausage runs delivered'],['sausageCash','Sausage money','$'],['snatched','Strings snatched'],
 ['canRounds','Tin Can Alley rounds'],['canBest','Best Tin Can Alley score','pts'],['cans','Cans shot'],
 ['dashRuns','Dog Dash runs finished'],['dashCash','Dog Dash prize money','$'],
 ['errands','Errands run'],['errandCash','Errand money','$'],['errandStreak','Longest errand streak in days'],
 ['Odds and ends'],
 ['bones','Most golden bones in one visit'],['cheats','Cheats used'],['playtime','Time played','h']
]
// One score for the whole rap sheet. Getting caught and cheating take points off.
export const ranks=[[0,'Lost Puppy'],[250,'Ankle Biter'],[750,'Street Mutt'],[1500,'Alley Dog'],[3000,'Guard Dog'],[6000,'Pack Leader'],[12000,'Top Dog'],[25000,'Legend of the Bay']]
export function rating(get,count,jobs=0){
 const points=Math.max(0,Math.round(jobs*150+get('earned')/100+get('escapes')*40+get('stars')*30+get('wrecks')*8+get('knocked')*2+get('jumps')*3+get('fares')*10+get('bounties')*80+count('golds')*60+Math.min(40,get('canBest'))*5+count('dashMedals')*40+get('errands')*20+count('trophies')*50+get('sausageRuns')*30
  +count('frenzies')*120+count('balls')*40+count('ramps')*30+count('places')*10+count('rides')*15-get('busts')*25-get('knockouts')*25-get('cheats')*20))
 let index=0
 while(index<ranks.length-1&&points>=ranks[index+1][0])index++
 return {points,index,title:ranks[index][1],next:ranks[index+1]?.[0]??null}
}
export function ledger(store){
 let data={}
 try{data=JSON.parse(store?.getItem('bay-stats'))||{}}catch{}
 if(typeof data!=='object'||Array.isArray(data))data={}
 const sets=data.sets&&typeof data.sets==='object'?data.sets:{}
 data.sets=sets
 let dirty=false,clock=0
 function save(){
  dirty=false
  try{store?.setItem('bay-stats',JSON.stringify(data,(key,value)=>typeof value==='number'?Math.round(value*10)/10:value))}catch{}
 }
 const number=key=>Number.isFinite(data[key])?data[key]:0
 return {
  add(key,amount=1){
   if(!(amount>0))return
   data[key]=number(key)+amount;dirty=true
  },
  peak(key,value){
   if(!(value>number(key)))return false
   data[key]=value;dirty=true
   return true
  },
  // Returns true the first time an entry joins a set.
  mark(key,entry){
   const list=Array.isArray(sets[key])?sets[key]:sets[key]=[]
   if(list.includes(entry))return false
   list.push(entry);dirty=true
   return true
  },
  has:(key,entry)=>Array.isArray(sets[key])&&sets[key].includes(entry),
  count:key=>Array.isArray(sets[key])?sets[key].length:0,
  get:number,
  rating(jobs){return rating(number,key=>Array.isArray(sets[key])?sets[key].length:0,jobs)},
  tick(dt){
   data.playtime=number('playtime')+dt
   if((clock+=dt)>=5){clock=0;if(dirty)save()}
  },
  save
 }
}
export function format(key,value,unit){
 if(unit==='km')return (value/1000).toFixed(value<10000?2:1)+' km'
 if(unit==='h'){
  const minutes=Math.floor(value/60)
  return minutes<60?minutes+' min':Math.floor(minutes/60)+' h '+minutes%60+' min'
 }
 if(unit==='$')return '$'+Math.round(value).toLocaleString('en-US')
 if(unit==='★')return value?'★'.repeat(Math.min(5,Math.round(value))):'None'
 return Math.round(value).toLocaleString('en-US')+(unit?' '+unit:'')
}
// Each part is [label, done, total, weight]. Weights need not sum to 100.
export function progress(parts){
 let score=0,weight=0
 const rows=parts.filter(([, ,total])=>total>0).map(([label,done,total,share])=>{
  const part=Math.max(0,Math.min(1,done/total))
  score+=part*share;weight+=share
  return {label,done:Math.min(done,total),total,percent:Math.round(part*100)}
 })
 // Only a full sweep shows 100.
 const percent=weight?Math.min(score===weight?100:99,Math.floor(score/weight*100)):0
 return {percent,rows}
}
