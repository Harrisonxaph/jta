// The map appends station footprints and streamed palms after building the street network.
// Index each obstacle once, including every cell touched by its full footprint.
export function obstacles(blocks,posts){
 const cells=new Map(),cell=x=>Math.floor(x/24)
 let buildings=0,poles=0
 function add(item){
  const [x,z,w=.22,d=.22]=item
  for(let i=cell(x-w);i<=cell(x+w);i++)for(let j=cell(z-d);j<=cell(z+d);j++){
   const key=i*512+j
   if(!cells.has(key))cells.set(key,[])
   cells.get(key).push(item)
  }
 }
 return (x,z,r)=>{
  while(buildings<blocks.length)add(blocks[buildings++])
  while(poles<posts.length)add(posts[poles++])
  for(let i=cell(x-r);i<=cell(x+r);i++)for(let j=cell(z-r);j<=cell(z+r);j++){
   const group=cells.get(i*512+j)
   if(!group)continue
   for(const [a,b,w,d] of group){
    if(w===undefined?Math.hypot(x-a,z-b)<r+.22:Math.abs(x-a)<w+r&&Math.abs(z-b)<d+r)return true
   }
  }
  return false
 }
}
