// The first two stations are hand-written below. The rest are plain data:
// a step is a sixteenth note, roots move one per bar and every pattern entry
// is [step, semitones above the root, seconds].
export const stations=[
 {name:'Radio 88',blurb:'Drive-time funk · In vehicles'},
 {name:'East FM',blurb:'Synth pop · Everywhere'},
 {name:'Howl 101',blurb:'Breakbeat · Everywhere',step:.112,key:98,roots:[0,0,3,3,5,5,3,-2],
  kick:[0,3,10],snare:[4,12],hat:[0,2,4,6,8,10,12,14],wave:'sawtooth',tone:'square',
  bass:[[0,0],[3,0],[6,12],[8,0],[11,7],[14,10]],
  lead:[[[0,24],[2,27],[4,31],[7,27],[10,24],[12,22]],[[0,31],[3,29],[6,27],[8,24],[12,27]]]},
 {name:'Low Tide',blurb:'Slow lounge · Everywhere',step:.2,key:87.31,roots:[0,5,-2,3],
  kick:[0,10],snare:[8],hat:[4,12],wave:'sine',tone:'sine',pad:[12,16,19,23],
  bass:[[0,0,.7],[6,7,.4],[10,12,.5]],
  lead:[[[2,19,.8],[8,22,.8],[12,24,.9]],[[0,26,1],[6,24,.6],[10,19,1]]]},
 {name:'Kennel Klassics',blurb:'Music-box waltz · Everywhere',step:.16,steps:12,key:130.81,roots:[0,-5,-3,-7,0,-5,5,0],
  kick:[],snare:[],hat:[],wave:'triangle',tone:'sine',
  bass:[[0,0,.5],[4,7,.3],[8,7,.3]],
  lead:[[[0,24],[2,28],[4,31],[6,36],[8,31],[10,28]],[[0,26],[2,31],[4,35],[6,38],[8,35],[10,31]]]}
]
export const dial=['Muted','Sound',...stations.map(s=>s.name)]
// The notes a data station plays on one step, as [hz, seconds, volume, wave, drop].
export function sequence(s,beat){
 const steps=s.steps||16,n=beat%steps,bar=Math.floor(beat/steps),root=s.roots[bar%s.roots.length],hz=i=>s.key*2**(i/12),out=[]
 if(s.kick.includes(n))out.push([150,.22,.19,'sine',.27])
 if(s.snare.includes(n))out.push([340,.13,.05,'triangle',.4])
 if(s.hat.includes(n))out.push([6200,.05,.016,'square',.5])
 for(const [at,i,len=.3] of s.bass)if(at===n)out.push([hz(root+i),len,.115,s.wave,1])
 for(const [at,i,len=.34] of s.lead[bar%s.lead.length])if(at===n)out.push([hz(root+i),len,.045,s.tone,1.003])
 if(s.pad&&n===0)for(const i of s.pad)out.push([hz(root+i),s.step*steps*.92,.02,'sine',1])
 return out
}
export function soundtrack($){
 let ctx,master,motor,alarm,mode=0,beat=0,next=0
 function voice(type){
  const osc=ctx.createOscillator(),gain=ctx.createGain()
  osc.type=type;gain.gain.value=0
  osc.connect(gain);gain.connect(master);osc.start()
  return {osc,gain}
 }
 function note(hz,duration,volume,type='sine',drop=1){
  if(!mode||!ctx)return
  const {osc,gain}=voice(type),t=ctx.currentTime
  osc.frequency.setValueAtTime(hz,t)
  osc.frequency.exponentialRampToValueAtTime(hz*drop,t+duration)
  gain.gain.linearRampToValueAtTime(volume,t+.009)
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
  osc.stop(t+duration+.01)
 }
 const api={update,note,tune,dial,onTune:null,get mode(){return mode}}
 // Must run inside a tap or key press so the browser lets the sound start.
 function tune(to){
  if(!ctx){
   const Audio=window.AudioContext||window.webkitAudioContext
   if(!Audio)return false
   ctx=new Audio();master=ctx.createGain();master.connect(ctx.destination)
   motor=voice('triangle');alarm=voice('sine')
  }
  ctx.resume()
  mode=(to%dial.length+dial.length)%dial.length;beat=next=0
  $('audio').textContent=dial[mode]
  note(660,.13,.12)
  api.onTune?.(dial[mode],mode>1?stations[mode-2].blurb:mode?'Effects only':'Sound off')
  return true
 }
 $('audio').onclick=()=>tune(mode+1)
 function silence(){if(ctx)master.gain.setTargetAtTime(0,ctx.currentTime,.015)}
 window.addEventListener('blur',silence)
 document.addEventListener('visibilitychange',silence)
 // A phone suspends the sound when the game goes to the background; the next touch or return brings it back.
 const revive=()=>{if(ctx&&ctx.state!=='running'&&!document.hidden)ctx.resume().catch(()=>{})}
 window.addEventListener('pointerdown',revive,{passive:true})
 document.addEventListener('visibilitychange',revive)
 function update(drive,v,wanted,paused){
  if(!ctx)return
  if(!mode||paused||document.hidden){silence();return}
  const t=ctx.currentTime,rpm=Math.abs(v)
  master.gain.setTargetAtTime(.66,t,.03)
  motor.osc.frequency.setTargetAtTime(49+rpm*2.5+rpm%9*7,t,.07)
  motor.gain.gain.setTargetAtTime(drive?.084:0,t,.05)
  alarm.osc.frequency.setTargetAtTime(690+191*Math.sin(t*5),t,.037)
  alarm.gain.gain.setTargetAtTime(wanted?.033:0,t,.09)
  // East FM plays on foot too. The melody answers the bass every second bar.
  if(mode===3&&t>next){
   const bar=(beat>>4)%8,n=beat%16
   const hz=i=>110*2**(i/12),base=[0,0,-5,-5,-2,-2,-7,-5][bar]
   next=t+.134
   if(n%4===0||n===11)note(162,.23,.18,'sine',.26)
   if(n%4===2)note(6500,.06,.018,'square',.45)
   if(n===4||n===12)note(360,.13,.05,'triangle',.38)
   if([0,3,6,8,11,14].includes(n))note(hz(base+(n===6?7:0)),.33,.122,'triangle')
   if(n===0||n===10)for(const i of [12,bar<2?15:16,19,26])note(hz(base+i),.86,.024,'sine')
   const lead=[[0,24],[3,27],[5,31],[8,34],[11,31],[14,29]].find(a=>a[0]===n)
   if(lead&&bar%2===0)note(hz(lead[1]+(bar===6?-5:0)),.35,.049,'triangle',1.004)
   if(bar%2&&[2,6,12].includes(n))note(hz(base+(n===6?26:31)),.52,.038)
   beat++
  }
  if(mode>3&&t>next){
   const s=stations[mode-2]
   next=t+s.step
   for(const n of sequence(s,beat))note(...n)
   beat++
  }
  if(mode===2&&drive&&t>next){
   next=t+.157
   const root=[110,87.31,130.81,98][(beat>>4)%4]
   if(beat%4===0)note(138,.19,.2,'sine',.28)
   if(beat%4===2)note(4400,.043,.019,'triangle',.38)
   if([0,3,6].includes(beat%8))note(root*(beat%8===3?1.5:1),.29,.12,'triangle')
   if(beat%4===1)note(root*[3,4,5,4,6,5,4,3][(beat>>2)%8],.4,.052)
   beat++
  }
 }
 return api
}
