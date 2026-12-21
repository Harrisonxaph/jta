// Cheat words are entered on the phone, so they never clash with driving keys.
export const codes=[
 {word:'TREATS',name:'Treat jar',desc:'$5,000 in used notes'},
 {word:'GOODBOY',name:'Good boy',desc:'Clears every wanted star'},
 {word:'BADDOG',name:'Bad dog',desc:'Adds two wanted stars'},
 {word:'FETCH',name:'Fetch',desc:'Every weapon with full ammo'},
 {word:'VET',name:'House call',desc:'Full health and armour, plus a repaired ride'},
 {word:'WALKIES',name:'Walkies',desc:'Delivers the next special ride'},
 {word:'ZOOMIES',name:'Zoomies',desc:'Faster on foot and on wheels',toggle:true},
 {word:'MOONBONE',name:'Moon bone',desc:'Long, floaty jumps',toggle:true},
 {word:'BIGHEAD',name:'Big head',desc:'One very large head',toggle:true},
 {word:'THUNDER',name:'Thunder',desc:'Cycles the weather'},
 {word:'MIDNIGHT',name:'Midnight',desc:'Cycles the time of day'},
 {word:'SQUIRREL',name:'Squirrel!',desc:'Everyone nearby runs for it'}
]
export const rides=['Spectre','Bigfoot','Sting','Mirage','Interceptor','Mammoth']
export function lookup(text){
 const word=String(text??'').toUpperCase().replace(/[^A-Z]/g,'')
 return codes.find(code=>code.word===word)||null
}
// Tracks which words a player has found and which toggles are on.
export function cheatBook(saved=[]){
 const known=codes.filter(code=>Array.isArray(saved)&&saved.includes(code.word)).map(code=>code.word)
 const active=new Set()
 let ride=0
 return {
  known,
  enter(text){
   const code=lookup(text)
   if(!code)return null
   const fresh=!known.includes(code.word)
   if(fresh)known.push(code.word)
   let on
   if(code.toggle){
    on=!active.has(code.word)
    if(on)active.add(code.word);else active.delete(code.word)
   }
   return {code,fresh,on,ride:code.word==='WALKIES'?rides[ride++%rides.length]:undefined}
  },
  on:word=>active.has(word)
 }
}
