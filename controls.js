// Inputs are in CSS pixels. Preserve direction outside the ring.
export function axes(x,y,driving,feel){
 if(driving)y=0
 const distance=Math.hypot(x,y)
 const dead=driving?6:4
 const travel=feel==='Fine'?49:feel==='Quick'?27:36
 if(distance<=dead)return [0,0]
 const scale=Math.min(1,(distance-dead)/(travel-dead))/distance
 return [x*scale,y*scale]
}
