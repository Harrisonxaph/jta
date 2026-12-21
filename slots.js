import {saves} from './persistence.js'
// Lucky Bone slots at the Lucky Star Casino: three reels, fixed odds and a house edge.
export const glyphs={bone:'🦴',seven:'7',star:'★',bell:'🔔',paw:'🐾',ball:'🎾'}
export const names={bone:'bones',seven:'sevens',star:'stars',bell:'bells',paw:'paws',ball:'balls'}
// Sixteen stops on every reel. The rarer the symbol, the more it pays.
export const strip=['ball','paw','bell','ball','star','paw','ball','bone','paw','bell','ball','seven','star','paw','ball','bell']
export const stakes=[10,50,200],freeStake=50
export const triple={bone:100,seven:40,star:20,bell:10,paw:6,ball:4}
export const double={bone:3,seven:3,star:2,bell:1,paw:1,ball:1}
export function score(reels){
 const [a,b,c]=reels
 if(a===b&&b===c)return {kind:'three',symbol:a,times:triple[a]}
 const symbol=a===b||a===c?a:b===c?b:null
 return symbol?{kind:'pair',symbol,times:double[symbol]}:{kind:'none',symbol:null,times:0}
}
export function spin(random=Math.random){
 const stops=[0,1,2].map(()=>Math.min(strip.length-1,Math.floor(random()*strip.length)))
 const reels=stops.map(i=>strip[i])
 return {stops,reels,...score(reels)}
}
// The share of all money staked that the machine pays back, counted over every combination.
export function payback(){
 let total=0
 for(const a of strip)for(const b of strip)for(const c of strip)total+=score([a,b,c]).times
 return total/strip.length**3
}
export const dayKey=(date=new Date())=>date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0')
// One play. The day's free spin is staked by the house.
export function play({stake,free=false,cash=0,random}){
 if(!free&&!stakes.includes(stake))return {error:'Pick a stake'}
 const bet=free?freeStake:stake
 if(!free&&cash<bet)return {error:'Need $'+(bet-cash)+' more'}
 const result=spin(random),paid=bet*result.times
 return {...result,stake:bet,free,paid,net:paid-(free?0:bet)}
}
export function verdict(result){
 if(result.kind==='none')return 'No luck this time'
 const what=(result.kind==='three'?'Three ':'A pair of ')+names[result.symbol]
 return what+' · '+(result.paid===result.stake&&!result.free?'Stake back':'$'+result.paid)
}
// The machine itself: a dialog with three reels, three stakes and one free spin a day.
export function machine({$,jobs,stats,music,news,clearInput,random=Math.random,today=()=>dayKey(),store,wait=(fn,ms)=>setTimeout(fn,ms)}){
 const panel=$('fruit'),reels=[...$('reels').children],msg=$('slotMsg'),bets=[...$('stakes').children]
 let stake=stakes[0],busy=null
 // Storage can be switched off in the browser; the day is then remembered until the page closes.
 let spent=null
 const freeReady=()=>{
  let last=spent
  try{last=(store||saves).getItem('bay-luck')??spent}catch{}
  return last!==today()
 }
 function render(){
  bets.forEach((b,i)=>{b.textContent='$'+stakes[i];b.classList.toggle('on',stakes[i]===stake);b.disabled=!!busy})
  $('spin').textContent='Spin · $'+stake;$('spin').disabled=!!busy
  $('freeSpin').hidden=!freeReady();$('freeSpin').disabled=!!busy
  $('slotCash').textContent='$'+jobs.cash
 }
 function show(result){
  reels.forEach((el,i)=>el.textContent=glyphs[result.reels[i]])
  msg.textContent=verdict(result);msg.className=result.paid?'win':''
  if(result.paid>=result.stake*20){music.note(784,.12,.1,'triangle',1);music.note(1175,.3,.1,'triangle',1)}
  else if(result.paid)music.note(880,.14,.09,'sine',1.3)
  busy=null;render()
 }
 // Money moves the moment the lever is pulled; the reels only reveal it.
 function pull(free){
  if(busy)return
  const result=play({stake,free,cash:jobs.cash,random})
  if(result.error){msg.textContent=result.error;msg.className='';return}
  if(free){spent=today();try{(store||saves).setItem('bay-luck',spent)}catch{}}
  if(result.net>0)jobs.earn(result.net);else if(result.net<0)jobs.spend(-result.net)
  stats.add('spins');if(!free)stats.add('slotStaked',result.stake)
  if(result.paid){stats.add('slotWon',result.paid);stats.peak('slotBest',result.paid)}
  if(result.times>=20)news.report('jackpot',{total:result.paid})
  stats.save?.()
  busy={result,timers:[]}
  msg.textContent=free?'Free spin · On the house':'';msg.className=''
  render()
  let tick=0
  const roll=()=>{
   if(!busy)return
   tick++
   reels.forEach((el,i)=>{if(tick<6+i*4)el.textContent=glyphs[strip[(tick*3+i*5)%strip.length]];else el.textContent=glyphs[result.reels[i]]})
   if(tick>=6+2*4){show(result);return}
   if(tick%2)music.note(440+tick*18,.03,.03,'square')
   busy.timers.push(wait(roll,80))
  }
  roll()
 }
 // Leaving mid-spin shows the result at once.
 function settle(){
  if(!busy)return
  const {result,timers}=busy
  timers.forEach(clearTimeout);show(result)
 }
 bets.forEach((b,i)=>b.onclick=()=>{stake=stakes[i];render()})
 $('spin').onclick=()=>pull(false)
 $('freeSpin').onclick=()=>pull(true)
 const leave=()=>{settle();panel.close()}
 $('cashOut').onclick=leave
 panel.addEventListener('close',()=>{settle();clearInput()})
 return {get paused(){return panel.open},get free(){return freeReady()},get spinning(){return !!busy},settle,
  open(){
   if(panel.open)return
   clearInput();busy=null
   reels.forEach((el,i)=>el.textContent=glyphs[['bone','seven','star'][i]])
   msg.textContent=freeReady()?'Your free spin is waiting':'Pick a stake and spin';msg.className=''
   render();panel.showModal()
  },
  key(e){
   if(e.repeat)return
   if(e.code==='KeyE'||e.code==='Escape')leave()
   else if(e.code==='Space'||e.code==='KeyF'||e.code==='Enter'){e.preventDefault?.();pull(false)}
  }}
}
