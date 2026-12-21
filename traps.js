// Speed traps: camera gantries on the long straights pay for a fast pass.
// axis 0 is a street running east to west, axis 1 runs north to south.
export const traps=[
 {id:'downtown',name:'Downtown',at:[425,0],axis:0},
 {id:'casino',name:'Casino Strip',at:[675,0],axis:0},
 {id:'cove',name:'Smuggler’s Cove',at:[1125,0],axis:0},
 {id:'motor',name:'Motor Mile',at:[275,100],axis:0},
 {id:'heights',name:'North Heights',at:[475,-100],axis:0},
 {id:'express',name:'Airport Express',at:[350,-175],axis:1},
 {id:'metro',name:'Metro City',at:[1175,-150],axis:0},
 {id:'park',name:'Motorsport Park',at:[1300,25],axis:1},
 {id:'riviera',name:'Riviera Heights',at:[600,-75],axis:1},
 {id:'eastport',name:'Eastport',at:[725,150],axis:0}
]
export const tiers=[{name:'Bronze',kmh:80,pay:100},{name:'Silver',kmh:110,pay:250},{name:'Gold',kmh:140,pay:600}]
// Paid once when every camera has a gold pass on record.
export const jackpot=4000
// How many tiers a speed clears: 0 is too slow, 3 is gold.
export const grade=kmh=>tiers.filter(t=>kmh>=t.kmh).length
export const medal=kmh=>tiers[grade(kmh)-1]?.name||''
// A pass pays for every tier it reaches that the old best had not.
export function clock(best,kmh){
 let pay=0
 for(let i=grade(best);i<grade(kmh);i++)pay+=tiers[i].pay
 return {grade:grade(kmh),pay,record:kmh>best}
}
// The camera whose line a car at (x, z) is crossing, if any.
export function passing(x,z,list=traps,reach=3.5,width=15){
 for(const t of list){
  const along=t.axis?z-t.at[1]:x-t.at[0],across=t.axis?x-t.at[0]:z-t.at[1]
  if(Math.abs(along)<reach&&Math.abs(across)<width)return t
 }
 return null
}
// best(id) reads the fastest pass on record. A camera rests after each reading
// so one pass is never clocked twice, and crawling by is ignored.
export function cameras({list=traps,best,rest=5,crawl=40}){
 const cool={}
 return {
  step(dt,x,z,kmh){
   for(const id in cool)cool[id]-=dt
   const trap=passing(x,z,list)
   if(!trap||cool[trap.id]>0||kmh<crawl)return null
   cool[trap.id]=rest
   const speed=Math.round(kmh)
   return {trap,kmh:speed,...clock(best(trap.id),speed)}
  }
 }
}
