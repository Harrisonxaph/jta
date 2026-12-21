import {Mesh,PlaneGeometry,AdditiveBlending,BufferGeometry,BufferAttribute,Points,ShaderMaterial,DynamicDrawUsage,Vector3} from 'three'

// Critically damped body travel, integrated analytically even on slow phones.
export function spring(){
 let value=0,velocity=0
 return (target,dt,rate=12,kick=0)=>{
  velocity+=kick
  const gap=value-target,c=velocity+rate*gap,decay=Math.exp(-rate*dt)
  value=target+(gap+c*dt)*decay
  velocity=(velocity-rate*c*dt)*decay
  return value
 }
}

export function stuntShot(){
 let mix=0
 return (dt,enabled,flying)=>{
  if(!enabled)mix=0
  else mix+=((flying?1:0)-mix)*(1-Math.exp(-dt*(flying?6:9)))
  if(mix<.001)mix=0
  return {mix,scale:1-.55*mix}
 }
}

// One draw call. The droplets leave the wheels in world space so they keep
// their momentum when the car turns. Recycle the oldest beads first.
export function roadMist(scene){
 const count=128,positions=new Float32Array(count*3),life=new Float32Array(count)
 const speeds=new Float32Array(count*3),geo=new BufferGeometry()
 const pos=new BufferAttribute(positions,3).setUsage(DynamicDrawUsage)
 const fade=new BufferAttribute(life,1).setUsage(DynamicDrawUsage)
 geo.setAttribute('position',pos);geo.setAttribute('life',fade)
 const mat=new ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{night:{value:0},size:{value:1}},
  vertexShader:`
   attribute float life;
   uniform float size;
   varying float opacity;
   void main(){
    opacity=life;
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(size*(1.6-life)/max(.2,-p.z),1.,36.);
   }`,
  fragmentShader:`
   uniform float night;
   varying float opacity;
   void main(){
    float r=length(gl_PointCoord-.5);
    float a=1.-smoothstep(.06,.5,r);
    vec3 tint=mix(vec3(.81,.94,1.),vec3(.69,.75,.98),night);
    gl_FragColor=vec4(tint,a*opacity*.54);
   }`
 })
 const mist=new Points(geo,mat)
 mist.visible=false;mist.frustumCulled=false;mist.name='Tyre spray';scene.add(mist)
 let cursor=0,budget=0,remaining=0
 const prev=new Vector3()
 return (dt,p,h,v,slip,rain,night,height,bike)=>{
  const speed=Math.abs(v)
  if(prev.distanceToSquared(p)>100){life.fill(0);remaining=0}
  const rate=rain*Math.min(1,Math.max(0,(speed-3)/12))
  if(rate>.01&&p.y<.15){
   budget+=dt*rate*(bike?100:230)
   const sn=Math.sin(h),cs=Math.cos(h)
   while(budget>=1){
    budget--
    const i=cursor,j=i*3,side=bike?0:(i%2?1:-1)
    cursor=(cursor+1)%count
    const x=side*.94,z=Math.sign(v)*(bike?1.08:1.55)
    const lateral=side*1.7+(Math.random()-.5)*3+slip*.24
    const forward=v*(.18+Math.random()*.42)
    positions[j]=p.x+cs*x+sn*z;positions[j+1]=.13;positions[j+2]=p.z-sn*x+cs*z
    speeds[j]=cs*lateral-sn*forward;speeds[j+1]=.6+Math.random()*3.6
    speeds[j+2]=-sn*lateral-cs*forward
    life[i]=1;remaining=.55
   }
  }
  prev.copy(p)
  remaining-=dt
  mist.visible=remaining>0
  if(!mist.visible)return
  for(let i=0;i<count;i++){
   if(life[i]<=0)continue
   const j=i*3
   speeds[j+1]-=9.81*dt
   for(let k=j;k<j+3;k++)positions[k]+=speeds[k]*dt
   life[i]=positions[j+1]<.04?0:Math.max(0,life[i]-dt*2.15)
  }
  mat.uniforms.size.value=height*.24;mat.uniforms.night.value=night
  pos.needsUpdate=fade.needsUpdate=true
 }
}

// A small, road-aligned pool follows the rear lamps independently of body roll.
export function wetLights(scene){
 const mat=new ShaderMaterial({
  transparent:true,blending:AdditiveBlending,depthWrite:false,
  uniforms:{power:{value:0},spacing:{value:.7},phase:{value:0}},
  vertexShader:`
   varying vec2 road;
   void main(){
    road=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 road;
   uniform float power,spacing,phase;
   void main(){
    float z=1.-road.y;
    float ripple=sin(floor(z*91.)*831.7+phase)*.5+.5;
    float x=abs(road.x-.5)*3.6-spacing;
    float w=.12+.34*z+.13*ripple;
    float beam=exp(-x*x/(w*w))*smoothstep(0.,.09,z)*pow(1.-z,2.);
    gl_FragColor=vec4(1.,.064,.019,power*beam*(.28+1.12*ripple));
   }`
 })
 const patch=new Mesh(new PlaneGeometry(3.6,4.6),mat)
 patch.visible=false;patch.name='Wet tail lights';patch.renderOrder=4;scene.add(patch)
 return (p,h,rain,night,braking,bike,t)=>{
  patch.visible=p.y<.08&&rain>.03
  if(!patch.visible)return
  const offset=bike?3.5:4.15
  patch.position.set(p.x+Math.sin(h)*offset,.076,p.z+Math.cos(h)*offset)
  patch.rotation.set(-Math.PI/2,h,0,'YXZ')
  mat.uniforms.spacing.value=bike?0:.73
  mat.uniforms.phase.value=t*2
  mat.uniforms.power.value=rain*(braking?1.32:.31+.55*night)
 }
}
