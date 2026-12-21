import assert from 'node:assert/strict'
import {trophies,progress,tally,cabinet,purse} from './awards.js'
import {sheet,rating,ledger} from './record.js'
import {wires,fill} from './bulletin.js'
import {jumps} from './stunts.js'
import {frenzies} from './hustle.js'
import {balls} from './secrets.js'
import {traps} from './traps.js'
import {tiers} from './alley.js'
import {models} from './fleet.js'
const facts=(numbers={},sets={},live={})=>({get:k=>numbers[k]||0,count:k=>sets[k]||0,jobs:0,cars:0,property:0,rank:0,...live})
{
 // Thirty trophies, each with its own name, a goal, a reward and a one-line brief.
 assert.equal(trophies.length,30)
 assert.equal(new Set(trophies.map(t=>t.id)).size,30);assert.equal(new Set(trophies.map(t=>t.name)).size,30)
 for(const t of trophies){
  assert(t.goal>0,t.id);assert(t.cash>=100&&t.cash<=2000&&t.cash%50===0,t.id+' pays '+t.cash)
  assert(t.desc.length>6&&t.desc.length<40,t.id+' brief');assert(t.name.length<22,t.id+' name')
 }
 assert.equal(purse(trophies),trophies.reduce((sum,t)=>sum+t.cash,0));assert(purse(trophies)>12000&&purse(trophies)<25000,'cabinet pays '+purse(trophies))
 // Every counter a trophy reads is one the rap sheet keeps, and every set is one the game marks.
 const keys=new Set(sheet.filter(row=>row.length>1).map(row=>row[0])),sets=new Set(['golds','frenzies','balls','ramps','places'])
 for(const t of trophies)t.value({get:k=>{assert(keys.has(k),t.id+' reads unknown counter '+k);return 0},count:k=>{assert(sets.has(k),t.id+' reads unknown set '+k);return 0},jobs:0,cars:0,property:0,rank:0})
 // Goals stay within what the bay holds.
 const goal=id=>trophies.find(t=>t.id===id).goal
 assert(goal('daredevil')<=jumps.length);assert(goal('frenzied')<=frenzies.length);assert(goal('goodnose')<=balls.length);assert(goal('cheese')<=traps.length)
 assert.equal(goal('sharpeyes'),tiers[2].score);assert(goal('collector')<=models.length);assert.equal(goal('retriever'),12)
}
{
 // Progress is clamped, and broken numbers count as nothing.
 const walk=trophies.find(t=>t.id==='walkies'),cash=trophies.find(t=>t.id==='firstbone'),stars=trophies.find(t=>t.id==='baddog'),rank=trophies.find(t=>t.id==='packleader')
 assert.deepEqual(progress(walk,facts()),{value:0,done:false,share:0})
 assert.deepEqual(progress(walk,facts({walked:2500})),{value:2.5,done:false,share:.5})
 assert.deepEqual(progress(walk,facts({walked:5000})),{value:5,done:true,share:1})
 assert.deepEqual(progress(walk,facts({walked:99999})),{value:5,done:true,share:1})
 assert.deepEqual(progress(walk,facts({walked:NaN})),{value:0,done:false,share:0})
 assert.deepEqual(progress(walk,facts({walked:-40})),{value:0,done:false,share:0})
 assert.equal(tally(walk,facts({walked:3270})),'3.2 / 5 km');assert.equal(tally(cash,facts({earned:400.6})),'$400 / $1,000')
 assert.equal(tally(stars,facts({stars:2})),'2 / 4 ★');assert.equal(tally(rank,facts({}, {}, {rank:3})),'Rank 3 of 5')
 assert.equal(tally(trophies.find(t=>t.id==='offleash'),facts({escapes:7})),'7 / 10')
 assert.equal(tally(trophies.find(t=>t.id==='deeppockets'),facts({earned:2e6})),'$100,000 / $100,000')
}
{
 // Ready trophies wait to be collected; each pays once, alone or all together.
 const won=new Set(),shelf=cabinet({has:id=>won.has(id),mark:id=>won.add(id)})
 assert.equal(shelf.total,30);assert.equal(shelf.won(),0)
 assert.deepEqual(shelf.ready(facts()),[]);assert.deepEqual(shelf.collect(facts()),[])
 const some=facts({walked:6000,earned:1500,escapes:9},{balls:15},{jobs:10})
 assert.deepEqual(shelf.ready(some).map(t=>t.id),['walkies','firstbone','goodnose','madedog'])
 assert.equal(shelf.won(),0,'looking collects nothing')
 // One at a time.
 assert.deepEqual(shelf.collect(some,'firstbone').map(t=>t.id),['firstbone']);assert.equal(shelf.won(),1)
 assert.deepEqual(shelf.collect(some,'firstbone'),[],'paid once');assert.deepEqual(shelf.collect(some,'offleash'),[],'not earned yet');assert.deepEqual(shelf.collect(some,'nonsense'),[])
 assert.deepEqual(shelf.ready(some).map(t=>t.id),['walkies','goodnose','madedog'])
 // The rest together.
 const rest=shelf.collect(some)
 assert.deepEqual(rest.map(t=>t.id),['walkies','goodnose','madedog']);assert.equal(purse(rest),150+500+800)
 assert.equal(shelf.won(),4);assert.deepEqual(shelf.ready(some),[]);assert.deepEqual(shelf.collect(some),[])
 // The phone lists what is still open, nearest first, then what is on the shelf. Ready ones are listed apart.
 const rows=shelf.rows(some)
 assert.equal(rows.length,30)
 assert.deepEqual(rows[0],{id:'offleash',name:'Off the Leash',desc:'Escape 10 pursuits',cash:500,won:false,text:'9 / 10'})
 assert.deepEqual(rows.slice(-4).map(r=>r.id),['walkies','firstbone','goodnose','madedog']);assert(rows.slice(-4).every(r=>r.won&&r.text==='✓'))
 assert(rows.slice(0,26).every(r=>!r.won))
 const more=facts({walked:6000,earned:1500,escapes:10},{balls:15},{jobs:10})
 assert.equal(shelf.rows(more).length,29,'a ready trophy leaves the open list');assert(!shelf.rows(more).some(r=>r.id==='offleash'))
 // An old save can clear the whole cabinet in one go.
 const all={get:()=>1e9,count:()=>1e9,jobs:1e9,cars:1e9,property:1e9,rank:9}
 assert.equal(shelf.collect(all).length,26);assert.equal(shelf.won(),30);assert(shelf.rows(all).every(r=>r.won))
}
{
 // Collected trophies are kept with the rest of the rap sheet and lift the rating.
 const disk={},store={getItem:k=>disk[k]??null,setItem:(k,v)=>{disk[k]=v}}
 const book=ledger(store),shelf=cabinet({has:id=>book.has('trophies',id),mark:id=>book.mark('trophies',id)})
 book.add('walked',5200)
 const before=book.rating(0).points
 assert.equal(shelf.collect({get:book.get,count:book.count,jobs:0,cars:0,property:0,rank:0}).length,1)
 assert.equal(book.rating(0).points,before+50)
 book.save()
 const again=ledger(store),same=cabinet({has:id=>again.has('trophies',id),mark:id=>again.mark('trophies',id)})
 assert.equal(same.won(),1);assert.deepEqual(same.ready({get:again.get,count:again.count,jobs:0,cars:0,property:0,rank:0}),[])
 assert(wires.trophy.length>=2)
 for(const line of wires.trophy)assert(!fill(line,{count:12}).includes('{'))
}
console.log('awards: thirty trophies, progress, collection and saved shelf pass')
