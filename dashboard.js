import * as T from 'three'

const art={
 'Pier to pier':['#ffda56','M5 22V3m0 1c5-4 9 4 15 0v11c-6 4-10-4-15 0M10 4v5h5v5M5 9h5v5m5-5h5'],
 'Hot wheels':['#fd9572','M3 17v-6l3-6h12l3 6v6H3Zm0-6h18M6 17v3m12-3v3M6 14h2m8 0h2'],
 'The bank job':['#7fe4ba','M2 9l10-6 10 6H2Zm2 11h16M6 12v5m6-5v5m6-5v5'],
 'Dock runner':['#71d8ed','M12 2l9 5v10l-9 5-9-5V7l9-5Zm0 10 9-5m-9 5L3 7m9 5v10M8 5l8 5'],
 'Grand tour':['#d4adff','M12 18c-2-2-7-7-7-10a7 7 0 1 1 14 0c0 3-5 8-7 10ZM4 21h16M14 8a2 2 0 1 0-4 0 2 2 0 1 0 4 0'],
 'Red-eye run':['#7abaf7','M3 11l8-5V3a1 1 0 0 1 2 0v3l8 5v3l-8-3v6l3 2v2l-4-1-4 1v-2l3-2v-6l-8 3Z'],
 'Airport fare':['#ffc55d','M2 6h20v12H2ZM2 12h20M7 6v12m5-12v12m5-12v12'],
 'Skyline sprint':['#7ce4c8','M3 4h16m-8 0v5M2 16V9h11c5 0 8 3 8 7H2Zm10-7v7m-6 4h13m-9-4v4m5-4v4'],
 'Export order':['#ff978e','M2 7h20v12H2ZM6 10v6m4-6v6m4-6v6m4-6v6M9 4h6']
}
export function emblem(job){
 const [tone,path]=job.stages?['#ffac5d','M3 7h18v13H3ZM9 7V4h6v3M3 12h18M10 11v3h4v-3']:art[job.name]||['#68e0ee','M2 11h20l-4 6H6ZM7 11l3-6h4l3 6M2 20q2-2 5 0t5 0t5 0t5 0']
 return '<svg aria-hidden="true" viewBox="0 0 24 24" style="--tone:'+tone+'"><path d="'+path+'"/></svg>'
}

function mapView($){
 const frame=$('mapWindow'),map=$('atlas')
 let zoom=1,x=0,y=0,pan=null,moved=false
 const clamp=(n,limit)=>Math.max(-limit,Math.min(limit,n))
 function layout(){
  const w=frame.clientWidth,h=frame.clientHeight
  const scale=Math.min(w/map.width,h/map.height)*zoom
  x=clamp(x,Math.max(0,(map.width*scale-w)/2))
  y=clamp(y,Math.max(0,(map.height*scale-h)/2))
  map.style.transform='translate('+(x+(w-map.width*scale)/2)+'px,'+(y+(h-map.height*scale)/2)+'px) scale('+scale+')'
 }
 function change(next){
  const value=Math.min(5,Math.max(1,next))
  x*=value/zoom;y*=value/zoom;zoom=value
  $('less').disabled=zoom===1;$('more').disabled=zoom===5
  layout()
 }
 $('fit').onclick=()=>change(1)
 $('less').onclick=()=>change(zoom/1.6)
 $('more').onclick=()=>change(zoom*1.6)
 map.onwheel=e=>{e.preventDefault();change(zoom*(e.deltaY>0?.8:1.25))}
 map.onpointerdown=e=>{
  if(pan)return
  moved=false;pan={id:e.pointerId,x:e.clientX-x,y:e.clientY-y};map.setPointerCapture(e.pointerId)
 }
 map.onpointermove=e=>{
  if(!pan||e.pointerId!==pan.id)return
  const dx=e.clientX-pan.x,dy=e.clientY-pan.y
  if(!moved&&Math.hypot(dx-x,dy-y)<6)return
  moved=true;x=dx;y=dy;layout()
 }
 map.onlostpointercapture=()=>{pan=null}
 map.addEventListener('click',e=>{if(moved)e.stopImmediatePropagation()},true)
 new ResizeObserver(layout).observe(frame)
 return ()=>change(1)
}

// Share the live renderer and paint materials. Render only while the user
// changes the preview, never allocate a second WebGL context on a phone.
function studio({$,R,car,dog,vehicles}){
 const canvas=$('preview'),ctx=canvas.getContext('2d')
 const {width,height}=canvas
 const pixels=new Uint8Array(width*height*4),image=ctx.createImageData(width,height)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,width/height,.05,30)
 const target=new T.WebGLRenderTarget(width,height,{samples:2})
 target.texture.colorSpace=T.SRGBColorSpace
 const sun=new T.DirectionalLight(0xffefd2,2.4)
 sun.position.set(6,7,2)
 scene.add(sun,new T.HemisphereLight(0xffffff,0x939fae,2.3))
 camera.position.set(0,3.8,7.8);camera.lookAt(0,.82,0)
 let model,angle=.92,pointer,previous,requested=false
 function render(){
  requested=false
  if(!model||!canvas.clientWidth)return
  model.rotation.set(0,angle,0)
  const saved=R.getRenderTarget(),alpha=R.getClearAlpha()
  R.setClearAlpha(0)
  try{
   R.setRenderTarget(target);R.render(scene,camera)
   R.readRenderTargetPixels(target,0,0,width,height,pixels)
  }finally{R.setRenderTarget(saved);R.setClearAlpha(alpha)}
  const stride=width*4
  for(let i=0;i<height;i++)image.data.set(pixels.subarray(i*stride,(i+1)*stride),(height-i-1)*stride)
  ctx.putImageData(image,0,0)
 }
 function refresh(){if(!requested){requested=true;requestAnimationFrame(render)}}
 canvas.onpointerdown=e=>{pointer=e.pointerId;canvas.setPointerCapture(pointer);previous=e.clientX}
 canvas.onpointermove=e=>{if(e.pointerId===pointer){angle+=(e.clientX-previous)*.018;previous=e.clientX;refresh()}}
 canvas.onlostpointercapture=()=>{pointer=null}
 $('paint').addEventListener('click',refresh)
 return ()=>{
  if(model)scene.remove(model)
  model=car.clone(false)
  model.position.set(0,0,0)
  for(const child of car.children)if(child!==dog&&!child.isLight&&child.visible)model.add(child.clone())
  scene.add(model)
  const {name,power,steer,grip}=vehicles.model
  $('model').textContent=name
  $('condition').textContent=(100-vehicles.damaged)+'%'
  $('health').firstElementChild.style.width=$('condition').textContent
  $('stats').innerHTML=[['Power',power/30],['Steering',steer/1.34],['Grip',grip/17]]
   .map(([label,f])=>'<span style="--val:'+Math.round(f*100)+'%">'+label+'</span>').join('')
  refresh()
 }
}

export function dashboard(options){
 const {$}=options,menu=$('menu'),fit=mapView($),inspect=studio(options)
 const tabs=menu.querySelectorAll('[data-tab]')
 function show(tab){
  menu.dataset.view=tab
  for(const button of tabs)button.setAttribute('aria-pressed',String(tab===button.dataset.tab))
  if(tab==='map')fit()
  if(tab==='streets')options.sceneEvents.menu()
  if(tab==='garage')inspect()
 }
 for(const button of tabs)button.onclick=()=>show(button.dataset.tab)
 $('map').addEventListener('click',()=>show('map'),true)
 $('jobs').addEventListener('click',()=>show('jobs'),true)
 menu.addEventListener('close',()=>show('jobs'))
 show('jobs')
}
