import {element,listeners} from './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import {state} from '../dist/engine/state.js'
import {render} from '../dist/ui/screen.js'
import {legends,recipes} from '../dist/data/items.js'
import {rebuild} from '../dist/inventory/equipment.js'

const panel=()=>element('panel').innerHTML
function click(command){
  assert(panel().includes('data-action="'+command+'"'),command)
  listeners.click({target:{closest:()=>({dataset:{action:command}})}})
}
const p=state.player
assert(!element('play').innerHTML.includes('Craft gear'))
assert.match(element('play').innerHTML,/60% when ready/)
click('switchTab(2)')
assert.match(panel(),/craft\(0\)/)
click('pickRecipe(0,3)')
assert.match(panel(),/Star glass 0\/1/)
assert.match(panel(),/data-action="craft\(3\)" disabled/)
click('recipeGroup(3)')
assert.match(panel(),/pickRecipe\(3,0\)/)
assert(!panel().includes('pickRecipe(3,3)'))
click('craft(0)')
click('switchTab(2)')
click('recipeGroup(0)')
click('pickRecipe(0,0)')
assert.match(panel(),/inspectGear\(0\)/)
p.gold=150
p.stash.fill(5)
p.shards=[2,3,4,5,6,7]
p.dust=34
click('switchTab(1)')
assert.match(panel(),/Shadow<b>7/)
assert.match(panel(),/FORGE DUST.*34/)
click('selectMaterial(2)')
assert.match(panel(),/Jade cutter/)
click('trade(2)')
assert.equal(p.stash[2],4)
assert.equal(p.gold,168)
click('switchTab(2)')
click('recipeGroup(1)')
assert.match(panel(),/Silk cloak/)
click('recipeGroup(2)')
assert.match(panel(),/Jade ring/)
click('recipeGroup(0)')
click('pickRecipe(0,12)')
click('forgeExtra(6)')
assert.equal(p.relics[0][0],'Jade cutter')
const [name,slot,,stats]=legends[4]
p.relics.push([name,slot,4,0,0,...stats])
p.owned.push(recipes+1)
p.wear[slot]=recipes+1
rebuild()
render()
assert.match(element('play').innerHTML,/80% when ready/)
p.trees[p.hero].bar=[]
render()
assert.match(element('play').innerHTML,/Basic attacks/)
