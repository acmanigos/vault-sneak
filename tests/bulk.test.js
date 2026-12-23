import {element} from './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import {dispatch} from '../dist/ui/events.js'
import {render} from '../dist/ui/screen.js'
import {state} from '../dist/engine/state.js'
import {checkSave} from '../dist/saves/schema.js'
import {rebuild} from '../dist/inventory/equipment.js'
import {dismantle} from '../dist/inventory/salvage.js'
import {recipes} from '../dist/data/items.js'

const p=state.player
p.relics=[1,2,3,4,5,0,0,0,0].map((tier,i)=>['Item '+i,i===2?5:0,tier,0,i===8?20:0,1,0,0,0,0,0,0])
p.owned=[0,...p.relics.map((_,i)=>recipes+i)]
p.wear[0]=11
p.upgrades[12]=1
p.forges={13:{count:1,current:[[5,1],[2,1]]}}
rebuild()
render()
for(const id of [0,6,9,10,11,12,13,14,100]){
  assert.equal(dismantle(p,[6,id]),null)
  assert.equal(p.owned.length,10)
  assert.equal(p.dust,undefined)
}
const panel=()=>element('panel').innerHTML
dispatch('selectPack()')
assert.match(panel(),/pickGear\(6\)/)
dispatch('pickGear(6)')
assert.match(element('pack').innerHTML,/aria-pressed="true"/)
dispatch('pickGear(6)')
assert.equal(element('reviewPack').disabled,true)
dispatch('pickGear(-1)')
assert.equal(element('pickCount').textContent,'3 selected')
dispatch('pickGear(-2)')
assert.equal(element('pickCount').textContent,'0 selected')
dispatch('selectPack()')
assert.match(panel(),/inspectGear\(6\)/)
state.filterSlot=0
render()
dispatch('selectPack()')
dispatch('pickGear(-1)')
assert.equal(element('pickCount').textContent,'2 selected')
dispatch('reviewPack()')
assert.match(element('body').innerHTML,/1 Moon silk \+ 1 Jade idol/)
assert.match(element('body').innerHTML,/3 forge dust/)
dispatch('closeDialog()')
dispatch('confirmPack()')
assert.equal(p.owned.length,10)
dispatch('reviewPack()')
dispatch('confirmPack()')
dispatch('confirmPack()')
assert.equal(p.dust,3)
assert.deepEqual(p.stash,[2,1,1,0,0,0])
assert.deepEqual(p.owned,[0,8,9,10,11,12,13,14])
assert.deepEqual(p.relics.slice(0,2),[null,null])
assert.deepEqual(checkSave(JSON.parse(state.lastRaw)).owned,p.owned)
