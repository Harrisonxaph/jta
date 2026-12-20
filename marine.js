const {cos,sin,PI}=Math
export function marine({S,group,box,ball,cyl,rod,batch,white,dark,gold}){
 const props=[]
 function actor(x,z,range,tick){
  const g=group(S,x,0,z)
  props.push({g,x,z,range,tick});return g
 }
 for(const [x,z] of [[-53,41],[-64,-39],[126,78],[282,177],[826,194]]){
  const g=actor(x,z,165,(g,t)=>{
   const a=t*.089+x
   g.position.set(x+sin(a)*7,-.38+sin(t*1.6)*.1,z+cos(a)*12)
   g.rotation.set(.04*sin(t),a-PI/2,.055*cos(t*1.7),'YXZ')
  })
  box(g,0x14446a,0,.24,0,3.8,1.52,8.35,.55)
  box(g,white,0,1.02,0,3.9,.26,8.38,.13)
  box(g,0xec6853,0,1.24,0,3.83,.21,8.27)
  box(g,white,0,2.1,-1.34,2.98,1.84,3.35)
  box(g,0x216482,0,2.66,-1.34,3,.69,3.42)
  box(g,white,0,3.11,-1.34,3.33,.2,3.65)
  cyl(g,dark,0,4.52,0,.065,3.7)
  box(g,0xf95646,.69,6.04,0,1.38,.69,.08)
  for(const s of [-1,1]){
   rod(g,white,[0,3,0],[s*3.67,4.99,2.8],.065)
   rod(g,dark,[s*3.67,4.99,2.8],[s*3.67,0,2.8],.016)
   for(let j=0;j<3;j++)ball(g,gold,1.98*s,1.08,-1.35+j*1.4,.225,.37,.22)
   box(g,0x009b93,s*.78,1.67,2.22,1.32,.68,1.21)
  }
  batch(g,true)
 }
 for(let i=0;i<6;i++){
  const z=(i%2?-1:1)*(19+13*Math.floor(i/2)),x=-28-i%3*3
  const g=actor(x,z,84,(g,t)=>{
   const a=t*.64+i
   g.position.set(x+sin(a)*3,-.24+.17*sin(a*3),z+cos(a)*7)
   g.rotation.set(.11*sin(a*3),Math.atan2(-3*cos(a),7*sin(a)),.3*cos(a),'YXZ')
  })
  ball(g,[0xf66c48,gold,0x29ecd9][i%3],0,0,0,.41,.109,1.45)
  box(g,white,0,.097,0,.072,.036,2.06)
  box(g,0x1e2842,0,.92,0,.44,.69,.32,.11).rotation.x=.23
  ball(g,0xc58254,0,1.43,.09,.19,.23,.21)
  ball(g,dark,0,1.59,.1,.2,.125,.22)
  for(const s of [-1,1]){
   rod(g,0xc58254,[0,1.13,0],[s*.86,1+s*.23,0],.075)
   rod(g,dark,[s*.09,.62,0],[s*.15,.12,s*.45],.11)
   for(let j=0;j<4;j++)ball(g,white,s*(.33+j*.067),.03+j*.038,.67+j*.24,.062)
  }
  batch(g,true)
 }
 for(let i=0;i<4;i++){
  const g=actor(-47,12,105,(g,t)=>{
   const a=(t+i*.38)%7
   g.position.set(-49-i*1.4+sin(t*.4)*4,-.79+2.55-3*(a-.94)**2,18-a*6+i*2)
   g.rotation.x=Math.atan(.94-a)
  })
  ball(g,0x416f91,0,0,0,.3,.34,1.26)
  ball(g,0x86c8dd,0,-.15,-.17,.26,.23,1.07)
  ball(g,0x416f91,0,0,-1.16,.13,.115,.39)
  cyl(g,0x416f91,0,.39,.11,.21,.53,.01,6).rotation.x=.48
  for(const s of [-1,1])ball(g,0x416f91,.28*s,0,1.21,.46,.056,.21).rotation.y=-s*.48
  batch(g,true)
 }
 return (t,p)=>{for(const a of props){
  a.g.visible=(a.x-p.x)**2+(a.z-p.z)**2<a.range**2
  if(a.g.visible)a.tick(a.g,t)
 }}
}
