// Bay Cabs passenger rides: a paid lift between named ranks.
export const flag=20,step=50,unit=5,close=60
export const fare=metres=>flag+Math.round(Math.max(0,metres)/step)*unit
// [name, x, z] from west to east; each is moved to the nearest kerb when the city is built.
export const ranks=[
 ['Ocean Drive',0,25],['Clock Square',75,50],['Wonder Pier',150,-25],['Motor Mile',250,75],['Coconut Heights',250,-125],
 ['Container Port',300,125],['Barkside International',300,-225],['Downtown',425,-50],['Sunset Commons',425,100],['Casino Strip',650,25],
 ['Riviera Heights',625,-100],['Eastport',700,75],['Windmill Farms',775,0],['Barkshire Mountains',1000,-125],['Paradise Island',1000,75],
 ['Metro City',1150,-125],['Smuggler’s Cove',1150,75],['Dusty Plains',1300,-125],['Motorsport Park',1300,75]
]
// A stop is a road point [x, z, across]; across is 1 when its road runs east to west.
// The dog is set down beside the road, on whichever side has room to stand.
export function setDown([x,z,across],free=()=>true,offsets=[7.4,-7.4,6.6,-6.6,5.8,-5.8]){
 for(const off of offsets){
  const q=across?[x,z+off]:[x+off,z]
  if(free(q[0],q[1]))return q
 }
 return [x,z]
}
export function kerbs(list,stops,free){
 return list.map(([name,x,z])=>{
  let best=null,gap=Infinity
  for(const s of stops){
   const d=Math.hypot(s[0]-x,s[1]-z)
   if(d<gap){gap=d;best=s}
  }
  if(!best)return null
  const [px,pz]=setDown(best,free)
  return {name,x:px,z:pz,stop:[best[0],best[1]],gap}
 }).filter(Boolean)
}
// The meter is read from where the dog stands; a rank within a short walk is not offered.
export function board(list,x,z,cash=Infinity){
 return list.map(r=>{
  const metres=Math.hypot(r.x-x,r.z-z),price=fare(metres)
  return {...r,metres,fare:price,here:metres<close,short:Math.max(0,price-cash)}
 })
}
export function refusal({riding=false,street=true,wet=false,wanted=false,busy=false}={}){
 return riding?'Get out of your vehicle first':!street?'Step out onto the street first':wet?'Cabs do not stop in the sea':wanted?'No driver stops for a wanted dog':busy?'Finish your current job first':''
}
// A ride fades to black, moves the dog while nobody can see, then fades back in.
export function trip({fade=.45,hold=.9}={}){
 let state='idle',t=0,to=null
 return {
  get state(){return state},get to(){return to},
  get shade(){return state==='out'?Math.min(1,t/fade):state==='dark'?1:state==='in'?Math.max(0,1-t/fade):0},
  start(rank){
   if(state!=='idle'||!rank)return false
   state='out';t=0;to=rank;return true
  },
  cancel(){state='idle';t=0;to=null},
  step(dt){
   if(state==='idle')return null
   t+=dt
   if(state==='out'&&t>=fade){state='dark';t=0;return {event:'arrive',rank:to}}
   if(state==='dark'&&t>=hold){state='in';t=0;return null}
   if(state==='in'&&t>=fade){const rank=to;state='idle';t=0;to=null;return {event:'done',rank}}
   return null
  }
 }
}
