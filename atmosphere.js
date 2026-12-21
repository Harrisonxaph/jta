import {saves} from './persistence.js'
import * as T from 'three'

export const weatherOptions=['Clear','Rain','Fog','Storm','Auto']
export const outfits=['Classic','Lifeguard','Racer','Tuxedo']
export const accessories=['None','Shades','Cap','Crown']

function preference(target,key,choices,onChange){
 let current=choices[0]
 const id='barkside.'+key
 try{
  const saved=saves.getItem(id)
  if(choices.includes(saved))current=saved
 }catch{}
 Object.defineProperty(target,key,{
  get:()=>current,
  set:value=>{
   if(!choices.includes(value))return
   current=value;onChange?.(current)
   try{saves.setItem(id,value)}catch{}
  }
 })
 onChange?.(current)
}

export function dogStyle({body,head,group,ball,box,rod,cyl,batch,white,tan,black,gold}){
 const style={},ears=[],brows=[]
 const pink=0xff7185,navy=0x162240,red=0xed353c
 // Keep the face, moving lids, tongue and ear hinges in independent local batches.
 ball(head,white,0,.181,0,.351,.335,.318)
 for(const i of [-1,1]){
  ball(head,tan,.191*i,.23,-.047,.182,.276,.279)
  ball(head,white,i*.073,.054,-.324,.129,.114,.145)
  for(const [x,y] of [[.087,.047],[.129,.072],[.142,.022]])
   ball(head,0x764126,i*x,y,-.464+(x-.087)*.35,.008)
 }
 ball(head,black,0,-.007,-.308,.143,.081,.132)
 ball(head,black,0,.125,-.449,.102,.069,.061)
 ball(head,0x636578,-.023,.151,-.502,.032,.011,.007)
 batch(head,true)
 const eyes=group(head,0,.208,-.299)
 for(const i of [-1,1]){
  const ear=group(head,.282*i,.444,.026)
  ball(ear,0x813312,0,-.171,.004,.131,.239,.155)
  ball(ear,0xa34c20,0,-.21,-.086,.096,.158,.074)
  batch(ear,true);ears.push(ear)
  ball(eyes,black,.155*i,0,0,.065,.077,.049)
  ball(eyes,white,.155*i-.016,.027,-.043,.019)
  ball(eyes,white,.155*i+.018,-.016,-.048,.008)
  const brow=group(head,.162*i,.312,-.302)
  ball(brow,0x733318,0,0,0,.062,.017,.014);brows.push(brow)
 }
 batch(eyes,true)
 const tongue=group(head,0,-.018,-.398)
 ball(tongue,pink,0,-.049,-.013,.073,.092,.04)
 ball(tongue,0xdd395c,0,-.063,-.052,.004,.044,.004)
 batch(tongue,true)
 const clothes=outfits.map((_,i)=>{
  const g=group(body)
  if(!i)return g
  const shade=[0,0xff5f21,red,navy][i]
  ball(g,shade,0,.558,.023,.292,.316,.49)
  ball(g,shade,0,.647,-.255,.284,.295,.276)
  if(i===1){
   for(const z of [-.13,.155]){
    const strap=cyl(g,0xffee66,0,.565,z,.297,.071)
    strap.scale.z=1.08;strap.rotation.x=Math.PI/2
   }
   for(const side of [-1,1]){
    box(g,white,.289*side,.58,.008,.016,.146,.048)
    box(g,white,.289*side,.58,.008,.016,.048,.146)
   }
  }else if(i===2){
   for(const side of [-1,1]){
    ball(g,white,.062*side,.57,.035,.039,.309,.49)
    ball(g,white,.287*side,.585,.036,.018,.106,.106)
    box(g,navy,.306*side,.58,.036,.009,.126,.023)
   }
  }else{
   for(const side of [-1,1]){
    box(g,white,.149*side,.8,-.158,.109,.104,.37,.029).rotation.z=-.48*side
    ball(g,red,.085*side,.707,-.611,.086,.068,.04).rotation.z=-.31*side
   }
   ball(g,red,0,.703,-.63,.048)
   for(const z of [-.04,.08])ball(g,gold,0,.875,z,.021)
  }
  batch(g,true);return g
 })
 const extras=accessories.map((_,i)=>{
  const g=group(head)
  if(i===1){
   for(const s of [-1,1]){
    ball(g,gold,.155*s,.213,-.349,.143,.105,.026)
    ball(g,navy,.155*s,.213,-.36,.136,.098,.033)
    rod(g,0x65dfea,[.155*s-.052,.198,-.391],[.155*s-.003,.267,-.391],.009)
    rod(g,gold,[.26*s,.239,-.36],[.355*s,.282,-.057],.016)
   }
   box(g,gold,0,.246,-.353,.1,.029,.028)
  }else if(i===2){
   ball(g,0x1263cb,0,.417,0,.315,.201,.309)
   ball(g,0x123284,0,.413,-.266,.285,.026,.239)
   ball(g,white,0,.616,0,.032,.021,.032)
   ball(g,white,0,.493,-.28,.069,.063,.016)
   ball(g,red,0,.495,-.297,.045,.042,.012)
  }else if(i===3){
   cyl(g,gold,0,.51,0,.21,.123,.243,12)
   cyl(g,0xffee93,0,.468,0,.225,.035,.226,12)
   for(let j=0;j<7;j++){
    const x=.212*Math.sin(j*2*Math.PI/7),z=-.212*Math.cos(j*2*Math.PI/7)
    cyl(g,gold,x,.619,z,.102,.152,.012,5)
    ball(g,j%2?0x2febdc:red,x,.693,z,.037)
   }
  }
  if(i)batch(g,true)
  return g
 })
 preference(style,'outfit',outfits,v=>clothes.forEach((g,i)=>g.visible=v===outfits[i]))
 preference(style,'accessory',accessories,v=>extras.forEach((g,i)=>g.visible=v===accessories[i]))
 const last=new T.Vector3()
 let prev=0,wind=0,alert=0,startle=0
 style.update=(t,p,drive,wanted=0,flash=0,rain=0)=>{
  const dt=t-prev
  const speed=prev&&dt>0?p.distanceTo(last)/dt:0
  last.copy(p);prev=t
  wind+=(Math.min(speed/(drive?24:7),1)-wind)*(1-Math.exp(-dt*7))
  startle=Math.max(flash,startle*Math.exp(-dt*5))
  alert+=(Math.min(1,wanted*.6+startle)-alert)*(1-Math.exp(-dt*6))
  const glance=Math.sin(t*4.2)*alert
  const blink=Math.min(Math.abs(t%4.31-2.1),Math.abs(t%7.83-3.9))
  eyes.scale.y=.07+(.93-.22*rain-.5*startle+.08*alert)*T.MathUtils.smoothstep(blink,.013,.097)
  eyes.position.x=.009*Math.sin(t*2.8)+.019*glance
  tongue.scale.y=(.77+.29*wind+.16*Math.sin(t*9+wind))*(1-.64*alert)
  tongue.rotation.x=.14*Math.sin(t*9.1)
  head.rotation.y=(style.look||0)+glance*.24
  head.rotation.x=.12*startle+.032*Math.sin(t*3.12)-wind*.082
  ears.forEach((ear,k)=>{
   const side=k*2-1,twitch=Math.max(0,Math.sin(t*2.17+side))**12
   ear.rotation.z=side*(.41+.34*alert+.061*Math.sin(t*4)+.15*twitch+wind*(.27+.23*Math.sin(t*15)))
   ear.rotation.x=-wind*(.98+.15*Math.sin(t*17+side*.25))
   brows[k].rotation.z=side*(.07-.48*alert+.28*wind+.22*twitch)
   brows[k].position.y=.311+.031*twitch+.011*Math.sin(t*3)
  })
 }
 return style
}

// A small camera-centred volume of world-space streaks. Each pair of vertices
// wraps together, so moving quickly never draws long lines across the view.
function rainfall(S){
 const geometry=new T.BufferGeometry(),pos=[]
 for(let i=0;i<2300;i++){
  const x=i*13.877%26,y=i*3.4871%15,z=i*7.1537%26
  pos.push(x,y,z,x,y,z)
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{time:{value:0},power:{value:0},wind:{value:0}},
  vertexShader:`
   uniform float time,wind;
   varying float strength;
   void main(){
    vec3 size=vec3(26.,15.,26.);
    vec3 fall=vec3(1.6+wind*4.,-15.-wind*5.,.7);
    vec3 pos=mod(position+time*fall-cameraPosition+size*.5,size)-size*.5;
    float end=mod(float(gl_VertexID),2.);
    pos+=end*fall*(.019+.013*wind);
    strength=(.35+end*.62)*smoothstep(.55,2.5,length(pos))*(1.-smoothstep(10.,13.,length(pos.xz)));
    gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+pos,1.);
   }`,
  fragmentShader:`
   uniform float power;
   varying float strength;
   void main(){gl_FragColor=vec4(.76,.87,1.,strength*power*.49);}`
 })
 const rain=new T.LineSegments(geometry,material)
 rain.frustumCulled=false;rain.renderOrder=8;S.add(rain)
 return (t,power,wind)=>{
  rain.visible=power>.01
  geometry.setDrawRange(0,2*Math.floor(1350+950*wind))
  material.uniforms.time.value=t
  material.uniforms.power.value=power
  material.uniforms.wind.value=wind
 }
}

// Wet asphalt and reflected lights share a world-space breakup pattern.
// Reflections are projected from the luminous strips on the actual buildings.
function reflections(S,lighting){
 const noise=new Uint8Array(128*128)
 let seed=311
 for(let i=0;i<noise.length;i++)noise[i]=(seed=seed*16807%2147483647)%256
 const tex=new T.DataTexture(noise,128,128,T.RedFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 const uniforms={noiseMap:{value:tex},clock:{value:0},wet:{value:0},night:{value:0},skyColor:{value:S.fog.color}}
 const common=`
  varying vec3 point;
  uniform sampler2D noiseMap;
  uniform float wet,night,clock;
  uniform vec3 skyColor;
  float grain(vec2 p){return texture2D(noiseMap,p/128.).r;}
  float sheen(vec2 p){
   float value=grain(p*.76)*.64+grain(p*2.31)*.27+grain(p*9.23)*.09;
   return smoothstep(.53,.594,value);
  }
 `
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms,
  vertexShader:`
   varying vec3 point;
   void main(){
    point=position;
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
   }`,
  fragmentShader:common+`
   void main(){
    vec2 p=point.xz;
    float dist=distance(cameraPosition,point);
    float fade=1.-smoothstep(29.,61.,dist);
    if(dist>61.)discard;
    if(wet<.01){
     float grit=grain(p*58.)*.58+grain(p*6.4)*.26+grain(p*.72)*.16;
     vec2 lane=abs(mod(p+25.,50.)-25.);
     float marks=1.-smoothstep(.10,.42,abs(abs(min(lane.x,lane.y)-2.4)-.82));
     gl_FragColor=vec4(vec3(.029,.032,.066),fade*(.22*(1.-grit)+.078*marks));
     return;
    }
    float mask=sheen(p);
    vec2 cell=floor(p*1.7);
    float age=fract(clock*1.6+grain(cell)*45.);
    float ring=abs(length(fract(p*1.7)-.5)-age*.45);
    float ripple=(1.-smoothstep(.003,.034,ring))*(1.-age)*step(.66,grain(cell+.5));
    vec3 col=mix(vec3(.16,.22,.28),skyColor,.45);
    col=mix(col,vec3(.026,.061,.123),night);
    float glint=grain(p*vec2(2.,15.)+clock*.12);
    col+=vec3(.21,.32,.41)*(glint*.22+ripple*.9)*mask;
    float edge=abs(mask-.5);
    col+=vec3(.13,.15,.16)*(1.-smoothstep(.17,.39,edge));
    gl_FragColor=vec4(col,wet*fade*(.11+mask*.51));
    #include <colorspace_fragment>
   }`
 })
 const roads=[]
 function strip(x,z,w,d){
  const a=[x-w/2,.039,z-d/2],b=[x-w/2,.039,z+d/2]
  const c=[x+w/2,.039,z+d/2],e=[x+w/2,.039,z-d/2]
  roads.push(...a,...b,...c,...a,...c,...e)
 }
 function grid(lo,hi,north,south){
  for(let x=lo;x<=hi;x+=50){
   strip(x,(north+south)/2,9.8,south-north+9.8)
   if(x<hi)for(let z=north;z<=south;z+=50)strip(x+25,z,40.2,9.8)
  }
 }
 grid(0,100,-100,100);grid(150,700,-150,150);grid(750,850,-50,150);grid(950,1350,-150,150);strip(900,0,90,9.8)
 for(let z=-50;z<=150;z+=50)strip(725,z,40.2,9.8)
 for(const z of [-100,0,100])strip(125,z,40.2,9.8)
 strip(350,-180,9.8,50);strip(172,-286,347,24)
 const surface=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(roads,3)),material)
 S.add(surface)
 const positions=[],colors=[]
 // Read the merged static geometry only once. Skip signs, moving actors and UI.
 for(const obj of S.children){
  if(!obj.isMesh||obj.matrixAutoUpdate||!obj.material.isMeshBasicMaterial||obj.material.map)continue
  const color=obj.material.color,attr=obj.geometry.getAttribute('position')
  for(let i=0;i<attr.count;i++){
   positions.push(attr.getX(i),attr.getY(i),attr.getZ(i))
   colors.push(color.r,color.g,color.b)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const shine=new T.Mesh(geo,new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,side:T.BackSide,
  vertexColors:true,
  vertexShader:`
   varying vec3 point,tint;
   void main(){
    tint=color;
    float height=max(.1,cameraPosition.y);
    float scale=(height-.043)/(height+max(.01,position.y));
    point=vec3(mix(cameraPosition.x,position.x,scale),.043,mix(cameraPosition.z,position.z,scale));
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
   }`,
  fragmentShader:common+`
   varying vec3 tint;
   void main(){
    vec2 p=point.xz;
    float d=distance(point,cameraPosition);
    float streak=grain(p*vec2(6.,24.)+vec2(0.,clock*.84));
    float a=(.027*night+wet*(.039+.185*sheen(p)))*(.24+streak);
    gl_FragColor=vec4(tint,a*(1.-smoothstep(20.,46.,d)));
    #include <colorspace_fragment>
   }`
 }))
 shine.frustumCulled=false;shine.renderOrder=2;S.add(shine)
 return (t,wet,night)=>{
  uniforms.clock.value=t;uniforms.wet.value=wet;uniforms.night.value=night
  surface.visible=!lighting.low||wet>.01;shine.visible=wet+night>.02
 }
}

export function atmosphere({S,C,lighting}){
 const rain=rainfall(S),reflect=reflections(S,lighting)
 preference(lighting,'weather',weatherOptions)
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 const forecast=['Clear','Rain','Storm','Fog','Clear','Rain','Fog']
 const state={rain:0,storm:0,fog:0,haze:0,flash:0}
 let last=0
 return t=>{
  const mode=lighting.weather==='Auto'?forecast[Math.floor(t/48)%forecast.length]:lighting.weather
  const a=last?1-Math.exp(-(t-last)*(lighting.weather==='Auto'?.45:4)):1
  last=t
  const storm=mode==='Storm'
  state.rain+=((storm?1:mode==='Rain'?.74:0)-state.rain)*a
  state.storm+=(+storm-state.storm)*a
  state.fog+=(+(mode==='Fog')-state.fog)*a
  state.haze=.61*state.rain+.29*state.storm+.83*state.fog
  const flashTime=t%13.7
  state.flash=reduced?0:state.storm*Math.max(0,1-Math.abs(flashTime-3.4)*4.8,1-Math.abs(flashTime-10.5)*5.6)
  lighting.fog=1+(state.rain*.54+state.storm*.74+state.fog*2.85)*(1-.51*T.MathUtils.smoothstep(C.position.y,10,61))
  rain(t,state.rain,state.storm)
  reflect(t,state.rain,lighting.night)
  return state
 }
}

// Beachgoers stay below the promenade and clear of the working ferry landing.
// All of their moving limbs share a single instance buffer.
export function waterfront({S,C,group,box,cyl,ball,batch}){
 const {PI,sin,cos,abs}=Math
 const white=0xfff9e7,dark=0x233553
 const beach=group(S),props=group(beach)
 const shirts=[0xed516d,0x1bc3ab,0xffa425,0x5959af,0xff6846,0x387eca]
 const skins=[0xa56746,0xf8bc94,0x864732,0xe49a6b]
 const people=[]
 for(const side of [-1,1]){
  for(let j=0;j<6;j++){
   const z=side*(9+16*j)
   const hue=shirts[(j+side+1)%6]
   if(j===4)continue
   const mat=group(props,-13.28,-.225,z)
   mat.rotation.y=.49*sin(j)
   box(mat,hue,0,0,0,1.42,.03,2.47)
   for(const s of [-1,1]){
    box(mat,white,0,.023,s,1.4,.015,.107)
    box(mat,white,0,.023,s*.86,1.4,.015,.034)
   }
   cyl(mat,white,-1,.21,-.57,.28,.42,.254,10)
   cyl(mat,hue,-1,.425,-.57,.26,.089,.281,10)
   ball(mat,shirts[(j+4)%6],-.98,.29,.33,.286)
   for(let k=0;k<3;k++){
    const x=k===1?-17.5:k===2?-20.5:-11
    people.push({x,z:z+(k===1?-.65:k===2?.8:0),pace:k===0,phase:j*3.71+side+k*.5,angle:k===1?-1.09:2.03})
   }
  }
 }
 batch(props,true)
 const parts=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),people.length*14)
 parts.castShadow=parts.receiveShadow=true;parts.frustumCulled=false
 beach.add(parts)
 const node=new T.Object3D(),base=new T.Object3D(),color=new T.Color()
 let index=0,paint=true
 function piece(c,x,y,z,w,h,d,angle=0){
  node.position.set(x,y,z);node.scale.set(w,h,d);node.rotation.x=angle;node.updateMatrix()
  node.matrix.premultiply(base.matrix);parts.setMatrixAt(index,node.matrix)
  if(paint)parts.setColorAt(index,color.set(c))
  index++
 }
 function crowd(t){
  index=0
  for(const [i,person] of people.entries()){
   const {x,z,pace,phase,angle}=person
   const wave=t*.32+phase,step=pace?.62*sin(t*5.6+phase)*abs(cos(wave)):0
   base.position.set(x,-.24+abs(step)*.08,z+(pace?3.24*sin(wave):0))
   base.rotation.y=pace?PI*(.5-.5*Math.tanh(8*cos(wave))):angle+.1*sin(wave)
   base.updateMatrix()
   const shirt=shirts[i%6],skin=skins[i%4],hair=i%2?0x673b25:dark
   piece(shirt,0,1.12,0,.478,.59,.318)
   piece(white,0,1.17,0,.481,.087,.323)
   piece(skin,0,1.62,0,.351,.407,.345)
   piece(hair,0,1.808,-.025,.388,.161,.398)
   piece(dark,0,1.652,.181,.374,.071,.042)
   piece(i%3===0?white:shirt,0,1.883,.071,.442,.078,.547)
   for(const s of [-1,1]){
    const swing=step*s,gesture=pace?-swing: s>0?.14:1.37+.37*sin(t*2.6+phase)
    piece(skin,s*.309,1.358-.287*cos(gesture),.287*sin(gesture),.143,.67,.163,-gesture)
    piece(dark,s*.123,.86-.156*cos(swing),.156*sin(swing),.218,.357,.294,-swing)
    piece(skin,s*.123,.86-.539*cos(swing),.539*sin(swing),.162,.487,.177,-swing)
    piece(shirt,s*.123,.86-.797*cos(swing),.797*sin(swing)+.042,.202,.122,.323,-swing)
   }
  }
  parts.instanceMatrix.needsUpdate=true
  paint=false
 }
 // Model gulls once, with separate wing hinges so they bank, flap and glide.
 const flock=group(S),count=19
 function copies(template,n){
  batch(template,true)
  const {geometry,material}=template.children[0]
  const mesh=new T.InstancedMesh(geometry,material,n)
  mesh.frustumCulled=false;flock.add(mesh);return mesh
 }
 const bird=new T.Group(),wing=new T.Group()
 ball(bird,white,0,0,0,.103,.118,.361)
 ball(bird,white,0,.098,-.275,.119,.122,.153)
 box(bird,0xffb02e,0,.078,-.421,.083,.061,.179)
 box(bird,white,0,.027,.306,.216,.038,.203)
 box(wing,white,.269,.08,0,.607,.058,.251).rotation.z=.26
 box(wing,0xe1e7e5,.708,.098,.036,.378,.047,.187).rotation.z=-.31
 box(wing,dark,.923,.027,.077,.193,.034,.134).rotation.z=-.32
 const bodies=copies(bird,count),wings=copies(wing,count*2)
 function gulls(t){
  for(let i=0;i<count;i++){
   const a=t*(.207+.013*(i%6))+i*1.89
   const r=11+i%5*2.7
   base.position.set(-31+r*cos(a),6+i%6+1.25*sin(a*3+i),(i%3-1)*54-r*sin(a))
   base.rotation.set(.085*cos(a*3+i),a,.167*sin(a+i),'YXZ')
   base.updateMatrix();bodies.setMatrixAt(i,base.matrix)
   for(let k=0;k<2;k++){
    const s=k*2-1
    node.position.set(0,0,0);node.scale.set(1,1,1)
    node.rotation.set(0,k*PI,.12+.47*sin(t*7+i)*Math.max(0,sin(a*3)))
    node.updateMatrix();node.matrix.premultiply(base.matrix)
    wings.setMatrixAt(i*2+k,node.matrix)
   }
  }
  bodies.instanceMatrix.needsUpdate=wings.instanceMatrix.needsUpdate=true
 }
 return (t,storm)=>{
  beach.visible=C.position.x<143&&abs(C.position.z)<218
  parts.visible=storm<.74
  if(beach.visible&&parts.visible)crowd(t)
  flock.visible=storm<.65&&C.position.x<163&&abs(C.position.z)<234
  if(flock.visible)gulls(t)
 }
}
