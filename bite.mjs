import assert from 'node:assert/strict'
import {Group,PerspectiveCamera} from 'three'
import {combat} from './combat.js'
import {weapons,inventory} from './arsenal.js'
import {ranks,rating,ledger,sheet} from './record.js'

{
 assert.equal(weapons.length,5)
 const cannon=weapons[4]
 assert.equal(cannon.name,'Fetch cannon');assert(cannon.blast>4&&cannon.pack===4&&cannon.price>125&&cannon.delay>=1)
 assert(weapons.slice(0,4).every(w=>!w.blast&&!w.price))
 // A save from before the cannon loads with an empty fifth slot.
 const bag=inventory({slot:3,ammo:[null,18,0,24]})
 assert.equal(bag.ammo.length,5);assert.equal(bag.ammo[4],0);assert.equal(bag.slot,3);assert(!bag.equip(4))
 assert.equal(bag.collect(4),4);assert.equal(bag.slot,4)
 for(let k=0;k<3;k++)assert.equal(bag.collect(4),4)
 assert.equal(bag.collect(4),0);assert.equal(bag.ammo[4],16)
 for(let k=0;k<16;k++)assert.equal(bag.fire(),4)
 assert.equal(bag.slot,0)
 bag.fill()
 assert.deepEqual(bag.ammo.slice(1),[144,48,96,16])
 assert.equal(inventory({slot:4,ammo:[null,0,0,0,99]}).ammo[4],16)
 console.log('Fetch cannon ammo, old saves and refills passed')
}
{
 const S=new Group(),dog=new Group(),car=new Group(),body=new Group()
 const C=new PerspectiveCamera(60,1,.1,200)
 C.position.set(0,3,8);C.lookAt(0,1,-10);C.updateMatrixWorld()
 const group=parent=>{const o=new Group();parent.add(o);return o}
 const legs=[group(body),group(body),group(body)]
 const hits=[],blasts=[]
 const target={root:group(S),down:false}
 const arms={slot:0,shots:0,fire(){this.shots++;return this.slot}}
 const $=()=>({classList:{toggle(){}},style:{},dataset:{}})
 let wall=false
 const fight=combat({S,C,dog,car,body,legs,group,box:group,ball:group,$,arms,blocked:(x,z)=>wall&&z<-4&&z>-6,
  people:{crowd:[target],knock:(w,angle,force)=>{w.down=true;hits.push(force)}},explode:(x,z,radius)=>blasts.push([x,z,radius])})
 function shot({code='KeyG',drive=true,wheels=true,held=false}={}){
  fight.clear();target.down=false
  if(!held)fight.press(code)
  fight.update(1.2,drive,held?{[code]:1}:{},wheels)
  fight.update(.016,drive,held?{[code]:1}:{},wheels)
  return target.down
 }
 const place=z=>target.root.position.set(0,0,z)
 // The sidearm fires from the driving seat, from a tap or a held button.
 place(-12)
 assert(shot());assert.deepEqual(hits,[2.1]);assert.equal(arms.shots,1)
 assert(shot({held:true}));assert.equal(arms.shots,2)
 // The car body never blocks the driver's own shot, but a wall still does.
 car.position.set(0,0,0);wall=true
 assert(!shot())
 wall=false
 // No punching from the seat, and nothing fires from a boat or a plane.
 assert(!shot({code:'KeyF'}));assert(!shot({wheels:false}));assert(!shot({code:'KeyF',held:true}))
 // Drive-bys reach 22 m at most, less for the SMG.
 place(-21);assert(shot())
 place(-23.5);assert(!shot())
 // On foot, away from the car, the sidearm keeps its full 25 m.
 car.position.set(40,0,0)
 assert(shot({drive:false,wheels:false}))
 car.position.set(0,0,0)
 arms.slot=1
 place(-19);assert(shot())
 place(-21);assert(!shot())
 // Heavier weapons stay holstered in a vehicle: the sidearm fires and their ammo is kept.
 place(-10)
 for(const slot of [2,3,4]){
  arms.slot=slot;hits.length=0
  const before=arms.shots
  assert(shot());assert.deepEqual(hits,[2.1]);assert.equal(arms.shots,before);assert.equal(blasts.length,0)
 }
 // On foot the cannon lobs one round that lands after a short flight.
 car.position.set(40,0,0)
 arms.slot=4;place(-20);hits.length=0
 fight.clear();target.down=false;fight.update(2,false,{})
 fight.press('KeyG');fight.update(.016,false,{})
 assert.equal(arms.shots>0,true);assert(!target.down);assert.equal(blasts.length,0)
 let flown=.016
 while(!blasts.length&&flown<3){fight.update(.02,false,{});flown+=.02}
 assert(flown>.3&&flown<.9,String(flown))
 assert.deepEqual(blasts,[[0,-20,weapons[4].blast]]);assert.deepEqual(hits,[])
 // With nobody in the sights it flies its full range away from the camera.
 target.down=true;blasts.length=0
 fight.clear();fight.update(2,false,{})
 fight.press('KeyG');fight.update(.016,false,{})
 for(let t=0;t<2&&!blasts.length;t+=.02)fight.update(.02,false,{})
 assert.equal(blasts.length,1)
 assert(Math.abs(Math.hypot(blasts[0][0],blasts[0][1])-weapons[4].range)<.2&&blasts[0][1]<-30)
 console.log('Drive-by rules, holstered heavy weapons and cannon flight passed')
}
{
 const zero={points:0,index:0,title:'Lost Puppy',next:250}
 assert.deepEqual(rating(()=>0,()=>0),zero)
 // Penalties never push the score below zero.
 assert.deepEqual(rating(key=>key==='busts'?40:0,()=>0),zero)
 assert.equal(ranks[0][0],0)
 for(let i=1;i<ranks.length;i++)assert(ranks[i][0]>ranks[i-1][0]&&ranks[i][1]!==ranks[i-1][1])
 for(const [i,[at,title]] of ranks.entries()){
  const exact=rating(key=>key==='earned'?at*100:0,()=>0)
  assert.equal(exact.title,title);assert.equal(exact.index,i);assert.equal(exact.next,ranks[i+1]?.[0]??null)
  if(i)assert.equal(rating(key=>key==='earned'?at*100-100:0,()=>0).title,ranks[i-1][1])
 }
 assert.equal(rating(()=>0,()=>0,10).points,1500)
 const saved={}
 const book=ledger({getItem:key=>saved[key]??null,setItem:(key,value)=>saved[key]=value})
 assert.equal(book.rating(0).title,'Lost Puppy')
 book.add('earned',20000);book.add('escapes',5);book.mark('balls',3);book.mark('frenzies','a');book.add('cheats',2)
 assert.deepEqual(book.rating(2),{points:300+200+200+40+120-40,index:2,title:'Street Mutt',next:1500})
 assert(sheet.some(row=>row[0]==='blasts'))
 console.log('Criminal rating thresholds, penalties and saved totals passed')
}
