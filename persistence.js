// Keep only the newest snapshot per key while Safari storage is unavailable.
export function resilientStore(storage,notice){
 const pending=new Map()
 function write(key,value){
  try{storage().setItem(key,value);pending.delete(key)}
  catch{pending.set(key,value)}
 }
 return {
  getItem(key){return pending.has(key)?pending.get(key):storage().getItem(key)},
  setItem(key,value){
   const before=pending.size
   write(key,value)
   if(!!before!==!!pending.size)notice(!!pending.size)
  },
  retry(){
   if(!pending.size)return
   for(const [key,value] of pending)write(key,value)
   if(!pending.size)notice(false)
  }
 }
}
export const saves=resilientStore(()=>globalThis.localStorage,failed=>{
 if(typeof document==='undefined'||!document.body)return
 let warning=document.getElementById('save-warning')
 if(!warning){
  warning=document.createElement('div')
  warning.id='save-warning'
  warning.setAttribute('role','status')
  warning.textContent='Progress unsaved · Check storage · Retrying'
  document.body.append(warning)
 }
 warning.hidden=!failed
})
