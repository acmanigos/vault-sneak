import {element,listeners} from './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import {state} from '../dist/engine/state.js'
import {begin,home} from '../dist/engine/dungeon.js'
import {checkSave} from '../dist/saves/schema.js'
import {switchSave} from '../dist/saves/slots.js'
import {gear,legends,recipes} from '../dist/data/items.js'
import {power} from '../dist/inventory/loot.js'
import {stats,weapon,rebuild,salvage,equip} from '../dist/inventory/equipment.js'
import {forgeRoll,forgeChoice} from '../dist/ui/reforge.js'
import {inspectGear} from '../dist/ui/gear.js'
import {rollForge,resolveForge,validForge} from '../dist/inventory/reforge.js'
import {render} from '../dist/ui/screen.js'

const click=action=>{
  assert(element('body').innerHTML.includes('data-action="'+action+'"'),action)
  listeners.click({target:{closest:()=>({dataset:{action}})}})
}
Math.random=()=>0
const p=state.player
p.owned=[0,recipes,recipes+1]
p.gold=200
p.upgrades[0]=5
p.wear[0]=0
p.relics=legends.slice(0,2).map(([name,slot,,stats])=>[name,slot,4,0,0,...stats])
rebuild()
render()
const original=weapon(0),base=stats()
forgeRoll(0,-1)
assert.equal(p.gold,200)
assert.equal(p.forges,undefined)
globalThis.confirm=()=>true
salvage(recipes)
assert.equal(p.dust,3)
assert.equal(p.stash[4],1)
inspectGear(0)
click('forgeView(0)')
click('forgeRoll(0,-1)')
assert.match(element('body').innerHTML,/Keep original/)
assert.deepEqual(weapon(0),original)
assert.deepEqual(stats(),base)
assert.equal(state.player.dust,2)
assert.equal(state.player.gold,190)
forgeRoll(0,-1)
assert.equal(state.player.gold,190)
const saved=checkSave(JSON.parse(state.lastRaw))
switchSave(2)
assert.equal(state.player.forges,undefined)
switchSave(1)
assert.deepEqual(state.player.forges,saved.forges)
inspectGear(0)
click('forgeView(0)')
click('forgeChoice(0,true)')
assert.equal(weapon(0)[0],'Iron dagger +5')
assert.equal(stats()[5],base[5]+1)
assert.equal(stats()[2],base[2]+1)
const accepted=weapon(0)
click('forgeView(0)')
click('forgeView(0,0)')
click('forgeRoll(0,0)')
assert.match(element('body').innerHTML,/Locked/)
assert.equal(state.player.dust,0)
assert.equal(state.player.gold,180)
assert.equal(state.player.forges[0].count,2)
checkSave(JSON.parse(state.lastRaw))
click('forgeChoice(0,false)')
assert.deepEqual(weapon(0),accepted)
assert.equal(state.player.gold,180)
assert.deepEqual(gear[0].slice(5),[2,0,0,0,0,0,0])
state.player.dust=5
begin(0)
forgeRoll(0,-1)
assert.equal(state.player.dust,5)
home(false)
const id=recipes+1
forgeRoll(id,-1)
salvage(id)
assert(state.player.owned.includes(id))
forgeChoice(id,true)
equip(id)
assert.equal(power('revive').value,.3)
equip(id)
salvage(id)
assert.equal(state.player.forges[id],undefined)
checkSave(JSON.parse(state.lastRaw))
for(const patch of [{dust:-1},{forges:{0:{count:1,current:[[5,99],[3,1]]}}},
  {forges:{0:{count:1,offer:[[5,1],[3,1]],lock:0}}},{forges:{3:{count:1}}}]){
  assert.throws(()=>checkSave({...saved,...patch}))
}
const prior=state.player
localStorage.setItem(state.key,'changed')
forgeRoll(0,-1)
assert.equal(state.player,prior)
assert.equal(state.player.forges[0].count,2)
for(let tier=0;tier<6;tier++){
  const character={gold:5000,dust:500}
  for(let n=0;n<100;n++){
    const lock=n%3-1
    assert(rollForge(character,0,tier,lock))
    assert(validForge(character.forges[0],tier))
    assert(resolveForge(character,0,true))
    assert.equal(character.forges[0].current.length,2)
  }
}
