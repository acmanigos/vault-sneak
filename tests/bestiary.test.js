import {element,listeners} from './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import {state} from '../dist/engine/state.js'
import {fresh,checkSave} from '../dist/saves/schema.js'
import {loadState} from '../dist/saves/slots.js'
import {routes,byId} from '../dist/data/world.js'
import {journal} from '../dist/ui/menus.js'
import {bossRelics} from '../dist/data/relics.js'
import {statRow} from '../dist/data/items.js'
import {rebuild} from '../dist/inventory/equipment.js'

const body=()=>element('body').innerHTML
function click(place,action){
  assert(element(place).innerHTML.includes('data-action="'+action+'"'))
  listeners.click({target:{closest:()=>({dataset:{action}})}})
}
click('play','journal()')
assert.equal((body().match(/class="beast[ "]/g)??[]).length,6)
assert(!body().includes('Elder Treant'))
assert.match(body(),/data-mask="1"/)
const old={...fresh(),kills:48,seen:[0,7,9]}
loadState(checkSave(structuredClone(old)),'legacy')
journal(0,0)
assert.match(body(),/Moss Golem/)
assert.match(body(),/Sighted/)
assert.match(body(),/0 kills/)
assert.equal(state.player.kills,48)
assert.equal(state.player.mastery,undefined)
const p=state.player
p.mastery={}
p.seen=routes.flat()
p.kills=p.seen.length*100
for(const id of p.seen)p.mastery[id]={kills:100}
const snapshot=structuredClone(p)
for(const id of p.seen){
  const m=byId.get(id)
  journal(m.area,id)
  assert(body().includes(m.name)&&body().includes(m.skill.name))
  assert(body().includes('Weak to '+m.weak)&&body().includes('Resists '+m.resist))
  click('body','journal('+m.area+','+id+',1)')
  assert.match(body(),/Materials per roll/)
  if(m.boss)assert(body().includes(bossRelics.find(b=>b.boss===id).name))
  click('body','journal('+m.area+','+id+',2)')
  assert(body().includes(m.boss?'Sovereign crown':'Hunter crest'))
  assert.match(body(),/data-mask="0"/)
}
assert.deepEqual(p,snapshot)
p.hunts={20:{collected:false,misses:3}}
journal(4,20,1)
assert.match(body(),/Relic<\/th><td>100%/)
const item=bossRelics.find(b=>b.boss===20)
p.relics.push([item.name,item.slot,4,0,0,...statRow(item.stats)])
p.owned.push(6)
rebuild()
journal(4,20,1)
assert.match(body(),/duplicate drops paused/)
assert.match(body(),/Relic<\/th><td>—/)
