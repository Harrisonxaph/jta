import assert from 'node:assert/strict'
import {glyphs,names,strip,stakes,freeStake,triple,double,score,spin,payback,dayKey,play,verdict,machine} from './slots.js'
import {wires,fill} from './bulletin.js'
import {sheet} from './record.js'
const symbols=Object.keys(glyphs)
{
 // Six symbols on a sixteen-stop reel; the rarer the symbol, the better it pays.
 assert.equal(strip.length,16);assert.deepEqual([...new Set(strip)].sort(),[...symbols].sort())
 for(const s of symbols)assert(glyphs[s]&&names[s]&&triple[s]>0&&double[s]>0,s)
 const count=s=>strip.filter(x=>x===s).length
 const ranked=[...symbols].sort((a,b)=>count(a)-count(b))
 for(let i=1;i<ranked.length;i++){
  assert(triple[ranked[i-1]]>=triple[ranked[i]],ranked[i-1]+' should pay at least '+ranked[i])
  assert(double[ranked[i-1]]>=double[ranked[i]])
 }
 for(const s of symbols)assert(triple[s]>double[s]*3,'three '+s+' beats a pair')
 assert.equal(count('bone'),1);assert.equal(triple.bone,Math.max(...Object.values(triple)))
 assert.deepEqual(stakes,[10,50,200]);assert(stakes.includes(freeStake))
}
{
 // Three alike, a pair in any two windows, or nothing.
 assert.deepEqual(score(['bone','bone','bone']),{kind:'three',symbol:'bone',times:100})
 assert.deepEqual(score(['star','ball','star']),{kind:'pair',symbol:'star',times:2})
 assert.deepEqual(score(['paw','paw','bell']),{kind:'pair',symbol:'paw',times:1})
 assert.deepEqual(score(['bell','seven','seven']),{kind:'pair',symbol:'seven',times:3})
 assert.deepEqual(score(['bell','seven','paw']),{kind:'none',symbol:null,times:0})
 // The house keeps a small edge: the machine pays back between 90 and 96 cents in the dollar.
 const back=payback()
 assert(back>.9&&back<.96,'payback '+back)
 let hits=0
 for(const a of strip)for(const b of strip)for(const c of strip)if(score([a,b,c]).times)hits++
 assert(hits/strip.length**3>.4&&hits/strip.length**3<.65,'something comes back about half the time')
}
{
 // Each reel stops where its own roll says, and a roll of exactly one still lands on the reel.
 const rolls=[0,.5,.999],result=spin(()=>rolls.shift())
 assert.deepEqual(result.stops,[0,8,15]);assert.deepEqual(result.reels,[strip[0],strip[8],strip[15]])
 assert.deepEqual(spin(()=>1).stops,[15,15,15])
 const fixed=stop=>()=>(stop+.5)/strip.length
 assert.equal(spin(fixed(7)).kind,'three');assert.equal(spin(fixed(7)).symbol,'bone')
 // Over many spins the return settles near the published payback.
 let seed=7,staked=0,paid=0
 const random=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648
 for(let i=0;i<60000;i++){const r=play({stake:10,cash:1e9,random});staked+=10;paid+=r.paid}
 assert(Math.abs(paid/staked-payback())<.06,'long run '+paid/staked)
}
{
 // A play needs a listed stake and the money to cover it; the free spin needs neither.
 assert.deepEqual(play({stake:25,cash:500}),{error:'Pick a stake'})
 assert.deepEqual(play({stake:50,cash:20}),{error:'Need $30 more'})
 const bone=()=>(7+.5)/16,ball=()=>.01
 const jackpot=play({stake:200,cash:200,random:bone})
 assert.equal(jackpot.paid,20000);assert.equal(jackpot.net,19800);assert.equal(jackpot.stake,200);assert.equal(jackpot.free,false)
 const rolls=[0,1/16,2/16+.01],miss=play({stake:10,cash:10,random:()=>rolls.shift()})
 assert.deepEqual(miss.reels,['ball','paw','bell']);assert.equal(miss.paid,0);assert.equal(miss.net,-10)
 const free=play({stake:10,free:true,cash:0,random:ball})
 assert.equal(free.stake,freeStake);assert.equal(free.paid,freeStake*triple.ball);assert.equal(free.net,free.paid,'a free spin costs nothing')
 assert.equal(verdict(jackpot),'Three bones · $20000');assert.equal(verdict(miss),'No luck this time')
 assert.equal(verdict({kind:'pair',symbol:'paw',paid:50,stake:50,free:false}),'A pair of paws · Stake back')
 assert.equal(verdict({kind:'pair',symbol:'paw',paid:50,stake:50,free:true}),'A pair of paws · $50')
 assert.equal(dayKey(new Date(2026,0,5)),'2026-01-05');assert.equal(dayKey(new Date(2026,11,21)),'2026-12-21')
}
{
 // The machine: money moves at the pull, the free spin is once a day, and leaving mid-spin settles at once.
 const el=()=>({textContent:'',className:'',hidden:false,disabled:false,classList:{toggle(){}},onclick:null,children:[]})
 const dom={fruit:{...el(),open:false,showModal(){this.open=true},close(){this.open=false;this.onclose?.()},addEventListener(type,fn){this.onclose=fn}},
  reels:{children:[el(),el(),el()]},stakes:{children:[el(),el(),el()]},slotMsg:el(),spin:el(),freeSpin:el(),cashOut:el(),slotCash:el()}
 const ledger={},jobs={cash:100,earn(n){this.cash+=n},spend(n){if(this.cash<n)return false;this.cash-=n;return true}}
 const stats={add:(k,n=1)=>ledger[k]=(ledger[k]||0)+n,peak:(k,v)=>ledger[k]=Math.max(ledger[k]||0,v)}
 const saved={},store={getItem:k=>saved[k]??null,setItem:(k,v)=>saved[k]=v}
 const reports=[],queue=[]
 let rolls=[],day='2026-12-21',cleared=0
 const m=machine({$:id=>dom[id],jobs,stats,music:{note(){}},news:{report:(kind,d)=>reports.push([kind,d])},clearInput:()=>cleared++,random:()=>rolls.shift()??.01,today:()=>day,store,wait:fn=>(queue.push(fn),queue.length)})
 const finish=()=>{while(queue.length)queue.shift()()}
 assert.equal(m.paused,false);assert.equal(m.free,true)
 m.open()
 assert(m.paused);assert.equal(dom.slotMsg.textContent,'Your free spin is waiting');assert.equal(dom.spin.textContent,'Spin · $10');assert.equal(dom.freeSpin.hidden,false)
 // A losing $10 spin.
 rolls=[0,1/16,2/16+.01];dom.spin.onclick()
 assert.equal(jobs.cash,90,'the stake leaves at once');assert(m.spinning);assert.equal(dom.spin.disabled,true)
 dom.spin.onclick();assert.equal(jobs.cash,90,'no second pull while the reels turn')
 finish()
 assert(!m.spinning);assert.equal(dom.slotMsg.textContent,'No luck this time');assert.deepEqual(dom.reels.children.map(r=>r.textContent),[glyphs.ball,glyphs.paw,glyphs.bell])
 // The free spin pays without a stake and is gone until tomorrow.
 rolls=[.01,.01,.01];dom.freeSpin.onclick();finish()
 assert.equal(jobs.cash,90+freeStake*triple.ball);assert.equal(m.free,false);assert.equal(dom.freeSpin.hidden,true);assert.equal(saved['bay-luck'],'2026-12-21')
 assert.equal(dom.slotMsg.textContent,'Three balls · $200')
 // A bigger stake, a jackpot, and the news hears about it.
 dom.stakes.children[1].onclick();assert.equal(dom.spin.textContent,'Spin · $50')
 const before=jobs.cash
 rolls=[7.5/16,7.5/16,7.5/16];dom.spin.onclick()
 assert.equal(jobs.cash,before+50*triple.bone-50)
 m.settle();assert(!m.spinning);assert.equal(dom.slotMsg.textContent,'Three bones · $5000')
 assert.deepEqual(reports,[['jackpot',{total:5000}]])
 // Not enough money for the top stake.
 jobs.cash=120;dom.stakes.children[2].onclick();dom.spin.onclick()
 assert.equal(dom.slotMsg.textContent,'Need $80 more');assert.equal(jobs.cash,120);assert(!m.spinning)
 // Closing mid-spin keeps the result.
 dom.stakes.children[0].onclick();rolls=[.01,.01,.5];dom.spin.onclick();dom.cashOut.onclick()
 assert(!m.paused);assert(!m.spinning);assert.equal(jobs.cash,120,'a pair of balls returns the stake')
 assert.deepEqual(ledger,{spins:4,slotStaked:70,slotWon:200+5000+10,slotBest:5000})
 assert(cleared>=2)
 day='2026-12-22';assert.equal(m.free,true,'a new day, a new free spin')
 m.open();m.key({code:'KeyE'});assert(!m.paused)
 // With storage switched off the machine still works, and the free spin is still once a day.
 const locked={getItem(){throw Error('denied')},setItem(){throw Error('denied')}}
 const off=machine({$:id=>dom[id],jobs,stats,music:{note(){}},news:{report(){}},clearInput(){},random:()=>.01,today:()=>day,store:locked,wait:fn=>(queue.push(fn),queue.length)})
 assert.equal(off.free,true);off.open();dom.freeSpin.onclick();off.settle()
 assert.equal(off.free,false);assert.equal(dom.freeSpin.hidden,true)
}
{
 // News and the rap sheet know about the slots.
 assert((wires.jackpot||[]).length>=2)
 for(const line of wires.jackpot)assert(fill(line,{total:20000,place:'Rose Lane'}).length<=72,line)
 for(const key of ['spins','slotBest','slotStaked','slotWon'])assert(sheet.some(r=>r[0]===key),key)
}
console.log('slots: reels, paytable, house edge, stakes, free spin, machine and records pass')
