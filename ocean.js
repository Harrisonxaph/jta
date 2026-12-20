import * as T from 'three'

// One continuous sheet, including the channels and the far side of the airport.
// Sample in world space so the chop stays put when the camera orbits the boat.
export function ocean(scene){
 const time={value:0},night={value:0},rain={value:0},storm={value:0},dusk={value:0}
 const material=new T.MeshLambertMaterial()
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{tide:time,night,rain,storm,dusk})
  shader.vertexShader='uniform float tide,storm; varying vec2 seaPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   seaPos=(modelMatrix*vec4(position,1.)).xz;
   float wave=sin(dot(seaPos,vec2(.48,.21))-tide*1.59)+.52*sin(seaPos.y*.68+tide*1.94);
   transformed.z+=wave*(.047+.105*storm)*(1.-smoothstep(47.,105.,distance(seaPos,cameraPosition.xz)));
  `)
  shader.fragmentShader='varying vec2 seaPos; uniform float tide,night,rain,storm,dusk;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`
    vec2 p=seaPos;
    vec2 offset=cameraPosition.xz-p;
    float dist=length(offset);
    float nearCam=1.-smoothstep(27.,87.,dist);
    float swell=sin(dot(p,vec2(.55,.36))+tide*.85)+sin(p.y*1.52-tide*1.2);
    float chop=sin(p.x*1.9-p.y*4.+swell+tide*2.)+
               sin(p.y*6.4+p.x*.72+tide*1.4)+sin(p.y*8.9-p.x*.4-tide*2.7);
    float beach=length(max(abs(p-vec2(42.75,0.))-vec2(67.25,115.),vec2(0.)));
    float harbor=length(max(abs(p-vec2(500.,0.))-vec2(356.,156.),vec2(0.)));
    float strip=length(max(abs(p-vec2(174.,-256.))-vec2(182.,50.),vec2(0.)));
    float shore=min(min(beach,harbor),strip);
    float shallows=1.-smoothstep(.2,32.,shore+swell*1.3);
    vec3 surface=mix(vec3(.006,.21,.425),vec3(.008,.56,.52),shallows);
    surface+=vec3(.007,.025,.02)*(swell+nearCam*chop*.39);
    float foam=1.-smoothstep(.02,.16,abs(shore-.62-.25*swell));
    float breaker=sin(shore*1.38+tide*2.36+swell*.33+.08*chop);
    float whitecap=smoothstep(.89-storm*.12,1.,breaker)*(1.-smoothstep(1.,12.,shore));
    foam=max(foam,whitecap*(.42+.15*chop+.3*storm));
    float rays=dot(-offset/max(.01,dist),mix(vec2(-.86,-.51),vec2(.29,-.96),smoothstep(.65,.94,night)));
    float shine=smoothstep(.86,1.,rays);
    vec3 sky=mix(vec3(1.,.92,.68),vec3(.42,.64,1.),night);
    surface=mix(surface,vec3(.005,.033,.098)+surface*.08,night);
    sky=mix(sky,vec3(1.,.37,.096),dusk);
    surface=mix(surface,vec3(.043,.132,.172)*(1.-.76*night),rain*.62);
    surface+=sky*shine*(.13+.22*dusk)*(1.-rain*.72);
    surface+=vec3(.74,1.,1.)*(foam*.6+smoothstep(2.15-.41*storm,2.4,chop)*(.23+storm*.34))*nearCam*(1.-night*.78);
    surface+=sky*smoothstep(2.64-shine,2.85-shine,chop)*nearCam*(.62+shine)*(1.-rain*.69);
    diffuseColor.rgb=surface;
   `)
 }
 // Cluster vertices around the camera for rolling swells without tessellating
 // the horizon. The shader samples world coordinates, including during flight.
 const plane=new T.PlaneGeometry(2100,1190,144,120)
 const points=plane.getAttribute('position')
 for(let i=0;i<points.count;i++){
  const u=points.getX(i)/1050,v=points.getY(i)/595
  points.setXY(i,u*(87+963*u**6),v*(78+517*v**6))
 }
 const mesh=new T.Mesh(plane,material)
 mesh.onBeforeRender=(renderer,scene,camera)=>{
  mesh.position.x=Math.floor(camera.position.x)
  mesh.position.z=Math.floor(camera.position.z)
  mesh.updateMatrixWorld()
 }
 mesh.rotation.x=-Math.PI/2
 mesh.position.set(140,-.42,-75)
 mesh.receiveShadow=true
 scene.add(mesh)
 return (seconds,darkness,wet=0,wind=0,sunset=0)=>{
  time.value=seconds;night.value=darkness
  rain.value=wet;storm.value=wind;dusk.value=sunset
 }
}
