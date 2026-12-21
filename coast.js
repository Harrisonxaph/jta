import * as T from 'three'
import {atmosphere,waterfront} from './atmosphere.js'
export function coast({S,C,sun,sea,car,mats,glass,$,group,box,cyl,ball,patrol,style,batch}){
 const hemi=S.children.find(o=>o.isHemisphereLight)
 const sky=new T.Mesh(new T.SphereGeometry(340,32,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{night:{value:0},dusk:{value:0},clouds:{value:0},flash:{value:0},clock:{value:0},mist:{value:S.fog.color}},
  vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 dir;uniform float night,dusk,clouds,flash,clock;
   uniform vec3 mist;
   float randomCloud(vec2 p){
    vec3 s=fract(vec3(p.xyx)*.1031);
    s+=dot(s,s.yzx+33.33);
    return fract((s.x+s.y)*s.z);
   }
   float cloud(vec2 p){
    vec2 q=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(randomCloud(q),randomCloud(q+vec2(1.,0.)),f.x),
               mix(randomCloud(q+vec2(0.,1.)),randomCloud(q+1.),f.x),f.y);
   }
   void main(){
    vec3 n=normalize(dir);
    float h=smoothstep(-.06,.54,n.y);
    vec3 top=mix(vec3(.032,.39,.91),vec3(.006,.009,.071),night);
    vec3 edge=mix(vec3(.82,.93,.95),vec3(.109,.055,.194),night);
    top=mix(top,vec3(.17,.085,.37),dusk);
    edge=mix(edge,vec3(1.,.41,.085),dusk);
    vec3 col=mix(edge,top,pow(h,.61));
    col+=dusk*vec3(.34,.023,.068)*exp(-abs(n.y-.18)*8.);
    float light=max(0.,dot(n,normalize(vec3(-.84,.30-.198*dusk,-.5))));
    col+=vec3(1.,.78,.4)*(pow(light,33.)*.71+smoothstep(.9984-.001*dusk,.9986-.001*dusk,light)*2.)*(1.-night);
    float moon=dot(n,normalize(vec3(.28,.31,-.92)));
    col+=vec3(.75,.85,1.)*night*(smoothstep(.999,.9992,moon)+pow(max(0.,moon),74.)*.21);
    vec2 p=n.xz/max(.08,n.y+.075)*vec2(.95,1.78)+vec2(clock*.032,0.);
    float bank=.64*cloud(p)+.25*cloud(p*2.27)+.11*cloud(p*5.19);
    float cover=smoothstep(.58-clouds*.43,.77-clouds*.39,bank)*smoothstep(.015,.18,n.y);
    vec3 lining=mix(vec3(1.),vec3(.084,.076,.151),night);
    lining=mix(lining,vec3(1.,.39,.205),dusk);
    float wisps=cloud(p*10.4-vec2(clock*.05,0.));
    float billow=smoothstep(.57-clouds*.23,.85,bank+wisps*.09);
    float rim=max(0.,cover-billow);
    lining*=.8+.24*wisps+.16*billow;
    col=mix(col,lining,cover*.76);
    col+=rim*vec3(1.,.69,.41)*(.13+.64*pow(light,5.))*(1.-night);
    col=mix(col,mist*(.24+.57*bank),clouds);
    col=mix(mist,col,smoothstep(-.026,.078+clouds*.22,n.y));
    col+=flash*vec3(.31,.38,.57);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 }))
 sky.renderOrder=-2;sky.frustumCulled=false;S.add(sky)
 const points=[]
 for(let i=0;i<1100;i++){
  const a=i*2.39996,h=(i*137%1100)/1100,r=225*Math.sqrt(1-h*h)
  points.push(r*Math.sin(a),225*h,r*Math.cos(a))
 }
 const stars=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)),new T.PointsMaterial({color:0xffffff,fog:false,transparent:true,size:1.55,sizeAttenuation:false}))
 S.add(stars)
 const headlights=new T.SpotLight(0xffedb5,0,29,.54,.67,1.35)
 car.add(headlights,headlights.target);headlights.position.set(0,.95,-2.27);headlights.target.position.set(0,0,-12)
 const lamps=group(S)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96
 const paint=canvas.getContext('2d'),glow=paint.createRadialGradient(48,48,0,48,48,48)
 glow.addColorStop(0,'#fff');glow.addColorStop(.24,'#ffffff8a');glow.addColorStop(1,'#ffffff00')
 paint.fillStyle=glow;paint.fillRect(0,0,96,96)
 const map=new T.CanvasTexture(canvas)
 const pool=new T.MeshBasicMaterial({map,color:0xffb05a,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const halo=new T.SpriteMaterial({map,color:0xffd392,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const plane=new T.PlaneGeometry(17,17)
 const glowFront=new T.SpriteMaterial({map,color:0xfff0cc,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const glowBack=new T.SpriteMaterial({map,color:0xff3819,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const flares=[]
 for(const side of [-1,1])for(const front of [true,false]){
  const sprite=new T.Sprite(front?glowFront:glowBack)
  sprite.position.set(side*.72,.8,front?-2.26:2.31)
  sprite.scale.setScalar(front?1.45:.95)
  car.add(sprite);flares.push(sprite)
 }
 function lamp(x,z,y){
  const disc=new T.Mesh(plane,pool)
  disc.rotation.x=-Math.PI/2;disc.position.set(x,.16,z)
  const sprite=new T.Sprite(halo);sprite.scale.setScalar(3.8);sprite.position.set(x,y,z)
  lamps.add(disc,sprite)
 }
 for(let x of [0,50])for(let z=-100;z<=50;z+=50)lamp(x+5.6,z+5.6,4.7)
 for(let x of [150,200,250,300,350])for(let z=-150;z<150;z+=50){
  const a=x===350?x-5.8:x+5.8
  cyl(S,0x263855,a,2.7,z+5.8,.089,5.4)
  box(S,0xffedc4,a,5.46,z+5.8,.71,.46,.71)
  lamp(a,z+5.8,5.46)
 }
 for(const z of [-100,0,100])for(const x of [114,136])for(const i of [-1,1])lamp(x,z+5.7*i,4.2)
 const heli=group(S),rotor=group(heli,0,1.43,0)
 ball(heli,0x142946,0,0,0,1.29,1.28,2.56)
 ball(heli,0x4ca3ba,0,.1,-1.15,1.18,1,1.56)
 box(heli,0xf5f2e7,0,.23,3.8,.54,.63,5.82)
 box(heli,0x1a3246,0,.86,6.41,.4,1.96,.97)
 for(let i of [-1,1]){
  box(heli,0x112136,i,-1.42,0,.13,.14,4.2)
  box(heli,0x112136,i,-1,0,.12,.95,.1)
 }
 box(rotor,0x172637,0,0,0,12,.1,.24)
 box(rotor,0x172637,0,0,0,.24,.1,12)
 const beam=new T.Mesh(new T.ConeGeometry(3.5,13,24,1,true),new T.MeshBasicMaterial({color:0xfffaca,transparent:true,opacity:.115,depthWrite:false,blending:T.AdditiveBlending}))
 S.add(beam)
 const foot=new T.Mesh(new T.PlaneGeometry(8,8),new T.MeshBasicMaterial({map,color:0xffedbd,transparent:true,opacity:.65,depthWrite:false,blending:T.AdditiveBlending}))
 foot.rotation.x=-Math.PI/2;S.add(foot)
 const up=new T.Vector3(0,1,0),delta=new T.Vector3()
 const phases=['Day','Sunset','Night','Cycle']
 let mode=0
 $('sky').onclick=()=>{mode=(mode+1)%4;$('sky').textContent=phases[mode]}
 const dayFog=new T.Color(0xffeed9),nightFog=new T.Color(0x302349),orange=new T.Color(0xff986a)
 const grey=new T.Color(0x96adbd),blue=new T.Color(0x526287),lilac=new T.Color(0xc0a0dc)
 const weather=atmosphere({S,C,lighting:update})
 const beach=waterfront({S,C,group,box,cyl,ball,batch})
 update.positionSky=()=>{sky.position.copy(C.position);stars.position.copy(C.position)}
 update.fog=1
 function update(t,p,drive){
  const night=mode===3?.5-.5*Math.cos(t*.029):[0,.43,1][mode]
  update.night=night
  const {rain,storm,haze,flash}=weather(t)
  const dusk=Math.sin(night*Math.PI)*(1-haze*.72)
  const lights=Math.max(night,haze*.8)
  update.rain=rain
  style.update(t,p,drive,patrol.wanted,flash,rain)
  beach(t,storm)
  sky.position.copy(C.position);stars.position.copy(C.position)
  sky.material.uniforms.night.value=night;sky.material.uniforms.dusk.value=dusk
  sky.material.uniforms.clouds.value=haze;sky.material.uniforms.flash.value=flash
  sky.material.uniforms.clock.value=t
  stars.material.opacity=night**3*(1-haze)
  stars.visible=stars.material.opacity>.015
  S.fog.color.copy(dayFog).lerp(nightFog,night).lerp(orange,dusk*.69)
  S.fog.color.lerp(grey,haze).lerp(blue,storm*.58).lerp(nightFog,night*haze*.83)
  sun.intensity=(2.12-night*1.82)*(1-.8*haze)+flash*1.4
  sun.color.set(0xffe6bd).lerp(orange,dusk)
  sun.color.lerp(grey,haze)
  hemi.intensity=1.61-night*.33-haze*.13+flash*.91
  hemi.color.set(0xfffaff).lerp(nightFog,night*.67)
  hemi.groundColor.set(0xe4c6b8).lerp(nightFog,night*.9)
  hemi.color.lerp(lilac,.41*dusk).lerp(grey,haze*.48)
  hemi.groundColor.lerp(orange,dusk*.48).lerp(blue,haze*.58)
  lamps.visible=lights>.01;pool.opacity=lights*.4;halo.opacity=lights*.91
  mats[glass].emissive.set(0xffb254).multiplyScalar(lights**2*.46)
  sea(t,night,rain,storm,dusk)
  headlights.intensity=drive?lights*170:0
  for(const flare of flares)flare.visible=drive&&lights>.11&&!update.low&&!update.rider
  glowFront.opacity=lights*.86;glowBack.opacity=lights*.65
  heli.visible=beam.visible=foot.visible=patrol.level>=3
  if(heli.visible){
   heli.position.set(p.x+8*Math.sin(t*.86),12,p.z+8*Math.cos(t*.86))
   heli.rotation.y=t*.86;rotor.rotation.y=t*27
   const radius=patrol.covered?7:2.9+2.6*Math.sin(t*1.35)
   foot.position.set(p.x+radius*Math.sin(t*1.75),.19,p.z+radius*Math.cos(t*1.75))
   patrol.lit=radius<3.2&&p.y<1
   foot.material.opacity=patrol.lit?.8:.32
   beam.position.lerpVectors(heli.position,foot.position,.5)
   delta.subVectors(heli.position,foot.position)
   beam.scale.y=delta.length()/13
   beam.quaternion.setFromUnitVectors(up,delta.normalize())
  }
 }
 return update
}
