import { element, listeners } from './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import { state } from '../dist/engine/state.js'
import { elements, strength, matchup, elementalDamage } from '../dist/data/elements.js'
import { monsters, buildWorld } from '../dist/data/world.js'
import { extras, recipes } from '../dist/data/items.js'
import { move } from '../dist/combat/actions.js'
import { begin, next } from '../dist/engine/dungeon.js'
import { startBattle } from '../dist/combat/battle.js'
import { checkSave, fresh } from '../dist/saves/schema.js'
import { loadState } from '../dist/saves/slots.js'
import { rebuild } from '../dist/inventory/equipment.js'
import { journal } from '../dist/ui/menus.js'

for (const m of monsters) {
  assert.equal(matchup(m,elements.indexOf(m.weak),2),2)
  assert.equal(matchup(m,elements.indexOf(m.resist),2),-1)
  assert.equal(matchup(m,-1,0),0)
}
for(const weak of ['invalid',monsters[0].resist])
  assert.throws(()=>buildWorld([{...monsters[0],weak},...monsters.slice(1)]))
assert.equal(elementalDamage(1,-1),1)
assert.equal(elementalDamage(0,2),0)
assert.equal(strength(0,[0,1,2],[[0,0,0],[0,1,0],[0,2,0]]),2)
const click=(id,action)=>{
  assert.ok(element(id).innerHTML.includes('data-action="'+action+'"'),action)
  listeners.click({target:{closest:()=>({dataset:{action}})}})
}
Math.random=()=>0.9
const p=state.player
p.hero=4
p.relics=[extras.find(a=>a[0]==='Ash helm').slice()]
p.owned=[0,recipes]
p.wear[0]=0
p.wear[3]=recipes
rebuild()
begin(0,true,1)
assert.equal(state.run,null)
begin(0,false,1)
assert.equal(state.run,null)
click('play','choose()')
click('body','choose(true)')
assert.match(element('body').innerHTML,/Fire \+40%/)
click('body','choose(true,0)')
assert.match(element('body').innerHTML,/Weak to Fire/)
click('body','begin(0,true,0)')
assert.equal(state.run.element,0)
const data=JSON.parse(state.lastRaw)
for(const invalid of [1,-1,99,false,0.5]){
  const copy=structuredClone(data)
  copy.run.element=invalid
  assert.throws(()=>checkSave(copy))
}
loadState(checkSave(data),'reload')
assert.equal(state.run.element,0)
Object.assign(state.run,{mob:9,life:50,max:50})
move(1,0)
assert.equal(state.run.lastDamage,11) // Rogue double attack (4 x 2) + 40% once.
assert(state.combatLog.some(event=>event.id==='Weakness' && event.amount===3))
state.run.clear=true
next(false)
assert.equal(state.run.element,0)
Object.assign(state.run,{mob:6,life:50,max:50})
state.player.seen.push(6)
journal()
assert.match(element('body').innerHTML,/Resists Fire/)
element('closeBtn').onclick()
startBattle()
assert.equal(state.run.lastDamage,3)
assert.match(element('panel').innerHTML,/Fire -30%/)
assert(state.combatLog.some(event=>event.id==='Resistance' && event.amount===-1))
state.duel=null
state.run=null
state.player=fresh()
begin(0)
assert.throws(()=>checkSave({...state.player,run:{...state.run,element:0}}))
