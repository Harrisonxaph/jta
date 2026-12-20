import {IcosahedronGeometry,InstancedMesh,Mesh,MeshPhongMaterial,Object3D,TorusGeometry,Sphere,Vector3} from 'three'

const {PI,sin,cos}=Math
// A closed circuit between Sunset Bridge and North Span. Even around the
// semicircular turns, the bow and paddle boxes stay inside the seawalls.
function passage(t,p){
 const length=46,turn=7*PI,half=length+turn
 const d=(t*3.1+length+turn/2)%(2*half)
 const north=d>=half,s=north?-1:1,leg=d%half
 if(leg<length){
  p.set(127-7*s,0,-50+s*(leg-23))
  return north?0:PI
 }
 const a=(leg-length)/7
 p.set(127-7*s*cos(a),0,-50+s*(23+7*sin(a)))
 return north?a:a-PI
}

export function harbor({S,group,box,cyl,sign,batch,white,dark,gold,glass}){
 const ship=group(S),deck=group(ship),wheels=group(ship,0,1.04,.55)
 ship.name='Bay Belle'
 const coral=0xdd3c2a,teal=0x007e88
 // Broad transom, tiered promenade decks, and a rounded bow.
 for(const [color,y,h,w] of [[dark,.12,1.15,5.25],[coral,.78,.28,5.4],[white,1.04,.28,5.58]]){
  box(deck,color,0,y,.93,w,h,11.44)
  cyl(deck,color,0,y,-4.76,w/2,h,w/2,12)
 }
 box(deck,teal,0,2.26,.42,4.35,2.23,9.78)
 box(deck,white,0,2.15,.42,4.48,1.42,9.92)
 box(deck,glass,0,2.32,.42,4.53,1.01,9.96)
 box(deck,white,0,3.44,.32,5.56,.29,11.49)
 box(deck,coral,0,3.64,.32,5.6,.16,11.54)
 box(deck,teal,0,4.36,-2.36,3.92,1.58,3.81)
 box(deck,glass,0,4.65,-2.36,4.01,.92,3.87)
 box(deck,white,0,5.24,-2.36,4.39,.24,4.26)
 box(deck,coral,0,5.42,-2.36,4.42,.14,4.31)
 cyl(deck,gold,0,5.78,-2.36,.18,.65)
 for(const z of [-4.57,5.41])for(let x=-2;x<=2;x++)box(deck,white,x,2.31,z,.14,1.08,.12)
 for(const i of [-1,1]){
  for(let j=-4;j<=5;j++){
   box(deck,white,i*2.26,2.33,j,.15,1.14,.14)
   if(j<1)box(deck,white,i*2.52,4.14,j,.085,.86,.085)
  }
  box(deck,white,i*2.51,4.53,.39,.12,.12,10.43)
  for(const z of [-4.25,-2.35,-.49])box(deck,white,i*2.02,4.6,z,.13,1.14,.14)
  box(deck,white,i*.9,4.64,-4.31,.14,1.1,.12)
  cyl(deck,dark,i*.97,5.55,.61,.41,3.66,.47,10)
  cyl(deck,coral,i*.97,6.51,.61,.47,1.13,.5,10)
  cyl(deck,gold,i*.97,7.23,.61,.53,.2,.53,10)
  cyl(deck,dark,i*.97,7.5,.61,.51,.34,.64,10)
  // Two paddle wheels share a single rotating batch.
  const x=i*3.13
  const rim=new Mesh(new TorusGeometry(1.93,.105,4,16),new MeshPhongMaterial({color:coral}))
  rim.rotation.y=PI/2;rim.position.x=i*3.66;wheels.add(rim)
  for(let k=0;k<12;k++){
   const a=k*PI/6
   box(wheels,k%2?teal:coral,x,1.84*cos(a),1.84*sin(a),1.01,.47,.23).rotation.x=a
   if(k<6)box(wheels,coral,i*3.64,0,0,.16,3.9,.15).rotation.x=a
  }
  cyl(wheels,gold,i*3.75,0,0,.37,.31,.37,10).rotation.z=PI/2
 }
 // Clone the same painted nameplate for both sides so it batches into one draw.
 const plaques=group(deck)
 sign(plaques,'BAY BELLE',2.62,4.3,2.77,4.72,1.01,'#fffada','#bd2538',PI/2)
 const reverse=plaques.children[0].clone()
 reverse.position.x=-2.62;reverse.rotation.y=-PI/2;plaques.add(reverse)
 batch(deck,true);batch(wheels,true)

 const mist=new InstancedMesh(new IcosahedronGeometry(1,0),new MeshPhongMaterial({color:0xfff6df,transparent:true,opacity:.59,depthWrite:false}),18)
 mist.name='Steam and paddle foam'
 mist.boundingSphere=new Sphere(new Vector3(0,5.5,2.65),8.2)
 ship.add(mist)
 const puff=new Object3D()
 return t=>{
  ship.rotation.set(.011*sin(t*1.63),passage(t,ship.position),.016*sin(t*1.17),'YXZ')
  ship.position.y=-.42+.065*sin(t*2.1)
  wheels.rotation.x=-t*1.65
  for(let k=0;k<10;k++){
   const a=(t*.54+k*.1)%1,side=k%2?1:-1
   const r=.18+sin(a*PI)*.57
   puff.position.set(side*(.97+.16*sin(a*8)),7.69+3.46*a,.61+4*a*a)
   puff.scale.set(r,r*.85,r*1.18);puff.updateMatrix()
   mist.setMatrixAt(k,puff.matrix)
  }
  for(let k=10;k<18;k++){
   const a=(t*.93+k*.125)%1
   const r=.13+sin(PI*a)*.31
   puff.position.set((k%2?1:-1)*(3.22+a*.76),.09+.18*sin(PI*a),1.98+4.41*a)
   puff.scale.set(r,.17,r*2.2);puff.updateMatrix()
   mist.setMatrixAt(k,puff.matrix)
  }
  mist.instanceMatrix.needsUpdate=true
 }
}
