import {saves} from './persistence.js'
import {shifts} from './dispatch.js'
import {strip} from './runway.js'
import {dealer,studio} from './dealer.js'
import {railStops} from './railway.js'
import {story} from './syndicate.js'
import {venues} from './interiors.js'
import {weapons} from './arsenal.js'
import {weatherOptions,outfits,accessories} from './atmosphere.js'
import {regions,sprint} from './beyond.js'
import {streetRace} from './motor.js'
import {codes,cheatBook} from './cheats.js'
import {sheet,format} from './record.js'
export function mobile({radio,news,hustles,taxi,install=()=>'',trophies,errands,stats,completion,applyCheat,crews,sagaUI,photo,surrender,patrol,boat,renderer,pack,rooms,city,$,clearInput,jobs,vehicles,arms,style,lighting,quality,recall}){
 let data={}
 try{data=JSON.parse(saves.getItem('bay-phone'))||{}}catch{}
 const owned=data.owned ??= {},storage=data.storage ??= {}
 const panel=$('mobile'),list=$('apps')
 let view='Home',elapsed=0
 const save=()=>{try{saves.setItem('bay-phone',JSON.stringify(data))}catch{}}
 const book=cheatBook(data.cheats)
 function cheat(text){
  const result=book.enter(text)
  if(!result)return 'No such word'
  data.cheats=book.known;save()
  return applyCheat(result)
 }
 function apply(){
  $('pad').classList.toggle('arrows',!!data.buttons)
  quality(data.quality||'Balanced')
 }
 function close(){panel.close();clearInput()}
 function item(icon,title,desc,fn,badge=''){
  const b=document.createElement('button')
  b.innerHTML='<i>'+icon+'</i><span>'+title+'<small>'+desc+'</small></span><b>'+badge+'</b>'
  b.onclick=fn
  list.append(b);return b
 }
 function label(s){const h=document.createElement('p');h.textContent=s;list.append(h)}
 function route(point){close();jobs.navigate(point)}
 function start(job){close();jobs.accept(job)}
 function buy(key,price,action){
  if(!owned[key]){
   if(!jobs.spend(price)){$('phoneMsg').textContent='Need $'+(price-jobs.cash)+' more';return}
   owned[key]=true
  }
  action?.();save();show(view)
 }
 function cycle(icon,title,key,values,obj=data){
  item(icon,title,obj[key]??values[0],()=>{
   obj[key]=values[(values.indexOf(obj[key]??values[0])+1)%values.length];save();apply();show(view)
  },'↻')
 }
 // The Errands tile says how the day stands: something to collect, or how many are done.
 function errandLine(){
  const rows=errands.view().rows,ready=rows.filter(r=>r.done&&!r.paid).length,paid=rows.filter(r=>r.paid).length
  return ready?ready+' to collect':paid+' of '+rows.length+' collected'
 }
 function empireScreen(){
  pack.menu({item,label,route,buy,close,show,owned,addRent:n=>data.rent=(data.rent||0)+n})
 }
 const shop=dealer({jobs,item,label,list,show,photo:studio(renderer,vehicles),$})
 panel.addEventListener('close',shop.stop)
 function show(tab){
  shop.stop()
  const scroll=view===tab?list.scrollTop:0
  view=tab
  $('phoneMsg').textContent='$'+jobs.cash+' · REP '+jobs.rep
  $('screen').textContent=tab==='Home'?'Bay Phone':tab
  $('back').hidden=tab==='Home'
  list.replaceChildren();list.className=tab==='Home'?'home':''
  if(tab==='Home'){
   const next=story.find(j=>!jobs.finished(j))
   label(next?'New lead · '+next.who+' — '+next.name:'Story complete · King of the Bay')
   if(jobs.last&&!jobs.onJob)item('↻','Retry','Restart '+jobs.last.name,()=>{
    if(patrol.wanted){$('phoneMsg').textContent='Lose police first';return}
    start(jobs.last)
   })
   for(const [glyph,title,desc] of [['♠','Dogfather','Story campaign'],['♛','Empire','Crew & heists'],['✚','Dispatch','Emergency shifts'],['M','City','Metro & news'],['☎','Contacts','Story'],['◉','Camera','Photo mode'],['➤','Map','Waypoints'],['★','Jobs','Contracts'],['⌂','Property','Homes'],['⚑','Garage','Mods & races'],['✦','Store','Gear & style'],['$','Hustles','Fares & frenzies'],['✓','Errands',errandLine()],['⇄','Taxi','Pay for a lift'],['%','Stats','Rap sheet'],['✱','Cheats','Secret words'],['☀','Settings','Play & weather'],['♫','Radio',radio.dial[radio.mode]],['◷','Time',$('sky').textContent]]){
    item(glyph,title,desc,()=>{
     if(title==='Camera'){close();photo()}
     else if(title==='Time'){$('sky').click();show('Home')}
     else if(['Jobs','Map'].includes(title)){close();$(title.toLowerCase()).click()}
     else show(title)
    })
   }
   const waiting=trophies.view().ready
   if(waiting.length)item('✪','Trophies',waiting.length+(waiting.length===1?' trophy':' trophies')+' to collect',()=>show('Stats'),'+$'+waiting.reduce((sum,t)=>sum+t.cash,0))
   label(['Rookie','Runner','Operator','Boss','Kingpin'][Math.min(4,Math.floor(jobs.rep/4))]+' · '+jobs.rep+' jobs cleared'+(jobs.rep>=4?' · Bounty active':''))
  }else if(tab==='Errands'){
   const book=errands.view(),paid=book.rows.filter(r=>r.paid).length,days=n=>n+(n===1?' day':' days')
   label('Today · '+paid+' of '+book.rows.length+' collected · New errands in '+book.wait)
   for(const r of book.rows)item(r.paid?'✓':r.done?'✪':'○',r.text,r.paid?'Collected':r.done?'Done · Tap to collect':r.progress,()=>{
    const got=errands.collect(r.id)
    show('Errands')
    $('phoneMsg').textContent=got?'Errand paid · +$'+got.cash+(got.bonus?' · Sweep +$'+got.bonus:''):r.paid?'Already collected':'Not done yet · '+r.progress
   },r.paid?'✓':'+$'+r.pay)
   label(book.swept?'All three done · Streak '+days(book.streak)+' · Back tomorrow for more':'Collect all three for a $'+book.bonus+' sweep bonus'+(book.streak?' · Streak '+days(book.streak):''))
   label('An errand counts what you do after it appears. Three new ones arrive at midnight.')
  }else if(tab==='Stats'){
   const {percent,rows}=completion()
   const rank=stats.rating(jobs.rep)
   label('Barkside Bay · '+percent+'% complete')
   label('Criminal rating · '+rank.title+' · '+rank.points+' points'+(rank.next?' · Next rank at '+rank.next:''))
   const meter=document.createElement('div')
   meter.className='meter';meter.style.setProperty('--val',percent+'%')
   list.append(meter)
   const table=(title,entries)=>{
    const box=document.createElement('dl')
    box.innerHTML='<dt>'+title+'</dt>'+entries.map(([name,value])=>'<div><span>'+name+'</span><b>'+value+'</b></div>').join('')
    list.append(box)
   }
   // Trophies waiting to be collected come first; the full cabinet follows the checklist.
   const cab=trophies.view()
   const take=id=>{
    const got=trophies.collect(id)
    show('Stats')
    if(got)$('phoneMsg').textContent=(got.taken.length===1?got.taken[0].name:got.taken.length+' trophies')+' · +$'+got.cash
   }
   label('Trophies · '+cab.won+' of '+cab.total+' collected'+(cab.ready.length?' · '+cab.ready.length+' ready':''))
   if(cab.ready.length>1)item('✪','Collect all',cab.ready.length+' trophies',()=>take(),'+$'+cab.ready.reduce((sum,t)=>sum+t.cash,0))
   for(const t of cab.ready)item('✪',t.name,t.desc,()=>take(t.id),'+$'+t.cash)
   table('Checklist',rows.map(r=>[r.label,r.done+' / '+r.total]))
   table('Trophy cabinet',cab.rows.map(r=>[r.name+' · '+r.desc,r.text]))
   let title='',entries=[]
   for(const [key,name,unit] of [...sheet,[]]){
    if(name===undefined){
     if(entries.length)table(title,entries)
     title=key;entries=[]
    }else entries.push([name,format(key,stats.get(key),unit)])
   }
  }else if(tab==='Cheats'){
   const form=document.createElement('form')
   form.innerHTML='<input id="cheatWord" aria-label="Cheat word" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" placeholder="Type a secret word"><button>Enter</button>'
   form.onsubmit=e=>{
    e.preventDefault()
    const message=cheat(form.firstChild.value)
    show(view);$('phoneMsg').textContent=message
   }
   list.append(form)
   label(book.known.length+' of '+codes.length+' words found. Tap a word you know to use it again.')
   for(const code of codes)if(book.known.includes(code.word))item('✱',code.word,code.desc,()=>{
    const message=cheat(code.word)
    show(view);$('phoneMsg').textContent=message
   },code.toggle?book.on(code.word)?'On':'Off':'↻')
   label('Cheats are counted on your rap sheet. They never block progress.')
  }else if(tab==='Radio'){
   label('Now playing · '+radio.dial[radio.mode]+(matchMedia('(any-pointer:coarse)').matches?'':' · Press N on the street to change station'))
   radio.dial.forEach((name,i)=>item(i>1?'♫':i?'♪':'×',name,radio.blurb(i),()=>{
    if(!radio.tune(i))$('phoneMsg').textContent='Sound is not available';else show(view)
   },i===radio.mode?'On air':''))
  }else if(tab==='Hustles'){
   hustles.menu({item,label,route,close})
  }else if(tab==='Taxi'){
   const why=taxi.why
   label('Bay Cabs · A driver collects you where you stand · $20 on the meter, then $5 for every 50 m')
   if(why)label(why)
   for(const r of taxi.rows())item('⇄',r.name,r.here?'You are here':Math.round(r.metres/10)*10+' m away',()=>{
    const no=taxi.ride(r.name)
    if(no)$('phoneMsg').textContent=no
    else close()
   },r.here?'':'$'+r.fare)
  }else if(tab==='Dogfather'){
   sagaUI.menu({item,label,show,close})
  }else if(tab==='Dispatch'){
   if(patrol.wanted)item('⚑','Surrender','Stop on land to go to lockup',()=>{
    if(surrender())close()
    else $('phoneMsg').textContent='Stop on land first'
   })
   label('Bring an undamaged vehicle to the first marker. Your service vehicle replaces it. Avoid wanted stars.')
   for(const j of shifts)item(j.duty==='medic'?'+':j.duty==='fire'?'♨':'★',j.name,j.brief,()=>{
    if(patrol.wanted){$('phoneMsg').textContent='Lose police first';return}
    start(j)
   },(jobs.finished(j)?'✓ ':'')+'$'+j.reward)
  }else if(tab==='Empire'){
   empireScreen()
  }else if(tab==='City'){
   label('Barkside Live · '+vehicles.period+' · '+vehicles.trafficCount+' vehicles in traffic')
   label('Emergency services · '+crews.news)
   for(const line of news.log)label('Bay News · '+line)
   if(city.location)item('!',city.type,'Last reported position',()=>route(city.location),'GPS')
   else label('No active street incidents. Look for an orange ! while exploring in free roam.')
   item('⚑','Sunset Commons','Six park blocks and a waterfront pitch',()=>route([425,125]),'GPS')
   item('≈','South Sands crossing','Drive across the sand. Floats deploy automatically. Stop and exit to swim.',()=>route([-19,16]),'GPS')
   label('Beyond the Bay · Eastport Bridge')
   for(const [name,x,z] of regions)item('➤',name,'Set destination',()=>route([x,z]),'GPS')
   label('Bay Metro · Choose a station for directions. Use the illuminated entrance in free roam, without stars. Press E or tap Board, then request your stop.')
   for(const stop of railStops)item('M',stop.name,'Pier Street line',()=>route([stop.x,stop.z-.75]),'GPS')
   sagaUI.directory({item,label,route,show})
  }else if(tab==='Contacts'){
   label('Tap to accept · Replaces your current job')
   story.forEach(j=>item(j.icon,j.who+' · '+j.name,j.area+' — '+j.brief,()=>start(j),(jobs.finished(j)?'✓ ':'')+'$'+j.reward))
   item('B','Meet Don Biscuit','Original pier contracts',()=>route([-6.5,6]))
  }else if(tab==='Property'){
   label('Set a route to visit · Income every 2 minutes of play')
   for(const v of venues){
    const [price,rent]=({bar:[2400,230],shop:[1200,110],casino:[6400,690],villa:[4200,0],hideout:[850,0]})[v.kind]||[1300,100]
    item('➤',v.name,owned[v.name]?'Owned · Visit':v.kind+' · Visit',()=>route([v.x,v.z]),'GPS')
    if(!owned[v.name])item('＋','Buy '+v.name,rent?'Earn $'+rent+' per payout':'Safehouse with private garage',()=>buy(v.name,price,()=>{data.rent=(data.rent||0)+rent}),'$'+price)
    else if(!rent){
     if(v.name==='Dock 9')label('HQ gallery · '+gallery().join(' / ')+' · Assign your favourite to the first bay')
     item('⌂','Return home','Travel to '+v.name+' on foot while clear of police',()=>{if(recall(v))close();else $('phoneMsg').textContent='Free roam on foot only'})
     item('⚑','Assign '+vehicles.model.name,'Use a car saved in Garage',()=>{
      if(!jobs.collection.includes(vehicles.model.name)){$('phoneMsg').textContent='Keep this car first';return}
      storage[v.name]=vehicles.model.name;save();show(view)
     })
     for(const [name,price] of [['Velvet lounge',350],['Arcade cabinet',475]]){
      const key=v.name+' · '+name
      item('✦',name,v.name+' optional furniture',()=>buy(key,price,()=>rooms.furnish(v,name)),owned[key]?'✓':'$'+price)
     }
     if(storage[v.name])item('↪','Recall '+storage[v.name],'Replace your current car while stationary',()=>{
      if(jobs.deliver(storage[v.name]))close();else $('phoneMsg').textContent='Stop, repair & lose police'
     })
    }
   }
  }else if(tab==='Dealer'){shop.catalogue()
  }else if(tab==='Showroom'){shop.inspect()
  }else if(tab==='Garage'){
   item('◆','Motor Mile Motors','16 models · Live auction',()=>show('Dealer'),'Browse')
   item('⚑',sprint.name,sprint.brief,()=>start(sprint),'$'+sprint.reward)
   item('⚑',streetRace.name,streetRace.brief,()=>start(streetRace),'$'+streetRace.reward)
   item('⚙','Open garage','Paint, repair, engine turbo and collection',()=>{close();jobs.toggle();document.querySelector('[data-tab="garage"]').click()})
   label(vehicles.model.name+' · '+(vehicles.rider?'Mods unavailable on bikes':'Tap to unlock or cycle'))
   if(!vehicles.rider)for(const [key,title,cost] of [['rims','Wheels',150],['spoiler','Spoiler',250],['glow','Underglow',300],...(vehicles.adjustable?[['suspension','Suspension',200]]:[])]){
    const id=vehicles.model.name+key
    item('✦',title,vehicles.mods[key],()=>buy(id,cost,()=>vehicles.mod(key)),owned[id]?'↻':'$'+cost)
   }
   label('Air & water')
   item('✈','Skylark','Runway 09 · Automatic takeoff and return',()=>route(strip),'GPS')
   item('⚓',boat.jet?'Ripple · Jet ski':'Salty · Speedboat',boat.port.name,()=>route(boat.port.walk),'GPS')
   item('↻',boat.jet?'Switch to speedboat':'Switch to jet ski','Free at your current dock',()=>{
    if(boat.active){$('phoneMsg').textContent='Dock first';return}
    boat.swap();show(view)
   })
   label('Hold Shift or N₂O while accelerating. Release to recharge. Press C for camera angles.')
  }else if(tab==='Store'){
   label('Rusty’s supply · Ammo packs')
   weapons.slice(1).forEach((w,i)=>item('＋',w.name,w.pack+' rounds'+(w.blast?' · Explosive':''),()=>{
    if(!arms.purchase(i+1,price=>jobs.spend(price))){$('phoneMsg').textContent='Ammo full or low funds';return}
    show(view);$('phoneMsg').textContent='Pack added · $'+jobs.cash
   },'$'+(w.price||125)))
   for(const [key,options,cost] of [['outfit',outfits,300],['accessory',accessories,175]]){
    label(key==='outfit'?'Outfits':'Accessories')
    options.forEach((name,i)=>item('✦',name,style[key]===name?'Wearing':'Equip',()=>buy(name,i?cost:0,()=>style[key]=name),!i||owned[name]?'✓':'$'+cost))
   }
  }else{
   if(install())label(install())
   cycle('☂','Weather','weather',weatherOptions,lighting)
   cycle('◈','Graphics','quality',['Balanced','Low','High'])
   cycle('▶','Jump camera','jumpCamera',['Standard','Cinematic'])
   cycle('✥','Stick origin','origin',['Fixed','Floating'])
   cycle('◉','Stick response','feel',['Normal','Fine','Quick'])
   cycle('◎','Look sensitivity','sensitivity',['Normal','Fast','Slow'])
   item('↔','Steering',data.buttons?'Arrow buttons':'Analogue stick',()=>{data.buttons=!data.buttons;save();apply();show(view)},'↻')
   label('P · Phone   M · Map & jobs   C · Camera   Q · Weapon wheel   T · Lock target   R · Reset')
  }
  list.scrollTop=scroll
 }
 $('back').onclick=()=>show(view==='Showroom'?'Dealer':view==='Dealer'?'Garage':'Home')
 $('hangup').onclick=close
 $('phone').onclick=()=>{clearInput();show('Home');panel.showModal()}
 for(const v of venues)for(const name of ['Velvet lounge','Arcade cabinet'])if(owned[v.name+' · '+name])rooms.furnish(v,name)
 apply()
 function gallery(){
  if(!owned['Dock 9'])return []
  const names=jobs.collection
  return [...new Set([storage['Dock 9'],...names.reverse()])].filter(name=>names.includes(name)).slice(0,2)
 }
 return {cheat:word=>book.on(word),get properties(){return venues.filter(v=>owned[v.name]).length},estate:venues.length,gallery,get stuntCam(){return data.jumpCamera==='Cinematic'},get floating(){return data.origin==='Floating'},get stickFeel(){return data.feel},get paused(){return panel.open},get sensitivity(){return {Fast:1.5,Slow:.56}[data.sensitivity]||1},
  tick(dt){if(data.rent&&(elapsed+=dt)>=120){elapsed-=120;jobs.earn(data.rent)}}}
}
