import assert from 'node:assert/strict'
import {Group,Mesh,SphereGeometry,MeshBasicMaterial} from 'three'
import {balls,scent,words,fee,prize,perk,nearest,hunt} from './secrets.js'
import {wires,fill,newsroom} from './bulletin.js'
import {stations,dial,sequence} from './audio.js'

function seeded(seed=11){return()=>(seed=(seed*16807)%2147483647)/2147483647}
{
 assert.equal(balls.length,30)
 assert.equal(new Set(balls.map(b=>b.join())).size,30)
 // Balls are spread out, so one scent never covers two of them.
 for(let i=0;i<balls.length;i++)for(let j=0;j<i;j++)assert(Math.hypot(balls[i][0]-balls[j][0],balls[i][1]-balls[j][1])>=60,i+' '+j)
 assert.deepEqual([0,8.9,9,21.9,22,45.9,46,500,Infinity].map(scent),[3,3,2,2,1,1,0,0,0])
 assert.equal(words.length,4);assert.equal(words[0],'')
 // Finder's fees and milestones add up to a known purse.
 let purse=0
 for(let n=1;n<=30;n++)purse+=fee+prize(n)
 assert.equal(purse,30*100+500+1000+1500+2000+2500+10000)
 assert.deepEqual([1,4,5,10,25,29,30].map(n=>prize(n)),[0,0,500,1000,2500,0,10000])
 assert.deepEqual([0,5,10,15,20,30].map(n=>perk(n)),['','','kit','','kit',''])
 assert.equal(prize(3,3),10000);assert.equal(perk(10,10),'')
 console.log('Ball spacing, scent bands and rewards passed')
}
{
 const found=new Set(),S=new Group()
 const group=parent=>{const g=new Group();parent.add(g);return g}
 const ball=(g,c,x,y,z,w)=>{const m=new Mesh(new SphereGeometry(w/2),new MeshBasicMaterial({color:c}));m.position.set(x,y,z);g.add(m);return m}
 const spots=[[0,0],[100,0],[0,300]]
 const game=hunt({S,group,ball,batch(){},spots,found:i=>found.has(i)})
 assert.equal(S.children.length,3);assert.equal(game.items.length,3)
 assert(game.items.every(item=>!item.g.visible))
 const taken=[]
 const take=item=>{taken.push(item.index);found.add(item.index)}
 // Far away nothing shows; the return value is the distance the nose reads.
 assert.equal(game.tick(0,{x:0,z:120},1.5,take),120)
 assert(!game.items[0].g.visible)
 assert.equal(game.tick(1,{x:0,z:40},1.5,take),40)
 assert(game.items[0].g.visible&&!game.items[1].g.visible)
 assert.deepEqual(game.nearest(60,0),{index:1,x:100,z:0,distance:40})
 // Walking onto a ball takes it once and the nose moves on to the next.
 assert.equal(game.tick(2,{x:0,z:1},1.5,take),Math.hypot(100,1))
 assert.deepEqual(taken,[0]);assert(!game.items[0].g.visible)
 game.tick(3,{x:0,z:1},1.5,take)
 assert.deepEqual(taken,[0])
 assert.equal(game.nearest(0,0).index,1)
 // A car reaches further than paws.
 game.tick(4,{x:102.4,z:0},2.6,take)
 assert.deepEqual(taken,[0,1])
 game.tick(5,{x:0,z:300},1.5,take)
 assert.equal(game.nearest(0,0),null)
 assert.equal(game.tick(6,{x:0,z:0},1.5,take),Infinity)
 assert.equal(nearest(spots,()=>false,90,10).index,1)
 console.log('Hidden balls, pickup reach and the nearest-ball nose passed')
}
{
 for(const [kind,lines] of Object.entries(wires)){
  assert(lines.length>=2,kind)
  for(const line of lines){
   const text=fill(line,{stars:3,place:'Rose Lane',name:'Skittles',fares:4,total:300,metres:31,count:5})
   assert(!/[{}]/.test(text)&&text.length<=72,text)
  }
 }
 assert.equal(fill('{who} in {place}',{place:'Docks'}),'the Bay in Docks')
 const desk=newsroom({random:seeded(),gap:40,delay:7})
 assert.equal(desk.report('nonsense'),false)
 assert.equal(desk.tick(1),null)
 assert(desk.report('escape',{stars:2,place:'Docks'}))
 // A bulletin waits for its delay and for the screen to be free.
 for(let t=0;t<6.9;t+=.1)assert.equal(desk.tick(.1),null)
 assert.equal(desk.tick(.2,true),null)
 const first=desk.tick(.1)
 assert.match(first,/Docks|distracted/);assert.deepEqual(desk.log,[first])
 // The next one respects the quiet gap, and a newer report of a kind replaces the older.
 desk.report('wrecks',{count:3,place:'Pier'});desk.report('wrecks',{count:6,place:'Pier'})
 assert.equal(desk.waiting,1)
 let second=null,waited=0
 while(!second&&waited<80){second=desk.tick(.5);waited+=.5}
 assert(waited>=39&&waited<=41,String(waited));assert.match(second,/6 vehicles/)
 assert.deepEqual(desk.log,[second,first])
 // Wordings rotate rather than repeat back to back.
 const seen=new Set()
 const press=newsroom({random:()=>0,gap:0,delay:0})
 for(let i=0;i<4;i++){press.report('respray');seen.add(press.tick(1))}
 assert.equal(seen.size,2)
 // Only the freshest stories are kept.
 const busy=newsroom({random:seeded(3),gap:0,delay:0,keep:5})
 for(const kind of ['job','stunt','fares','bribe'])busy.report(kind,{name:'x'})
 assert.equal(busy.waiting,3)
 for(let i=0;i<9;i++){busy.report(['job','vet','balls'][i%3],{});busy.tick(1)}
 assert.equal(busy.log.length,5)
 console.log('Bay News wording, timing and backlog passed')
}
{
 assert.deepEqual(dial.slice(0,4),['Muted','Sound','Radio 88','East FM'])
 assert.equal(dial.length,stations.length+2);assert.equal(new Set(dial).size,dial.length)
 for(const s of stations)assert(s.name&&s.blurb.length<=36,s.name)
 for(const s of stations.slice(2)){
  const steps=s.steps||16,loop=steps*s.roots.length*s.lead.length
  let notes=0
  for(let beat=0;beat<loop;beat++){
   const step=sequence(s,beat)
   assert(step.length<=9,s.name)
   for(const [hz,seconds,volume,wave,drop] of step){
    notes++
    assert(hz>=40&&hz<=7000&&seconds>0&&seconds<4&&volume>0&&volume<=.2&&drop>0,s.name+' '+hz)
    assert(['sine','triangle','square','sawtooth'].includes(wave))
   }
  }
  assert(notes>steps*4,s.name)
  // The tune loops cleanly.
  assert.deepEqual(sequence(s,3),sequence(s,3+loop))
  for(const list of [s.kick,s.snare,s.hat,s.bass.map(b=>b[0]),...s.lead.map(bar=>bar.map(b=>b[0]))])assert(list.every(n=>n>=0&&n<steps),s.name)
  assert(s.step>=.09&&s.step<=.25)
 }
 console.log('Radio dial and station patterns passed')
}
