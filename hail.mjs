import assert from 'node:assert/strict'
import {flag,step,unit,close,fare,ranks,setDown,kerbs,board,refusal,trip} from './hail.js'
import {wires,fill} from './bulletin.js'
import {sheet} from './record.js'
{
 // Nineteen named ranks from the pier to the far east, none on top of another.
 assert.equal(ranks.length,19)
 assert.equal(new Set(ranks.map(r=>r[0])).size,ranks.length,'names repeat')
 for(const [name,x,z] of ranks)assert(typeof name==='string'&&Number.isFinite(x)&&Number.isFinite(z),name)
 for(const a of ranks)for(const b of ranks)if(a!==b)assert(Math.hypot(a[1]-b[1],a[2]-b[2])>=close,a[0]+' crowds '+b[0])
 assert(Math.max(...ranks.map(r=>r[1]))-Math.min(...ranks.map(r=>r[1]))>1200,'spread east to west')
 // The meter starts at the flag and climbs in steps.
 assert.equal(fare(0),flag);assert.equal(fare(-9),flag);assert.equal(fare(step),flag+unit);assert.equal(fare(1000),flag+1000/step*unit)
 assert.equal(fare(24),flag);assert.equal(fare(26),flag+unit);assert(fare(1300)<=200,'a cross-map ride stays affordable')
 for(let m=0;m<1500;m+=37)assert(fare(m+step)>fare(m)&&fare(m)%unit===0)
}
{
 // Each rank is moved to the nearest stop, and the dog is set down on a free side of that road.
 const stops=[[0,0,0],[100,0,1],[100,60,0],[400,0,0]]
 assert.deepEqual(setDown([0,0,0]),[7.4,0]);assert.deepEqual(setDown([0,0,1]),[0,7.4])
 assert.deepEqual(setDown([0,0,0],x=>x<0),[-7.4,0]);assert.deepEqual(setDown([0,0,1],(x,z)=>Math.abs(z)<6),[0,5.8])
 assert.deepEqual(setDown([5,9,1],()=>false),[5,9],'nowhere to stand, so the road it is')
 const list=kerbs([['A',10,5],['B',110,50],['C',390,-4]],stops)
 assert.deepEqual(list.map(r=>[r.name,r.x,r.z]),[['A',7.4,0],['B',107.4,60],['C',407.4,0]])
 assert.deepEqual(list.map(r=>r.stop),[[0,0],[100,60],[400,0]]);assert(list.every(r=>r.gap<20))
 assert.deepEqual(kerbs([['B',100,10]],stops,(x,z)=>z<0).map(r=>[r.x,r.z]),[[100,-7.4]])
 assert.deepEqual(kerbs([['A',0,0]],[]),[])
 // The board prices every rank from where the dog stands and marks the one underfoot.
 const rows=board(list,7.4,30,40)
 assert.deepEqual(rows.map(r=>r.name),['A','B','C'],'keeps the west to east order')
 assert.equal(rows[0].here,true);assert.equal(rows[1].here,false);assert.equal(rows[0].metres,30)
 assert.equal(rows[2].fare,fare(Math.hypot(400,30)));assert.equal(rows[2].short,rows[2].fare-40);assert.equal(rows[0].short,0)
 assert(board(list,0,0).every(r=>r.short===0),'no cash limit, nothing short')
}
{
 // The driver says no for one reason at a time.
 assert.equal(refusal(),'');assert.equal(refusal({}),'')
 assert.match(refusal({riding:true,street:false}),/vehicle/);assert.match(refusal({street:false,wanted:true}),/street/);assert.match(refusal({wet:true,wanted:true}),/sea/)
 assert.match(refusal({wanted:true,busy:true}),/wanted/);assert.match(refusal({busy:true}),/job/)
}
{
 // A ride fades out, moves the dog in the dark, and fades back in.
 const ride=trip({fade:.5,hold:1}),rank={name:'A',x:1,z:2}
 assert.equal(ride.state,'idle');assert.equal(ride.shade,0);assert.equal(ride.step(1),null);assert.equal(ride.start(null),false)
 assert.equal(ride.start(rank),true);assert.equal(ride.start(rank),false,'one ride at a time')
 assert.equal(ride.state,'out');assert.equal(ride.to,rank)
 assert.equal(ride.step(.25),null);assert.equal(ride.shade,.5)
 assert.deepEqual(ride.step(.25),{event:'arrive',rank});assert.equal(ride.state,'dark');assert.equal(ride.shade,1)
 assert.equal(ride.step(.5),null);assert.equal(ride.shade,1)
 assert.equal(ride.step(.5),null);assert.equal(ride.state,'in');assert.equal(ride.shade,1)
 assert.equal(ride.step(.25),null);assert.equal(ride.shade,.5)
 assert.deepEqual(ride.step(.25),{event:'done',rank});assert.equal(ride.state,'idle');assert.equal(ride.shade,0);assert.equal(ride.to,null)
 let arrivals=0,done=0
 const second=trip()
 second.start(rank)
 for(let i=0;i<200;i++){const e=second.step(1/30);if(e?.event==='arrive')arrivals++;if(e?.event==='done')done++}
 assert.equal(arrivals,1);assert.equal(done,1)
 second.start(rank);second.step(.1);second.cancel();assert.equal(second.state,'idle');assert.equal(second.shade,0)
}
{
 // News and the rap sheet know about rides.
 for(const line of wires.ride||[])assert(fill(line,{place:'Barkside International'}).length<=72,line)
 assert((wires.ride||[]).length>=2,'two cab headlines')
 for(const key of ['cabRides','cabSpent'])assert(sheet.some(r=>r[0]===key),key)
}
console.log('hail: ranks, meter, kerbs, board, refusals, fade and records pass')
