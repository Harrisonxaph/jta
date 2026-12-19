import {Group,Vector3} from 'three'
import {police} from './police.js'
import assert from 'node:assert/strict'
const S=new Group(),car=new Group(),hud={}
const blocked=(x,z,r)=>Math.abs(x-10)<4+r&&Math.abs(z)<12+r
const patrol=police({S,car,box(){},sign(){},blocked,$:()=>hud})
const unit=S.children[0],player=new Vector3()
patrol.report()
patrol.update(.016,player,false,0)
assert(unit.visible&&hud.textContent.includes('★'))
patrol.report()
patrol.update(.016,player,false,0)
assert(hud.textContent.includes('★★'))
player.x=21
let busted=false
for(let i=0;i<1200&&!busted;i++){
 busted=patrol.update(1/60,player,false,0)
 assert(!blocked(unit.position.x,unit.position.z,1))
}
assert(busted)
assert.equal(hud.textContent,'BUSTED!')
patrol.report()
player.x=0
patrol.update(.016,player,true,15)
player.x=-43;player.z=100
for(let i=0;i<200;i++)patrol.update(1/60,player,true,21)
assert.equal(hud.textContent,'ESCAPED')
assert(!unit.visible)
console.log('Dispatch, escalation, navigating a block, arrest and escape passed')
