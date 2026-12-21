import assert from 'node:assert/strict'
import {pool,groups,strides,dayNumber,pick,sweep,tally,wait,board} from './errands.js'
import {sheet} from './record.js'
import {wires,fill} from './bulletin.js'
const gcd=(a,b)=>b?gcd(b,a%b):a
{
 // Every errand reads a counter the rap sheet really keeps, in words short enough for one phone row.
 assert.equal(new Set(pool.map(e=>e.id)).size,pool.length,'ids repeat')
 assert.equal(new Set(pool.map(e=>e.stat)).size,pool.length,'two errands would share one count')
 for(const e of pool){
  assert(groups.includes(e.group),e.id);assert(sheet.some(r=>r[0]===e.stat),e.id+' reads '+e.stat)
  assert(e.need>0&&Number.isInteger(e.need),e.id);assert(e.pay>=100&&e.pay<=300&&e.pay%50===0,e.id)
  assert(e.text.length<=32,e.text);assert(/^[A-Z]/.test(e.text),e.text)
 }
 // Each group is big enough to feel fresh and its stride reaches every errand in it.
 for(const group of groups){
  const size=pool.filter(e=>e.group===group).length
  assert(size>=6,group);assert.equal(gcd(strides[group],size),1,group+' stride');assert(strides[group]%size!==0)
 }
}
{
 // Three errands a day, one from each group, the same for everyone on the same day.
 for(let day=20000;day<20120;day++){
  const today=pick(day),tomorrow=pick(day+1)
  assert.deepEqual(today.map(e=>e.group),groups);assert.deepEqual(pick(day),today)
  for(let i=0;i<groups.length;i++)assert.notEqual(today[i].id,tomorrow[i].id,'day '+day+' repeats '+today[i].id)
 }
 for(const group of groups){
  const size=pool.filter(e=>e.group===group).length,seen=new Set
  for(let day=20500;day<20500+size;day++)seen.add(pick(day).find(e=>e.group===group).id)
  assert.equal(seen.size,size,group+' comes round in full')
 }
 assert.equal(pick(-3).length,3);assert(pick(-3).every(Boolean),'a clock set before 1970 still gets errands')
 // The day turns at the player's own midnight.
 const early=new Date(2026,11,21,0,0,5),late=new Date(2026,11,21,23,59,55),next=new Date(2026,11,22,0,0,5)
 assert.equal(dayNumber(early),dayNumber(late));assert.equal(dayNumber(next),dayNumber(late)+1)
 assert.equal(dayNumber(new Date(2027,0,1,12)),dayNumber(new Date(2026,11,31,12))+1)
 assert.equal(wait(new Date(2026,11,21,19,0,0)),'5 h');assert.equal(wait(new Date(2026,11,21,23,20,0)),'40 min')
 assert.equal(wait(new Date(2026,11,21,23,59,30)),'1 min');assert.equal(wait(early),'23 h');assert.equal(wait(new Date(2026,11,21,22,59,0)),'1 h')
 // Progress reads in the units a player thinks in.
 const by=id=>pool.find(e=>e.id===id)
 assert.equal(tally(by('walk'),0),'0 / 1 km');assert.equal(tally(by('walk'),449),'0.4 / 1 km');assert.equal(tally(by('walk'),5000),'1 / 1 km')
 assert.equal(tally(by('sail'),760),'0.7 / 1.5 km');assert.equal(tally(by('swim'),80.6),'80 / 150 m')
 assert.equal(tally(by('earn'),300),'$300 / $1,500');assert.equal(tally(by('earn'),9000),'$1,500 / $1,500')
 assert.equal(tally(by('honk'),4),'4 / 10');assert.equal(tally(by('honk'),-2),'0 / 10')
 // A week of sweeps is worth working up to, and no more.
 assert.deepEqual([0,1,2,3,7,8,40].map(sweep),[100,100,200,300,700,700,700])
}
// A saved game in a jar: counters, a store and a clock that the test can move.
function world(start=new Date(2026,11,21,10)){
 const stats={},jar={}
 let clock=start
 const store={getItem:key=>jar[key]??null,setItem(key,value){jar[key]=String(value)}}
 const make=()=>board({store,get:key=>stats[key]||0,now:()=>clock})
 return {stats,jar,store,make,set(date){clock=date},add(stat,n){stats[stat]=(stats[stat]||0)+n},finish(e){stats[e.stat]=(stats[e.stat]||0)+e.need}}
}
{
 const w=world();for(const e of pool)w.stats[e.stat]=5000
 let b=w.make(),rows=b.rows()
 // Only what is done after an errand appears counts toward it.
 assert.equal(rows.length,3);assert.deepEqual(rows.map(r=>r.group),groups)
 for(const r of rows){assert.equal(r.have,0,r.id);assert(!r.done&&!r.paid);assert.equal(r.progress,tally(r,0))}
 assert.deepEqual(b.ready(),[]);assert.equal(b.streak,0);assert.equal(b.swept,false);assert.equal(b.bonus,100)
 assert.equal(b.collect(rows[0].id),null,'nothing is paid for an errand not yet run');assert.equal(b.collect('nonsense'),null)
 // Part of the way there shows as progress.
 const [one,two,three]=rows
 w.add(one.stat,one.need/2);rows=b.rows()
 assert.equal(rows[0].have,one.need/2);assert(!rows[0].done);assert.deepEqual(b.ready(),[])
 // Finished, it waits on the phone and pays once.
 w.add(one.stat,one.need);rows=b.rows()
 assert.equal(rows[0].have,one.need,'progress stops at the goal');assert(rows[0].done)
 assert.deepEqual(b.ready().map(r=>r.id),[one.id])
 let got=b.collect(one.id)
 assert.equal(got.cash,one.pay);assert.equal(got.bonus,0);assert.equal(got.errand.id,one.id);assert.equal(got.streak,0)
 assert.equal(b.collect(one.id),null,'paid once');assert(b.rows()[0].paid);assert.deepEqual(b.ready(),[])
 // The phone can be closed and the game reloaded without losing the day.
 b=w.make();assert(b.rows()[0].paid);assert.equal(b.rows()[0].have,one.need);assert.equal(b.rows()[1].have,0)
 // The third errand of the day adds the sweep bonus and starts a streak.
 w.finish(two);w.finish(three)
 assert.deepEqual(b.ready().map(r=>r.id),[two.id,three.id])
 got=b.collect(three.id);assert.equal(got.bonus,0);assert.equal(b.swept,false)
 got=b.collect(two.id);assert.equal(got.cash,two.pay);assert.equal(got.bonus,100);assert.equal(got.streak,1)
 assert.equal(b.swept,true);assert.equal(b.streak,1);assert.equal(b.bonus,100,'today has paid its bonus')
 assert.equal(b.collect(two.id),null);assert.equal(b.wait(),'14 h')
 // Next morning: three different errands, counted from where the rap sheet now stands.
 w.set(new Date(2026,11,22,8));const before={...w.stats}
 rows=b.rows()
 assert.deepEqual(rows.map(r=>r.id),pick(dayNumber(new Date(2026,11,22,8))).map(e=>e.id))
 for(let i=0;i<3;i++)assert.notEqual(rows[i].id,[one,two,three][i].id)
 for(const r of rows){assert.equal(r.have,0);assert(!r.paid&&!r.done)}
 assert.deepEqual(w.stats,before,'the rap sheet itself is never touched')
 assert.equal(b.streak,1,'yesterday still counts');assert.equal(b.swept,false);assert.equal(b.bonus,200)
 for(const r of rows)w.finish(r)
 assert.equal(b.collect(rows[0].id).bonus,0);assert.equal(b.collect(rows[1].id).bonus,0)
 got=b.collect(rows[2].id);assert.equal(got.bonus,200);assert.equal(got.streak,2)
 // A day missed starts the streak again.
 w.set(new Date(2026,11,24,9));b=w.make()
 assert.equal(b.streak,0);assert.equal(b.bonus,100)
 rows=b.rows();for(const r of rows)w.finish(r)
 assert.equal(rows.map(r=>b.collect(r.id).bonus).reduce((a,n)=>a+n),100);assert.equal(b.streak,1)
 // A day played but not swept breaks it too.
 w.set(new Date(2026,11,25,9));rows=b.rows();w.finish(rows[0]);assert.equal(b.collect(rows[0].id).bonus,0);assert.equal(b.streak,1)
 w.set(new Date(2026,11,26,9));assert.equal(b.streak,0);assert.equal(b.bonus,100)
 // Seven days in a row reach the top bonus, and it stays there.
 const paid=[]
 for(let d=0;d<9;d++){
  w.set(new Date(2027,0,2+d,12));rows=b.rows();for(const r of rows)w.finish(r)
  paid.push(rows.map(r=>b.collect(r.id).bonus).reduce((a,n)=>a+n))
 }
 assert.deepEqual(paid,[100,200,300,400,500,600,700,700,700]);assert.equal(b.streak,9)
 // Later the same day nothing more is owed, and the day is saved as swept.
 w.set(new Date(2027,0,10,23));rows=b.rows();assert(rows.every(r=>r.paid),'still the same day');assert.deepEqual(b.ready(),[]);assert.equal(b.swept,true)
 assert.equal(JSON.parse(w.jar['bay-errands']).paid.length,3)
 // A clock that is put back simply deals that day's errands; nothing breaks.
 w.set(new Date(2027,0,5,9));rows=b.rows();assert.equal(rows.length,3);assert(rows.every(r=>!r.paid&&r.have===0));assert.equal(b.streak,0)
}
{
 // A rap sheet that was wiped starts each count again instead of leaving an errand out of reach.
 const w=world();for(const e of pool)w.stats[e.stat]=900
 const b=w.make(),[one]=b.rows()
 for(const e of pool)w.stats[e.stat]=0
 assert.equal(b.rows()[0].have,0);w.add(one.stat,one.need);assert(b.rows()[0].done);assert.equal(b.collect(one.id).cash,one.pay)
 // Counters that are missing or nonsense read as nothing done.
 const odd=board({store:w.store,get:()=>NaN,now:()=>new Date(2026,11,21,10)});assert(odd.rows().every(r=>r.have===0&&!r.done))
}
{
 // A browser that blocks storage, or a save that is damaged, still gets its errands for the day.
 const blocked={getItem(){throw new Error('blocked')},setItem(){throw new Error('blocked')}},stats={}
 const b=board({store:blocked,get:key=>stats[key]||0,now:()=>new Date(2026,11,21,10)}),rows=b.rows()
 assert.equal(rows.length,3);stats[rows[0].stat]=rows[0].need;assert.equal(b.collect(rows[0].id).cash,rows[0].pay);assert.equal(b.collect(rows[0].id),null)
 assert.equal(board({get:()=>0,now:()=>new Date(2026,11,21,10)}).rows().length,3,'no store at all')
 for(const junk of ['not json','[1,2]','null','{"day":"x","paid":7,"streak":-4,"last":{},"base":3}']){
  const jar={'bay-errands':junk},store={getItem:key=>jar[key],setItem(key,value){jar[key]=value}}
  const fresh=board({store,get:()=>0,now:()=>new Date(2026,11,21,10)})
  assert.equal(fresh.rows().length,3,junk);assert.equal(fresh.streak,0,junk);assert.deepEqual(fresh.ready(),[],junk)
  assert.equal(JSON.parse(jar['bay-errands']).day,dayNumber(new Date(2026,11,21,10)),junk)
 }
}
{
 // The rap sheet counts errands, and a full sweep makes the news in a line that fits the ticker.
 for(const key of ['errands','errandCash','errandStreak'])assert(sheet.some(r=>r[0]===key),key)
 assert((wires.errands||[]).length>=2,'two errand headlines')
 for(const line of wires.errands)for(const streak of [1,7,365])assert(fill(line,{streak}).length<=72,line)
}
console.log('errands: pool, rotation, midnight, progress, pay, sweep bonus, streaks, wiped sheets and damaged saves pass')
