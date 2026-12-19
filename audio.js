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
  mode=(mode+1)%3
  $('audio').textContent=['Muted','Sound','Radio 88'][mode]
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
