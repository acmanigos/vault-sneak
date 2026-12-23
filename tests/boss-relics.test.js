import {element} from './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import {bossRelics,relicOf} from '../dist/data/relics.js'
import {byId,monsters} from '../dist/data/world.js'
import {state} from '../dist/engine/state.js'
import {checkSave,fresh} from '../dist/saves/schema.js'
import {begin,home,next,resolveRoom} from '../dist/engine/dungeon.js'
import {legendBook} from '../dist/ui/menus.js'
import {ownedRelic,named,power,relicRemaining} from '../dist/inventory/loot.js'
import {equip,rebuild,salvage} from '../dist/inventory/equipment.js'
import {damage} from '../dist/combat/damage.js'
import {move} from '../dist/combat/actions.js'

function reset(){
  state.player=fresh()
  state.player.clears=[0,1,2,3,4,5,6]
  rebuild()
}
function encounter(item,roll,path=0,kill=true,tactical=false){
  Math.random=()=>roll
  begin(byId.get(item.boss).area,tactical)
  const r=state.run
  r.clear=true
  next()
  r.clear=true
  next(path>0,path===2)
  assert.equal(r.mob,item.boss)
  if(kill)r.life=0
  else r.success=2
  r.left=0
  resolveRoom()
  resolveRoom()
  assert.equal(r.finds.filter(row=>!relicOf(row)).length,1)
  checkSave(structuredClone({...state.player,run:r}))
  return r.finds.find(relicOf)
}
assert.deepEqual(new Set(bossRelics.map(i=>i.boss)),new Set(monsters.filter(m=>m.boss).map(m=>m.id)))
for(const item of bossRelics){
  reset()
  assert.equal(encounter(item,0,0,false),undefined)
  home(true)
  assert.equal(state.player.hunts,undefined)
  assert.equal(encounter(item,.25),undefined)
  home(false)
  assert.equal(relicRemaining(item),4)
  for(let n=3;n>0;n--){
    assert.equal(encounter(item,.99),undefined)
    home(true)
    assert.equal(relicRemaining(item),n)
  }
  assert.equal(relicOf(encounter(item,.99)),item)
  assert(element('body').innerHTML.includes(item.name))
  home(true)
  checkSave(JSON.parse(state.lastRaw))
  assert.equal(state.player.hunts[item.boss].collected,true)
  assert.equal(encounter(item,0),undefined)
  home(true)
  globalThis.confirm=()=>true
  salvage(ownedRelic(item))
  assert.equal(ownedRelic(item),undefined)
  assert.equal(relicOf(encounter(item,.39,1,true,true)),item)
  home(true)
  assert.equal(relicRemaining(item),4)
}
for(const [path,threshold] of [[0,.25],[1,.40],[2,.60]]){
  for(const roll of [threshold-.001,threshold]){
    reset()
    assert.equal(!!encounter(bossRelics[4],roll,path),roll<threshold)
    home(true)
  }
}
reset()
for(const item of bossRelics){
  assert.equal(relicOf(encounter(item,0)),item)
  assert.equal(named(state.run.finds[1]),-1)
  if(item===bossRelics[0])assert(named(state.run.finds[0])>=0)
  home(true)
  const key=Object.keys(item.effects)[0]
  assert.equal(power(key),undefined)
  equip(ownedRelic(item))
  assert.equal(power(key).value,item.effects[key])
}
legendBook()
for(const item of bossRelics)assert(element('body').innerHTML.includes(item.name))
Math.random=()=>.99
begin(4)
const r=state.run
assert.equal(r.potions,1)
assert.equal(r.stones,4) // Spellthief already starts with three.
r.hp=1
r.clear=true
next()
assert.equal(r.hp,5)
const blocks=r.blocks
r.clear=true
next(true,true)
assert.equal(r.blocks,blocks+1)
const before=r.life,base=damage()
move(1)
assert.equal(before-r.life,base+1)
home(false)
assert.throws(()=>checkSave({...fresh(),hunts:{99:{collected:true,misses:1}}}))
assert.throws(()=>checkSave({...fresh(),hunts:{9:{collected:true,misses:-1}}}))
