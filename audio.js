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
 $('audio').onclick=()=>{
  if(!ctx){
   const Audio=window.AudioContext||window.webkitAudioContext
   if(!Audio)return
   ctx=new Audio();master=ctx.createGain();master.connect(ctx.destination)
   motor=voice('triangle');alarm=voice('sine')
  }
  ctx.resume()
  mode=(mode+1)%4;beat=next=0
  $('audio').textContent=['Muted','Sound','Radio 88','East FM'][mode]
  note(660,.13,.12)
 }
 function silence(){if(ctx)master.gain.setTargetAtTime(0,ctx.currentTime,.015)}
 window.addEventListener('blur',silence)
 document.addEventListener('visibilitychange',silence)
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
 return {update,note}
}
