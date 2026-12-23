import { element, listeners } from './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import { state } from '../dist/engine/state.js'
import { gear, extras, recipes } from '../dist/data/items.js'
import { build, strength, elementalDamage } from '../dist/data/elements.js'
import { rebuild, stats, weapon } from '../dist/inventory/equipment.js'
import { bulkEligible, dismantle } from '../dist/inventory/salvage.js'
import { inscribe } from '../dist/inventory/runes.js'
import { checkSave, fresh } from '../dist/saves/schema.js'
import { loadState } from '../dist/saves/slots.js'
import { inspectGear } from '../dist/ui/gear.js'
import { choose } from '../dist/ui/menus.js'
import { move } from '../dist/combat/actions.js'
import { previewHit } from '../dist/combat/damage.js'

const click=action=>{
  assert.ok(element('body').innerHTML.includes('data-action="'+action+'"'),action)
  listeners.click({target:{closest:()=>({dataset:{action}})}})
}
assert.deepEqual([-1,0,1,2,3].map(n=>elementalDamage(20,n)),[14,20,25,28,32])
const p=state.player=fresh()
p.relics=extras.slice(0,2).map(a=>a.slice())
p.owned=[0,1,recipes,recipes+1]
p.wear.splice(0,5,0,1,-1,recipes,recipes+1)
p.shards=[1,3,0,0,0,0]
p.upgrades[0]=2
rebuild()
const blade=weapon(0),before=stats()
assert.equal(inscribe(state,0,2),false)
assert.equal(inscribe(state,5,1),false)
inspectGear(0)
click('tuneGear(0,1)')
assert.equal(p.shards[1],2)
assert.equal(inscribe(state,0,1),false)
assert.deepEqual(weapon(0),blade)
assert.equal(stats()[1],before[1]+3)
assert.equal(inscribe(state,0,0),true)
assert.equal(p.shards[0],1)
assert.equal(inscribe(state,1,0),true)
assert.equal(strength(0,p.wear,gear,p.runes),3)
assert.equal(stats()[5],before[5]+8)
assert.equal(inscribe(state,recipes,1),true)
assert.equal(inscribe(state,recipes+1,1),true)
assert.deepEqual(build(p.wear,gear,p.runes).totals,[1,3,0,0,0,0,0])
assert.equal(p.shards[1],0)
choose()
click('choose(false,0)')
assert.match(element('body').innerHTML,/Fire.*40%/)
click('begin(0,false,0)')
assert.equal(inscribe(state,1,1),false)
const data=JSON.parse(state.lastRaw)
for(const runes of [null,[],{1:9},{1:1},{1:false},{'01':0},{5:0}])
  assert.throws(()=>checkSave({...data,runes,run:null}))
loadState(checkSave(data),'reload')
assert.equal(state.run.element,0)
assert.deepEqual(state.player.runes,p.runes)
assert.throws(()=>checkSave({...data,run:{...data.run,element:2}}))
Math.random=()=>0.99
Object.assign(state.run,{mob:9,life:50,max:50})
const hit=previewHit()
move(1)
assert.equal(state.run.lastDamage,hit)
assert.ok(state.combatLog.some(e=>e.id==='Weakness'))
state.run=null
const player=state.player
player.wear[3]=-1
assert.equal(bulkEligible(player,recipes),false)
assert.equal(dismantle(player,[recipes]),null)
assert.ok(dismantle(player,[recipes],false))
assert.equal(player.runes[recipes],undefined)
checkSave({...player,run:null})
