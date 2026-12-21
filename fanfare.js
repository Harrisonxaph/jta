// Full-screen result banners and short name cards. Both ignore pointer input
// and queue so a jump bonus never hides a job result.
const tones={
 passed:[[0,523],[.11,659],[.22,784],[.36,1047]],
 bonus:[[0,659],[.1,880],[.2,1175]],
 failed:[[0,330],[.16,262],[.34,196]],
 dead:[[0,294],[.22,233],[.46,175],[.72,131]],
 busted:[[0,392],[.14,392],[.28,311]]
}
export function fanfare($,note=()=>{}){
 if(typeof document==='undefined')return {show(){},card(){},tick(){},get busy(){return false}}
 const style=document.createElement('style')
 style.textContent=`
 #banner{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%) rotate(-4deg);text-align:center;pointer-events:none;white-space:nowrap;opacity:0;z-index:2}
 #banner strong{display:block;font-weight:400;font-size:clamp(46px,10vw,128px);line-height:.95;letter-spacing:-.02em;-webkit-text-stroke:9px #10263e;paint-order:stroke;text-shadow:4px 7px #10263e;color:var(--ink)}
 #banner span{display:inline-block;margin-top:10px;font-size:clamp(17px,2.5vw,32px);background:#102338f2;border-radius:12px;padding:4px 16px;color:white;white-space:normal;max-width:86vw}
 #banner span:empty{display:none}
 #banner.on{animation:bannerPop var(--life) both}
 @keyframes bannerPop{0%{opacity:0;transform:translate(-50%,-50%) rotate(-4deg) scale(1.7)}7%{opacity:1;transform:translate(-50%,-50%) rotate(-4deg) scale(1)}86%{opacity:1;transform:translate(-50%,-50%) rotate(-4deg) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) rotate(-4deg) scale(.94)}}
 #card{position:absolute;left:50%;top:21%;transform:translateX(-50%);text-align:center;pointer-events:none;white-space:nowrap;opacity:0;transition:opacity .45s}
 #card.on{opacity:1}
 #card b{display:block;font-weight:400;font-size:clamp(26px,3.6vw,48px);-webkit-text-stroke:5px #10263e;paint-order:stroke;color:white;letter-spacing:-.01em}
 #card small{display:inline-block;max-width:min(74vw,560px);white-space:normal;font:700 13px Arial;letter-spacing:.16em;text-transform:uppercase;color:#ffdc41;text-shadow:0 1px 3px #10263e,0 0 2px #10263e}
 #ui.indoors :is(#banner,#card),#ui.onrail #card,#banner.on~#card{display:none}
 #ui.fallen>:not(#banner){opacity:0;pointer-events:none}
 @media(prefers-reduced-motion:reduce){
  #banner.on{animation-name:bannerFade}
  @keyframes bannerFade{0%,100%{opacity:0}8%,86%{opacity:1}}
 }
 @media(max-height:430px){#banner{top:44%}#banner strong{font-size:clamp(40px,8vw,72px);-webkit-text-stroke-width:7px}#card{top:27%}}
 `
 document.head.append(style)
 const banner=document.createElement('div'),card=document.createElement('div')
 banner.id='banner';card.id='card'
 banner.setAttribute('role','status')
 banner.innerHTML='<strong></strong><span></span>'
 card.innerHTML='<b></b><small></small>'
 $('ui').append(banner,card)
 const inks={passed:'#ffdc41',bonus:'#6bf7ba',failed:'#ff7a5c',dead:'#e8edf3',busted:'#7cc0ff'}
 const queue=[]
 let left=0,cardLeft=0,tune=null,played=0
 function play({kind,title,detail,seconds}){
  banner.firstChild.textContent=title
  banner.lastChild.textContent=detail
  banner.style.setProperty('--ink',inks[kind]||inks.passed)
  banner.style.setProperty('--life',seconds+'s')
  banner.classList.remove('on')
  void banner.offsetWidth
  banner.classList.add('on')
  left=seconds;tune=tones[kind]||null;played=0
 }
 function show(kind,title,detail='',seconds=3){
  const entry={kind,title,detail,seconds}
  // Knockouts and arrests replace whatever was on screen.
  if(kind==='dead'||kind==='busted'){queue.length=0;play(entry);return}
  if(left>0)queue.push(entry)
  else play(entry)
  if(queue.length>3)queue.shift()
 }
 function name(title,detail='',seconds=2.6){
  card.firstChild.textContent=title
  card.lastChild.textContent=detail
  card.classList.add('on');cardLeft=seconds
 }
 function tick(dt){
  if(left>0){
   const age=+banner.style.getPropertyValue('--life').slice(0,-1)-left
   while(tune&&played<tune.length&&tune[played][0]<=age){
    note(tune[played][1],.34,.13,'triangle',1.002);played++
   }
   if((left-=dt)<=0){
    banner.classList.remove('on')
    if(queue.length)play(queue.shift())
   }
  }
  if(cardLeft>0&&(cardLeft-=dt)<=0)card.classList.remove('on')
 }
 return {show,card:name,tick,get busy(){return left>0},get text(){return left>0?banner.firstChild.textContent:''}}
}
