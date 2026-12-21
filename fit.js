// Keeps the game fitted and awake on phones, including the iPhone Home Screen app.
// iPads report themselves as Macs, so a Mac with a touch screen counts too.
export const ios=(agent='',touches=0)=>/iPhone|iPad|iPod/.test(agent)||/Macintosh/.test(agent)&&touches>1
export function standalone(win){
 try{return win.navigator?.standalone===true||!!win.matchMedia?.('(display-mode:standalone),(display-mode:fullscreen)')?.matches}catch{return false}
}
// Safari on an iPhone or iPad that is not yet on the Home Screen is told how to get there.
export const tip=({agent,touches,alone})=>ios(agent,touches)&&!alone?'Full screen · In Safari tap Share, then Add to Home Screen':''
// The delays after a turn at which the size is checked again: iOS reports the old one for a moment.
export const settles=[120,400,900]
export function fit({win=window,doc=document,resize,stale=()=>true,worker='sw.js'}){
 let timers=[],lock=null,asking=false
 const size=()=>{if(stale())resize()}
 function settle(){
  size()
  for(const t of timers)win.clearTimeout(t)
  timers=settles.map(ms=>win.setTimeout(size,ms))
 }
 win.addEventListener('orientationchange',settle)
 win.addEventListener('pageshow',settle)
 win.visualViewport?.addEventListener?.('resize',settle)
 // The keyboard can leave the page scrolled up after a word is typed.
 doc.addEventListener('focusout',()=>win.setTimeout(()=>win.scrollTo?.(0,0),60))
 const alone=standalone(win)
 doc.documentElement?.classList.toggle('standalone',alone)
 // Keep the screen on while the game is in front. Browsers without the API, or that refuse, carry on as before.
 function wake(){
  const api=win.navigator?.wakeLock
  if(lock||asking||doc.hidden||!api)return
  asking=true
  let ask
  try{ask=api.request('screen')}catch{asking=false;return}
  ask.then(held=>{asking=false;lock=held;held.addEventListener?.('release',()=>{lock=null})},()=>{asking=false})
 }
 doc.addEventListener('visibilitychange',()=>{if(!doc.hidden){wake();settle()}})
 win.addEventListener('pointerdown',wake,{passive:true})
 // The Home Screen app keeps a copy of the game so that it can start without a connection.
 if(alone&&worker)try{win.navigator?.serviceWorker?.register(worker)?.catch?.(()=>{})}catch{}
 return {alone,settle,wake,get awake(){return !!lock},tip:tip({agent:win.navigator?.userAgent,touches:win.navigator?.maxTouchPoints,alone})}
}
