// Bay News turns what the player just did into a headline a few seconds later.
// Each kind has a few wordings. {key} is filled from the report's details.
export const wires={
 escape:['Police lose {stars}-star suspect near {place}','{place} chase ends with empty paws for police','Officers "briefly distracted" as suspect slips away in {place}'],
 collared:['Terrier collared in {place}. Out on bail within the hour','Police make an arrest in {place}. Suspect "very small"'],
 vet:['Dog-tired terrier carried from {place} to Bay Vets','Bay Vets report another late-night patient from {place}'],
 frenzy:['Witnesses call {name} frenzy in {place} "loud"','{place} residents ask who is paying for the {name} frenzy'],
 fares:['Unlicensed cabbie finishes {fares} fares and pockets ${total}','Bay Cabs denies hiring "a dog" after {fares} fares in one shift'],
 respray:['Wag & Wax reports brisk trade in fresh coats','Car that "looked familiar" leaves Wag & Wax in a new colour'],
 stunt:['Flying car clears {metres} m over {place}','{place} drivers urged to look up after {metres} m jump'],
 wrecks:['{count} vehicles wrecked in {place}. Insurers howl','Smoke over {place} as {count} vehicles burn'],
 job:['"{name}": police say they have no leads','Barkside whispers about a job called "{name}"'],
 balls:['Lost tennis balls are turning up across the Bay. {count} so far','Mystery finder returns ball number {count}'],
 trap:['Speed camera in {place} clocks a terrier at {speed} km/h','{place} camera needs a new lens after a {speed} km/h pass'],
 alley:['{medal} medal at Tin Can Alley for a terrier with {score} points','Tin Can Alley runs short of cans after a {score}-point round'],
 errands:['Day {streak}: terrier clears every errand on the list before supper','Three errands, one small dog, no complaints. Streak stands at {streak}'],
 trophy:['Terrier’s trophy cabinet now holds {count}. Shelf space running out','{count} trophies and counting for the Bay’s busiest dog'],
 sausage:['Butcher robbed again. Sausages last seen heading for {place}','Sausage thief "about knee high", says butcher. Trail cold in {place}'],
 ride:['Dog hails cab to {place}. Tip was "a stick", says driver','Cab drops a terrier in {place}. Meter paid, seat chewed'],
 jackpot:['Lucky Star pays ${total} to "a very small high roller"','Jackpot at the Lucky Star. Winner leaves ${total} richer, tail up'],
 dash:['{name} falls in {time} s to a terrier nobody saw coming','Gold at the {name}. "Just a blur with ears," says witness'],
 bounty:['{name} taken off the road in {place}. Reward paid in cash','Bounty hunter catches up with {name} near {place}'],
 bribe:['Doughnut sales near {place} "suspiciously strong"','Desk sergeant praises "generous public" after box arrives']
}
export function fill(text,details={}){return text.replace(/\{(\w+)\}/g,(all,key)=>details[key]??'the Bay')}
export function newsroom({random=Math.random,gap=40,delay=7,keep=5}={}){
 const queue=[],log=[],last={}
 let quiet=0
 return {
  log,
  get waiting(){return queue.length},
  // A new report of the same kind replaces one that has not aired yet.
  report(kind,details){
   const lines=wires[kind]
   if(!lines)return false
   let pick=Math.floor(random()*lines.length)%lines.length
   if(lines.length>1&&pick===last[kind])pick=(pick+1)%lines.length
   last[kind]=pick
   const old=queue.findIndex(item=>item.kind===kind)
   if(old>=0)queue.splice(old,1)
   queue.push({kind,text:fill(lines[pick],details),wait:delay})
   if(queue.length>3)queue.shift()
   return true
  },
  // busy holds the bulletin back while a banner or card is on screen.
  tick(dt,busy=false){
   quiet-=dt
   for(const item of queue)item.wait-=dt
   if(busy||quiet>0||!queue.length||queue[0].wait>0)return null
   const {text}=queue.shift()
   quiet=gap
   log.unshift(text)
   if(log.length>keep)log.pop()
   return text
  }
 }
}
