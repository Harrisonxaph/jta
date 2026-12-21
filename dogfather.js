import {sites,states} from './destruction.js'

const foot=(x,z,title,stars=0)=>[x,z,'foot',title,stars]
const ride=(x,z,title,stars=0)=>[x,z,'car',title,stars]
const meet=(x,z,title)=>[x,z,'walkout',title]
const site=(i,action)=>[sites[i][1]+3.6,sites[i][2],action,sites[i][0],0,i]
const episode=(name,speaker,reward,line,after,...stages)=>({name,speaker,reward,line,after,stages})
export const chapters=[
 [episode('A match at dawn','Don Biscuit',1200,'My first stall was at Salt Market. Somebody lit a match there tonight. Take my pump, save the middle shop and tell me whose name is on the deed.','The deed has a paw print in red wax. Only one cat in the bay signs that way.',
  foot(-6.5,6,'Meet Don Biscuit'),site(0,'rescue'),foot(-2,34,'Read the deed'),meet(-6.5,6,'Return to Don'))],
 [episode('Nine lives','The Persian',1600,'Biscuit says I bought the market? I bought its debt. Find the press plates and see who forged my seal.','Inside the press is a second set of plates. The initials belong to Sergeant Bones.',
  foot(625,-109,'Meet the Persian'),ride(350,0,'Follow the press van'),foot(49,-78,'Lift the plates',2),ride(125,-100,'Cross North Span'),meet(200,-9,'Meet the printer'))],
 [episode('Ink over ashes','Sergeant Bones',2000,'Print the deeds before Biscuit burns the evidence. I will get you into Metro Radio. We can make every thief in this town famous.','Your report makes the morning news. Now the whole waterfront knows you are a witness.',
  site(1,'rescue'),foot(49,-78,'Collect proof',1),ride(850,0,'Reach Eastport Bridge'),meet(1149,-79,'Broadcast the names')),
  episode('Burn the edition','Don Biscuit',2600,'That press makes liars of us all. Knock it down before sunrise. Bring me the last copy and I will make you family.','The printer slips you a photograph of Don shaking hands with Bones. The press falls silent.',
  foot(49,-78,'Take the last copy'),site(1,'burn'),ride(50,-50,'Cut through Palm Avenue',2),meet(-6.5,6,'Deliver the copy'))],
 [episode('Ghost freight','Rusty',2800,'The radio is bugged. There is a second ledger in the port. Grab a moving car so they cannot trace your plates.','The insurance money went to Bones. He has been paying Don to empty the entire waterfront.',
  foot(675,-9,'Find Rusty'),[550,100,'stolen','Hijack a moving car'],ride(300,100,'Follow Freight Road'),foot(200,124,'Take the ledger',2),meet(375,-9,'Find the accountant'))],
 [episode('The silent partner','Don Biscuit',3150,'I gave Bones the keys. He promised nobody would get hurt. Now Rusty is trapped at the cannery. Get him out before I lose another friend.','A police car is waiting. Rusty sold your route to Bones in return for a ticket out of town.',
  ride(700,50,'Take the Eastport road'),site(7,'rescue'),foot(749,72,'Free Rusty',3),ride(600,0,'Evade the ambush'),meet(575,-9,'Regroup at Neon Club'))],
 [episode('Safe passage','The Persian',3400,'Rusty did what he had to do. Take him to the last flight. He will give you the tape that proves Bones ordered the fires.','Rusty leaves you the tape and a key to the radio booth. Don is waiting at the vault.',
  foot(575,-9,'Collect Rusty'),ride(350,-150,'Take Airport Express',2),[223,-224,'quiet','Stop at departures'],meet(94,-75,'Recover the tape')),
  episode('Cut the line','Don Biscuit',4200,'Rusty gets a ticket. We get a target on our backs. Shut down the relay and take his tape before Bones can call for backup.','Your attack cuts off the district. Rusty disappears. The Persian promises to collect her debt in person.',
  foot(575,-9,'Take the wiretap'),site(9,'burn'),ride(900,0,'Outrun the roadblock',3),meet(625,-9,'Meet Don at the vault'))],
 [episode('The last policy','Sergeant Bones',4600,'I offered you a badge. Now you bring me a ledger. Those policies are worth a fortune if the fuel depot goes up tonight.','The vault records name you as the buyer. Bones framed you. Don hands you the original deeds and walks away.',
  foot(625,-9,'Take the policies',3),ride(400,0,'Cross Downtown'),site(3,'rescue'),ride(150,100,'Escape the port'),meet(-6.5,6,'Confront Don'))],
 [episode('The people’s pier','The Persian',6000,'Give the deeds to the tenants. Put the tape on the air and let the town decide what happens to Bones.','The tenants own their shops. Bones loses his badge. At dawn Don opens a tiny cafe on the pier. Your first coffee is on the house. Rebuilding is now free.',
  foot(-6.5,6,'Take the deeds'),ride(600,0,'Run east',3),site(9,'rescue'),meet(1149,-79,'Air the tape'),meet(-6.5,6,'Sign over the waterfront')),
  episode('The dogfather','Don Biscuit',8500,'All you need is one clean copy and a very short list of enemies. Take the vault and leave my name on the door.','Bones leaves on a midnight ferry. Don gives you his chair. Every standing city block now pays you $30 every two minutes.',
  foot(-6.5,6,'Take the ring'),site(5,'burn'),foot(625,-9,'Claim the vault',4),ride(350,0,'Break the cordon'),meet(-6.5,6,'Take the chair')),
  episode('The last ferry','Rusty',7200,'You saved me once. I saved two tickets. Give the deeds to the city clerk and meet me at the ferry. We can leave all this behind.','The port is safe. You and Rusty watch the lights fade from the ferry deck. A season pass covers your next five garage repairs.',
  foot(94,-75,'File the evidence',2),ride(0,-50,'Reach the coast'),meet(-11,0,'Board the last ferry'))]
]
// One stable collection slot per chapter, regardless of the path taken.
export const saga=chapters.map(([first],chapter)=>({chapter,...first,points:first.stages.map(([x,z])=>[x,z])}))
export function chronicle(store){
 let record={path:[],endings:[],repairs:0}
 try{
  const prior=JSON.parse(store?.getItem('bay-dogfather'))
  if(Array.isArray(prior?.path)&&prior.path.length<=chapters.length&&prior.path.every((v,i)=>chapters[i][v])&&Array.isArray(prior.endings))record=prior
 }catch{}
 function save(){try{store?.setItem('bay-dogfather',JSON.stringify(record))}catch{}}
 function options(){
  const n=record.path.length
  if(n===7&&record.path[5]!==0)return chapters[n].slice(0,2)
  return chapters[n]||[]
 }
 function select(index){
  const n=record.path.length,part=options()[index]
  if(!part)return
  return Object.assign(saga[n],part,{choice:index,points:part.stages.map(([x,z])=>[x,z])})
 }
 function finish(job){
  if(job.chapter!==record.path.length||!options()[job.choice])return false
  record.path.push(job.choice)
  if(record.path.length===chapters.length&&!record.endings.includes(job.choice)){
   record.endings.push(job.choice)
   if(job.choice===2)record.repairs=5
  }
  save();return true
 }
 return {get data(){return record},options,select,finish,save,restart(){
  if(record.path.length===chapters.length){record.path=[];save()}
 }}
}

export function family({jobs,city,store,$,clearInput,car,dog}){
 const book=chronicle(store),data=book.data,dialog=$('familyFilm')
 let time=0
 function scene(chapter,part,complete,start){
  clearInput()
  $('familyScene').dataset.place=chapter%3
  $('familyScene').dataset.actor=part.speaker.split(' ').pop()
  $('familyKicker').textContent='THE DOGFATHER   /   '+String(chapter+1).padStart(2,'0')+' OF 08'
  $('familyTitle').textContent=part.name
  $('familyVoice').textContent=complete?(chapter===7?'THE END':'CHAPTER CLEAR')+'  ·  $'+part.reward:part.speaker
  $('familyLine').textContent=complete?part.after:part.line
  $('familyPlay').textContent=complete?'Back to the bay':'Start chapter'
  $('familyPlay').onclick=()=>{dialog.close();start?.()}
  $('familyCut').hidden=complete
  $('familyCut').onclick=()=>dialog.close()
  dialog.showModal()
 }
 jobs.onChapter=job=>{
  if(book.finish(job))scene(job.chapter,job,true)
 }
 jobs.freeRepair=()=>data.repairs>0
 jobs.useRepair=()=>{data.repairs--;book.save()}
 jobs.siteObjective=(stage,p,model,speed)=>{
  const [, ,action,name,,i]=stage,b=city.rows[i][1]
  const distance=Math.hypot(p.x-b.x,p.z-b.z)
  if(distance>24)return (action==='burn'?'Destroy ':'Save ')+name
  if(action==='burn'){
   if(b.state===3)return ''
   if(b.state===2)return 'Stand back · '+Math.ceil(12-b.age)+'s'
   return 'Ram or shoot centre shop'
  }
  if(b.state===4)return ''
  if(b.state===3)return 'Rebuild in Phone → City'
  if(!model||model==='Helicopter'||model==='Speedboat')return 'Bring a car'
  if(distance>=12||Math.abs(speed)>=1.6)return 'Stop within 12 m'
  return 'Spraying · '+Math.floor(b.water/2.4*100)+'%'
 }
 function menu({item,label,show,close}){
  const n=data.path.length
  label('THE DOGFATHER · '+n+'/8 chapters · '+data.endings.length+'/3 endings')
  if(jobs.current?.job.chapter===n)item('➤','Resume '+jobs.current.job.name,'Follow the gold marker',close)
  else if(n<8){
   label(n===7?'Choose the fate of the waterfront':book.options().length>1?'Choose your loyalty':'Chapter '+(n+1))
   book.options().forEach((part,i)=>item('★',part.name,part.speaker+' · '+part.line,()=>{
    close();scene(n,part,false,()=>jobs.accept(book.select(i)))
   },'$'+part.reward))
   if(n===7&&data.path[5]!==0)label('The last ferry requires Safe passage in Chapter 6.')
  }else item('↻','Start a new season','Replay all chapters. Keep your rewards, endings and city damage.',()=>{book.restart();show('Dogfather')})
  if(data.path.length)label('Your story · Replay a scene')
  data.path.forEach((v,i)=>{
   const part=chapters[i][v]
   item(String(i+1),part.name,part.speaker,()=>{close();scene(i,part,true)})
  })
  if(data.repairs)label(data.repairs+' free garage repairs remaining')
 }
 function directory({item,label,route,show}){
  label('Destructible City · '+city.rows.length+' sites · Shoot or ram the centre shop. Stop a Ridgeline nearby to spray fires.')
  city.rows.forEach((row,i)=>{
   const b=row[1],damaged=row.filter(v=>v.state!==0).length
   const goal=jobs.current?.job.stages?.[jobs.current.step]
   const cost=data.endings.includes(0)||goal?.[2]==='rescue'&&goal[5]===i?0:damaged*100
   item('◆',b.name,row.map(v=>states[v.state]).join(' · '),()=>route([b.x+4,b.z]),'GPS')
   if(damaged)item('↻','Rebuild '+b.name,'Restore all three buildings',()=>{
    if([dog,car].some(actor=>row.some(v=>Math.abs(actor.position.x-v.x)<2.5&&Math.abs(actor.position.z-v.z)<4.5))){
     $('phoneMsg').textContent='Move away from the site first';return
    }
    if(!jobs.spend(cost)){$('phoneMsg').textContent='Need $'+cost;return}
    city.restore(i);show('City')
   },cost?'$'+cost:'Free')
  })
 }
 return {menu,directory,get paused(){return dialog.open},tick(dt){
  if(data.endings.includes(1)&&(time+=dt)>=120){
   time=0;const rent=city.rows.filter(row=>row.every(b=>b.state<2||b.state===4)).length*30
   if(rent)jobs.earn(rent)
  }
 }}
}
