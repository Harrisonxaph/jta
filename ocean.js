import * as T from 'three'

// One continuous sheet, including the channels and the far side of the airport.
// Sample in world space so the chop stays put when the camera orbits the boat.
export function ocean(scene){
 const time={value:0},night={value:0}
 const material=new T.MeshLambertMaterial()
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{tide:time,night})
  shader.vertexShader='varying vec2 seaPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   seaPos=(modelMatrix*vec4(position,1.)).xz;
  `)
  shader.fragmentShader='varying vec2 seaPos; uniform float tide,night;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`
    vec2 p=seaPos;
    vec2 offset=cameraPosition.xz-p;
    float dist=length(offset);
    float nearCam=1.-smoothstep(27.,87.,dist);
    float swell=sin(dot(p,vec2(.55,.36))+tide*.85)+sin(p.y*1.52-tide*1.2);
    float chop=sin(p.x*1.9-p.y*4.+swell+tide*2.)+
               sin(p.y*6.4+p.x*.72+tide*1.4)+sin(p.y*8.9-p.x*.4-tide*2.7);
    float beach=length(max(abs(p-vec2(42.75,0.))-vec2(67.25,115.),vec2(0.)));
    float harbor=length(max(abs(p-vec2(250.,0.))-vec2(106.,156.),vec2(0.)));
    float strip=length(max(abs(p-vec2(174.,-256.))-vec2(182.,50.),vec2(0.)));
    float shore=min(min(beach,harbor),strip);
    float shallows=1.-smoothstep(.2,32.,shore+swell*1.3);
    vec3 surface=mix(vec3(.006,.21,.425),vec3(.008,.56,.52),shallows);
    surface+=vec3(.007,.025,.02)*(swell+nearCam*chop*.39);
    float foam=1.-smoothstep(.02,.16,abs(shore-.62-.25*swell));
    float rays=dot(-offset/max(.01,dist),mix(vec2(-.86,-.51),vec2(.29,-.96),night));
    float shine=smoothstep(.86,1.,rays);
    vec3 sky=mix(vec3(1.,.92,.68),vec3(.42,.64,1.),night);
    surface=mix(surface,vec3(.005,.033,.098)+surface*.08,night);
    surface+=sky*shine*.13;
    surface+=vec3(.74,1.,1.)*(foam*.6+smoothstep(2.15,2.4,chop)*.23)*nearCam*(1.-night*.78);
    surface+=sky*smoothstep(2.64-shine,2.85-shine,chop)*nearCam*(.62+shine);
    diffuseColor.rgb=surface;
   `)
 }
 const mesh=new T.Mesh(new T.PlaneGeometry(1120,1190),material)
 mesh.rotation.x=-Math.PI/2
 mesh.position.set(140,-.42,-75)
 mesh.receiveShadow=true
 scene.add(mesh)
 return (seconds,darkness)=>{time.value=seconds;night.value=darkness}
}
