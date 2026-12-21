import {Vector3} from 'three'

const looks=['Natural','Postcard','Cinema','Silver']
const filters=['none','saturate(1.33) contrast(1.06) sepia(.12)','contrast(1.16) saturate(.8) hue-rotate(-8deg)','grayscale(1) contrast(1.2)']
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))

export function photography({$,R,C,dog,head,car,rooms,blocks,drawScene,clearInput,subject,atmosphere}){
 const panel=$('photoMode'),surface=$('photoView'),ctx=surface.getContext('2d')
 const zoom=$('lens'),tilt=$('elevation'),target=new Vector3(),sample=new Vector3()
 let actor,yaw,pitch,distance,filter=0,restore,drag,queued=false
 function paint(){
  queued=false
  if(!panel.open)return
  const room=rooms.active,reference=actor.position
  target.copy(reference)
  target.y+=Number(tilt.value)
  const d=distance*100/Number(zoom.value)
  const end=new Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(d).add(target)
  end.y=Math.max(.22,end.y)
  for(let i=1;i<=60;i++){
   sample.lerpVectors(target,end,i/60)
   if(room?Math.abs(sample.x)>6.68||Math.abs(sample.z)>7.55||sample.y>4.6:
      sample.y<8&&blocks.some(([x,z,w,h])=>Math.abs(x-sample.x)<w+.17&&Math.abs(z-sample.z)<h+.17)){
    end.lerpVectors(target,end,Math.max(.06,(i-1)/60));break
   }
  }
  C.position.copy(end);C.lookAt(target)
  if(room)R.render(dog.parent,C)
  else{atmosphere();drawScene()}
  const source=R.domElement
  if(surface.width!==source.width||surface.height!==source.height){
   surface.width=source.width;surface.height=source.height
  }
  ctx.filter=filters[filter];ctx.drawImage(source,0,0)
 }
 function refresh(){if(!queued){queued=true;requestAnimationFrame(paint)}}
 function frameSubject(obj){
  actor=obj
  const pet=actor===dog
  const scale=pet?2.98:actor===car?7.2:11
  yaw=actor.rotation.y+Math.PI+(pet?head.rotation.y+.18:.74)
  pitch=pet?.14:.24
  distance=scale*Math.max(1,(pet?.66:1)/C.aspect)
  zoom.value=100;tilt.value=pet?.72:actor===car?1:1.55
  $('focusObject').textContent=pet?'Terrier':actor===car?'Vehicle':'Ride'
 }
 function open(){
  if(panel.open)return
  clearInput()
  restore={position:C.position.clone(),rotation:C.quaternion.clone()}
  frameSubject(subject())
  $('focusObject').hidden=!!rooms.active||actor!==dog||dog.position.distanceTo(car.position)>24
  $('ui').style.visibility='hidden'
  $('opening')?.classList.remove('play')
  panel.showModal()
  paint()
 }
 function close(){
  if(!panel.open)return
  panel.close();drag=null
  $('ui').style.visibility=''
  C.position.copy(restore.position);C.quaternion.copy(restore.rotation)
  clearInput()
 }
 panel.oncancel=e=>{e.preventDefault();close()}
 $('photoDone').onclick=close
 $('focusObject').onclick=()=>{frameSubject(actor===dog?car:dog);refresh()}
 $('photoLook').onclick=()=>{filter=(filter+1)%looks.length;$('photoLook').textContent=looks[filter];refresh()}
 $('photoGrid').onclick=()=>{const el=$('thirds');el.hidden=!el.hidden;$('photoGrid').setAttribute('aria-pressed',String(!el.hidden))}
 $('saveShot').onclick=()=>{
  if(queued)paint()
  const link=document.createElement('a')
  link.download='Barkside-'+Date.now()+'.png'
  link.href=surface.toDataURL('image/png');link.click()
 }
 zoom.oninput=tilt.oninput=refresh
 surface.onpointerdown=e=>{
  surface.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,id:e.pointerId}
 }
 surface.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  yaw-=(e.clientX-drag.x)*.009
  pitch=clamp(pitch+(e.clientY-drag.y)*.006,-.4,1.42)
  drag.x=e.clientX;drag.y=e.clientY;refresh()
 }
 surface.onlostpointercapture=()=>drag=null
 surface.onwheel=e=>{e.preventDefault();zoom.value=Number(zoom.value)-e.deltaY*.1;refresh()}
 addEventListener('resize',()=>{if(panel.open)refresh()})
 return {open,close,get active(){return panel.open}}
}
