import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {ledger,format,progress,sheet} from './record.js'
import {codes,rides,lookup,cheatBook} from './cheats.js'
import {washes,palette,quote,booth,nextPaint} from './respray.js'
import {fanfare} from './fanfare.js'
import {police} from './police.js'
import {models} from './fleet.js'

// A fake store keeps the ledger test independent of a browser.
function store(initial={}){
 const data={...initial}
 return {data,getItem:key=>data[key]??null,setItem(key,value){data[key]=String(value)}}
}
{
 const disk=store(),book=ledger(disk)
 book.add('driven',1234.56);book.add('driven',10);book.add('driven',-5);book.add('driven',NaN)
 assert.equal(book.get('driven'),1244.56)
 assert(book.peak('topSpeed',88));assert(!book.peak('topSpeed',60))
 assert.equal(book.get('topSpeed'),88)
 assert(book.mark('places','Ocean Drive'));assert(!book.mark('places','Ocean Drive'))
 assert(book.mark('places','Neon Strip'))
 assert.equal(book.count('places'),2);assert(book.has('places','Neon Strip'));assert(!book.has('ramps',0))
 // Nothing reaches the store until five seconds have been played.
 book.tick(4.9);assert.equal(disk.data['bay-stats'],undefined)
 book.tick(.2)
 const saved=JSON.parse(disk.data['bay-stats'])
 assert.equal(saved.driven,1244.6);assert.deepEqual(saved.sets.places,['Ocean Drive','Neon Strip'])
 const again=ledger(disk)
 assert.equal(again.get('driven'),1244.6);assert.equal(again.count('places'),2);assert(again.get('playtime')>=5)
 // Damaged saves start clean rather than throwing.
 for(const bad of ['{','null','[]','{"sets":7,"driven":"far"}']){
  const fresh=ledger(store({'bay-stats':bad}))
  assert.equal(fresh.get('driven'),0);assert.equal(fresh.count('places'),0)
  assert(fresh.mark('places','Pier'))
 }
 const mended=store({'bay-stats':'[]'}),first=ledger(mended)
 first.add('jumps');first.mark('ramps',2);first.save()
 assert.equal(ledger(mended).get('jumps'),1);assert(ledger(mended).has('ramps',2))
 assert.equal(ledger(null).get('driven'),0)
 const keys=sheet.filter(row=>row.length>1).map(row=>row[0])
 assert.equal(new Set(keys).size,keys.length)
 assert.equal(format('driven',2500,'km'),'2.50 km');assert.equal(format('driven',25000,'km'),'25.0 km')
 assert.equal(format('playtime',59,'h'),'0 min');assert.equal(format('playtime',3725,'h'),'1 h 2 min')
 assert.equal(format('earned',12345.4,'$'),'$12,345');assert.equal(format('stars',0,'★'),'None');assert.equal(format('stars',9,'★'),'★★★★★')
 assert.equal(format('jump',31.6,'m'),'32 m');assert.equal(format('jumps',4),'4')
 assert.equal(progress([]).percent,0)
 assert.equal(progress([['A',0,10,50],['B',0,4,50]]).percent,0)
 assert.equal(progress([['A',10,10,50],['B',2,4,50]]).percent,75)
 // A single missing item keeps the total at 99.
 assert.equal(progress([['A',999,1000,1],['B',5,5,999]]).percent,99)
 assert.equal(progress([['A',12,10,40],['B',4,4,60]]).percent,100)
 assert.deepEqual(progress([['A',12,10,40],['Empty',0,0,10]]).rows,[{label:'A',done:10,total:10,percent:100}])
 console.log('Stat ledger persistence, formatting and completion passed')
}
{
 assert.equal(new Set(codes.map(c=>c.word)).size,codes.length)
 for(const code of codes){assert.match(code.word,/^[A-Z]{3,9}$/);assert(code.name&&code.desc)}
 for(const name of rides)assert(models.some(m=>m.name===name),name)
 assert.equal(lookup(' good boy! ').word,'GOODBOY');assert.equal(lookup('treats').word,'TREATS')
 assert.equal(lookup('treat'),null);assert.equal(lookup(''),null);assert.equal(lookup(null),null)
 const book=cheatBook(['TREATS','NOPE',7])
 assert.deepEqual(book.known,['TREATS'])
 assert.equal(book.enter('nothing'),null)
 assert.equal(book.enter('TREATS').fresh,false)
 const first=book.enter('zoomies')
 assert(first.fresh&&first.on&&book.on('ZOOMIES'))
 const second=book.enter('ZOOMIES')
 assert(!second.fresh&&second.on===false&&!book.on('ZOOMIES'))
 assert.equal(book.enter('vet').on,undefined)
 const delivered=rides.map(()=>book.enter('walkies').ride)
 assert.deepEqual(delivered,rides)
 assert.equal(book.enter('walkies').ride,rides[0])
 assert.deepEqual(book.known,['TREATS','ZOOMIES','VET','WALKIES'])
 assert.deepEqual(cheatBook('TREATS').known,[])
 console.log('Cheat words, toggles and special deliveries passed')
}
{
 assert.equal(quote(0),40);assert.equal(quote(0,30),90);assert.equal(quote(1),300);assert.equal(quote(5,80),900)
 for(const color of palette)for(const pick of [0,.5,.999,1])assert.notEqual(nextPaint(color,pick),color)
 assert(palette.includes(nextPaint(0x123456,.3)))
 for(const [x,z,axis] of washes){
  // Every gantry sits on a road centre line and clear of its junctions.
  const along=axis?x:z,across=axis?z:x
  assert.equal(across%50,0);assert(Math.abs(along%50)===25||Math.abs(along%50)===0,x+','+z)
 }
 for(const fps of [15,30,60,120]){
  const desk=booth(),dt=1/fps,base={inside:true,speed:0,level:0,seen:false,cash:500,damage:0}
  assert.equal(desk.step(dt,{...base,inside:false}),null)
  assert.match(desk.step(dt,{...base,speed:9}).hint,/Stop/)
  assert.equal(desk.step(dt,{...base,level:2,seen:true}).hint,'Police are watching')
  assert.equal(desk.step(dt,{...base,level:2,cash:449}).hint,'Respray costs $450')
  // Leaving the ring part-way through starts the cycle again.
  for(let i=0;i<fps;i++)assert(desk.step(dt,{...base,level:2}).working)
  desk.step(dt,{...base,inside:false})
  let result,frames=0
  do{result=desk.step(dt,{...base,level:2});frames++}while(result.working)
  assert.deepEqual(result,{paid:450,cleared:2})
  assert(Math.abs(frames*dt-1.6)<=dt+1e-9)
  // The booth rests before it takes the same car again.
  assert.equal(desk.step(dt,base).hint,'')
  for(let t=0;t<12;t+=dt)desk.step(dt,{...base,inside:false})
  do result=desk.step(dt,{...base,damage:40});while(result.working)
  assert.deepEqual(result,{paid:90,cleared:0})
 }
 console.log('Respray pricing, paint choice and booth timing passed')
}
{
 const inert=fanfare(()=>null)
 inert.show('passed','JOB DONE');inert.card('Ocean Drive');inert.tick(1)
 assert.equal(inert.busy,false)
 const S=new Group(),car=new Group(),hud={}
 const patrol=police({S,car,box(){},sign(){},blocked:()=>false,$:()=>hud})
 const player=new Vector3()
 assert.equal(patrol.bribe(),false)
 for(let i=0;i<3;i++)patrol.report()
 patrol.update(.016,player,true,0)
 assert.equal(hud.textContent.slice(0,5),'★★★☆☆')
 assert.equal(patrol.seen,false)
 for(let i=0;i<240&&!patrol.seen;i++)patrol.update(1/60,player,true,0)
 assert(patrol.seen)
 assert(patrol.bribe());assert.equal(patrol.level,2)
 patrol.update(.016,player,true,0)
 assert.equal(hud.textContent.slice(0,5),'★★☆☆☆')
 assert.equal(S.children.filter(o=>o.name==='cruiser'&&o.visible).length<=2,true)
 assert(patrol.bribe());assert(patrol.bribe())
 assert.equal(patrol.level,0);assert.equal(hud.textContent,'ESCAPED');assert.equal(patrol.seen,false)
 assert.equal(patrol.bribe(),false)
 console.log('Star outline, police sight and bribes passed')
}
