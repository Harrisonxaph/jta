import {Scene,PerspectiveCamera,Color,HemisphereLight,DirectionalLight,WebGLRenderTarget,SRGBColorSpace} from 'three'
import {releases,lot} from './showroom.js'

// Photograph the same model used on the street without disturbing the paused world.
export function studio(renderer,vehicles){
 const scene=new Scene(),camera=new PerspectiveCamera(27,2.5,.1,30)
 scene.background=new Color(0x133352)
 const key=new DirectionalLight(0xffeed9,2.75)
 key.position.set(4,6,-3)
 scene.add(key,new HemisphereLight(0xc9f9ff,0xd3a8b7,2))
 return model=>{
  const w=600,h=240,canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h;canvas.className='vehiclePhoto'
  const car=vehicles.display(model)
  scene.add(car)
  const scale=model.base===5?.69:1
  camera.position.set(6*scale,3.3*scale,-4.7*scale)
  camera.lookAt(0,model.name==='Bigfoot'?1.2:.81,0)
  const target=new WebGLRenderTarget(w,h,{colorSpace:SRGBColorSpace})
  const previous=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(target);renderer.render(scene,camera)
   const pixels=new Uint8Array(w*h*4)
   renderer.readRenderTargetPixels(target,0,0,w,h,pixels)
   const ctx=canvas.getContext('2d'),frame=ctx.createImageData(w,h)
   for(let y=0;y<h;y++)frame.data.set(pixels.subarray(y*w*4,(y+1)*w*4),(h-1-y)*w*4)
   ctx.putImageData(frame,0,0)
  }finally{
   renderer.setRenderTarget(previous);target.dispose()
   scene.remove(car);car.traverse(o=>o.geometry?.dispose())
  }
  return canvas
 }
}

export function dealer({jobs,item,label,list,show,photo,$}){
 let timer,selected,auction
 function stop(){clearInterval(timer)}
 function preview(model,bid=false){
  selected=model;auction=bid;show('Showroom')
 }
 function catalogue(){
  label('Motor Mile Motors · Tap a vehicle to inspect')
  const button=item('▼','Live auction','Price drops every 10 seconds',()=>preview(lot().model,true))
  function refresh(){
   const current=lot()
   button.querySelector('small').textContent=current.model.name+' · '+current.seconds+'s left'
   button.querySelector('b').textContent='$'+current.price
  }
  refresh();timer=setInterval(refresh,1000)
  for(const m of releases){
   const b=item('◆',m.name,m.type+' · '+Math.round(m.maxSpeed*3.6)+' km/h limit',()=>preview(m),jobs.collection.includes(m.name)?'Owned':'$'+m.price)
   b.querySelector('i').style.color='#'+m.color.toString(16).padStart(6,'0')
  }
 }
 function inspect(){
  const m=selected,owned=jobs.collection.includes(m.name),quote=auction?lot():null
  list.append(photo(m))
  label(m.name+' · '+m.type+' · '+Math.round(m.maxSpeed*3.6)+' km/h limit')
  label('Power '+m.power+'   /   Grip '+m.grip+'   /   Steering '+m.steer)
  const order=item('★',owned?'Use '+m.name:auction?'Win auction':'Buy '+m.name,'Replaces your current ride and sets your starter',()=>{
   const result=owned?(jobs.deliver(m.name)?'':'Stop, repair & lose police'):jobs.purchase(m,quote?.id)
   if(result){$('phoneMsg').textContent=result;return}
   show('Garage');$('phoneMsg').textContent=m.name+' ready · $'+jobs.cash
  },owned?'Owned':'$'+m.price)
  if(quote&&!owned){
   function refresh(){
    const current=lot()
    if(current.id!==quote.id||current.model!==m){
     order.disabled=true;order.querySelector('b').textContent='Ended';stop();return
    }
    order.querySelector('small').textContent='Drops every 10s · '+current.seconds+'s left'
    order.querySelector('b').textContent='$'+current.price
   }
   timer=setInterval(refresh,500);refresh()
  }
  item('‹','Browse vehicles','Motor Mile Motors',()=>show('Dealer'))
 }
 return {catalogue,inspect,stop}
}
