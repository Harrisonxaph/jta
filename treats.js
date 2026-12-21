// Street treat carts: a quick bite tops up the health bar for a few dollars.
export const carts=[[61,59],[110,-109],[358,109],[330,-206],[470,58],[542,112],[709,-25],[825,-40],[944,10],[1090,-156],[1310,-156]]
export const price=25,rest=5
// '' means the cart serves; otherwise the reason it will not.
export function order(health,cash){return health<=0?'out':health>=100?'full':cash<price?'broke':''}
// Carts stand long side to the kerb: quarter turned when the road lies east or west of them.
export function facing(x,z,road){
 for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(road(x+a*3.6,z+b*3.6))return a?1:0
 return 0
}
// Half sizes of the solid part, for a cart that is or is not quarter turned.
export const half=turned=>turned?[.5,.85]:[.85,.5]
export function hit(stalls,x,z,r){
 for(const s of stalls)if(Math.abs(x-s.x)<s.w+r&&Math.abs(z-s.z)<s.d+r)return true
 return false
}
