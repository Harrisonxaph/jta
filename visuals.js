import * as T from 'three'

// One tapered triangle per tuft, pointing back along the local coat.
function coat(parent,patches){
 const pos=[],norm=[],colors=[]
 const root=new T.Vector3(),n=new T.Vector3(),side=new T.Vector3(),tip=new T.Vector3()
 const axis=new T.Vector3(0,1,0)
 let seed=762
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(const [x,y,z,a,b,c,color,count] of patches){
  const shade=new T.Color(color)
  for(let i=0;i<count;i++){
   const h=2*random()-1,r=Math.sqrt(1-h*h),theta=random()*6.283
   const u=r*Math.cos(theta),v=r*Math.sin(theta)
   root.set(x+a*u,y+b*h,z+c*v)
   n.set(u/a,h/b,v/c).normalize()
   root.addScaledVector(n,-.004)
   side.crossVectors(n,axis).normalize().multiplyScalar(.004+.005*random())
   const length=.013+random()*.016
   tip.copy(root).addScaledVector(n,length*.74)
   tip.y-=length*.49;tip.z+=length*.51
   const tint=.86+.19*random()
   for(const k of [-1,1,0]){
    const p=k?root:tip
    pos.push(p.x+k*side.x,p.y,p.z+k*side.z)
    norm.push(n.x,n.y,n.z)
    const s=tint*(k?.79:1.13)
    colors.push(shade.r*s,shade.g*s,shade.b*s)
   }
  }
 }
 const geo=new T.BufferGeometry()
 for(const [key,data] of [['position',pos],['normal',norm],['color',colors]])geo.setAttribute(key,new T.Float32BufferAttribute(data,3))
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''))
 }
 mesh.name='Short coat';parent.add(mesh)
 return mesh
}
let contactMap
export function shade(parent,x,y,z,w,d,strength){
 if(!contactMap){
  const data=new Uint8Array(64*64*4)
  for(let j=0;j<64;j++)for(let i=0;i<64;i++){
   const q=((i-31.5)**2+(j-31.5)**2)/1024
   data.set([255,255,255,255*Math.max(0,1-q)**2],4*(j*64+i))
  }
  contactMap=new T.DataTexture(data,64,64)
  contactMap.magFilter=T.LinearFilter;contactMap.needsUpdate=true
 }
 const g=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:contactMap,color:0x101326,transparent:true,opacity:strength,depthWrite:false}))
 g.rotation.x=-Math.PI/2;g.position.set(x,y,z);parent.add(g)
 return g
}
export function details({S,dog,car,body,head,white,tan,style,vehicles}){
 const face=coat(head,[[0,.181,0,.351,.335,.318,white,2300],...[-1,1].map(i=>[.191*i,.23,-.047,.182,.276,.279,tan,1300])])
 const back=coat(body,[[0,.54,0,.27,.3,.56,white,3900],[.07,.63,.29,.213,.222,.24,tan,1250]])
 const paws=shade(dog,0,.034,0,1.22,2.1,.56)
 const chassis=shade(S,0,.057,0,4.4,8,.64)
 const tires=[]
 for(let i=0;i<4;i++)tires.push(shade(S,0,.066,0,1.45,2.2,.73))
 function update(low,night){
  const riding=dog.parent!==S
  face.visible=!low
  back.visible=!low&&style.outfit==='Classic'
  paws.visible=!riding
  chassis.visible=car.position.y>-.45
  chassis.position.set(car.position.x,.057,car.position.z)
  chassis.rotation.z=car.rotation.y
  chassis.scale.set(vehicles.bike?.42:1,vehicles.rider?.6:1,1)
  chassis.material.opacity=.65/(1+Math.max(0,car.position.y)*2)
  tires.forEach((g,i)=>{
   g.visible=!low&&!vehicles.rider&&chassis.visible&&car.position.y<.15
   if(!g.visible)return
   const x=i<2?-.96:.96,z=i%2?1.4:-1.4,h=car.rotation.y
   g.position.x=car.position.x+Math.cos(h)*x+Math.sin(h)*z
   g.position.z=car.position.z-Math.sin(h)*x+Math.cos(h)*z
   g.rotation.z=h
  })
  vehicles.paintMaterial.reflectivity=.18-.105*night
  vehicles.paintMaterial.shininess=104
 }
 return {update,indoors(){paws.visible=true;paws.position.y=.019},outdoors(){paws.position.y=.034}}
}

// Limit changes to sustained slow or fast periods. Ignore menu pauses and tab switches.
export function governor(){
 let elapsed=0,frames=0,fast=0
 return (dt,current,cap)=>{
  if(dt<=0||dt>.85)return current
  elapsed+=dt;frames++
  if(elapsed<3)return current
  const fps=frames/elapsed
  frames=elapsed=0
  fast=fps>54?fast+1:0
  if(fps<29)return Math.max(.8,current-.16)
  if(fast>=2){fast=0;return Math.min(cap,current+.08)}
  return current
 }
}

export function stride(legs,phase,moving,sprint=false){
 legs.forEach((l,i)=>{
  const front=i%2===0
  const angle=phase+(sprint?(front?0:Math.PI)+(i<2?.53:0):(i===1||i===2?0:Math.PI))
  l.rotation.x=moving?Math.sin(angle)*(sprint?.95:.66):0
  l.position.y=.48+(moving?.078*Math.max(0,Math.cos(angle)):0)
  l.rotation.z=0
 })
}

// Bake a strip of ground occlusion around each solid footprint in one draw.
export function corners(scene,blocks){
 const points=[],alpha=[]
 for(const [x,z,w,d] of blocks){
  if(Math.min(w,d)<1)continue
  const spread=Math.min(1.7,w*.45,d*.45)
  for(let i=0;i<4;i++){
   for(const [corner,r] of [[i,0],[i+1,0],[i,1],[i,1],[i+1,0],[i+1,1]]){
    const j=corner%4
    points.push(x+(j<2?1:-1)*(w+spread*r),.146,z+(j===0||j===3?1:-1)*(d+spread*r))
    alpha.push(1-r)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('strength',new T.Float32BufferAttribute(alpha,1))
 const mesh=new T.Mesh(geo,new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`attribute float strength;varying float amount;
   void main(){
    amount=strength*(1.-smoothstep(27.,70.,distance(position,cameraPosition)));
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying float amount;
   void main(){gl_FragColor=vec4(.04,.04,.12,.33*amount*amount);}`
 }))
 mesh.material.forceSinglePass=true
 scene.add(mesh)
 return mesh
}
