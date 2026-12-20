const walls=new Set([1,8,10,12,17,19,22,26,29,31])
const key=14,exit=6
export function yard(){
 let pos=28,turn=0,held=false
 const beam=t=>[[2,3,4,5][t%4],23+t%3,15+t%2]
 function move(dx,dz){
  const next=pos+dx+dz*7
  if(pos%7+dx<0||pos%7+dx>=7||next<0||next>=35||walls.has(next))return
  pos=next;turn++
  if(beam(turn).includes(pos))return 'caught'
  if(pos===key)held=true
  if(pos===exit&&held)return 'escaped'
  if(turn>=20)return 'caught'
 }
 return {move,get pos(){return pos},get turn(){return turn},get held(){return held},get danger(){return beam(turn+1)}}
}
export function custody({$,clearInput,release}){
 const panel=$('custody'),grid=$('yard'),status=$('sentence')
 let run
 function finish(escaped){
  panel.close();clearInput();release(escaped)
 }
 function render(){
  grid.replaceChildren()
  const danger=run.danger
  for(let i=0;i<35;i++){
   const el=document.createElement('span')
   el.className=run.pos===i?'dog':walls.has(i)?'wall':danger.includes(i)?'beam':i===exit?'exit':''
   if(run.pos===i&&danger.includes(i))el.style.boxShadow='inset 0 0 0 4px #f23a32'
   el.textContent=run.pos===i?'🐶':i===key&&!run.held?'🔑':i===exit?'➜':el.className==='beam'?'!':''
   grid.append(el)
  }
  status.textContent=(run.held?'Reach the green exit':'Collect the key')+' · '+(20-run.turn)+' turns'
 }
 function step(x,z){
  if(!run)return
  const result=run.move(x,z)
  if(result==='escaped')finish(true)
  else if(result==='caught'){
   run=null;grid.hidden=true;status.textContent='Caught · Try again or take release'
   $('breakout').hidden=false
  }else render()
 }
 const keys=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Space']
 const moves=[[-1,0],[0,-1],[0,1],[1,0],[0,0]]
 for(const [i,b] of [...$('moves').children].entries())b.onclick=()=>step(...moves[i])
 $('breakout').onclick=()=>{run=yard();grid.hidden=false;$('breakout').hidden=true;render()}
 $('release').onclick=()=>finish(false)
 panel.oncancel=e=>{e.preventDefault();finish(false)}
 return {get paused(){return panel.open},open(){
  run=null;clearInput();grid.hidden=true;$('breakout').hidden=false
  status.textContent='Take release or risk a two-star escape'
  panel.showModal()
 },key(e){
  const i=keys.indexOf(e.code)
  if(i>=0){e.preventDefault();if(!e.repeat)step(...moves[i])}
 }}
}
