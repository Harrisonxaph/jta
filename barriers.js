import {MeshPhongMaterial} from 'three'
export function barriers({S,group,box,blocked,white,dark,note}){
 const panes=[],glass=new MeshPhongMaterial({color:0x75edff,transparent:true,opacity:.46,depthWrite:false})
 for(const [x,z,window] of [[-4.8,19,true],[4.8,-39,false],[54.8,33,true],[95.2,68,false],[154.8,-66,true],[204.8,83,false],[295.2,36,true],[395.2,-28,false],[604.8,88,true],[1004.8,-16,false]]){
  if(blocked(x,z,.35))continue
  const root=group(S,x,0,z),bits=[]
  root.name=window?'glass shelter':'timber fence'
  for(let i=0;i<6;i++){
   const bit=group(root,0,.72,(i-2.5)*.51)
   box(bit,window?glass:0xb26b46,0,0,0,.09,1.35,.48)
   box(bit,window?white:0xffcb72,0,.33,0,.115,.09,.51)
   bits.push(bit)
  }
  for(const i of [-1,1])box(root,dark,0,.79,1.6*i,.15,1.58,.15)
  if(window)box(root,0x066599,0,1.67,0,1,.16,3.55)
  panes.push({x,z,window,root,bits,age:-1})
 }
 let near=[]
 function find(x,z,r){
  return near.find(b=>b.age<0&&Math.abs(b.x-x)<r+.09&&Math.abs(b.z-z)<r+1.6)
 }
 function smash(b){
  b.age=0;note(b.window?1050:140,.23,.17,'sawtooth',.16)
 }
 function tick(dt,p,drive,v){
  near=[]
  for(const b of panes){
   const d=Math.hypot(b.x-p.x,b.z-p.z)
   b.root.visible=d<65
   if(d<48)near.push(b)
   if(b.age<0){
    if(drive&&Math.abs(v)>3&&d<2&&p.y<.6)smash(b)
    else continue
   }
   b.age+=dt
   if(b.age>30&&d>8)b.age=-1
   const u=Math.min(1,Math.max(0,b.age)*1.6)
   b.bits.forEach((bit,i)=>{
    bit.visible=b.age<2
    bit.rotation.x=u*(i%2?4.7:-4.7)
    bit.position.set(u*(i-2.5)*.8,.72-.6*u+u*(1-u)*(i+1),.51*(i-2.5)*(1+u))
   })
  }
 }
 return {tick,blocks:(x,z,r)=>!!find(x,z,r),shoot(x,z){
  const b=find(x,z,.23)
  if(!b)return false
  smash(b);return true
 }}
}
