import { element } from './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import { elements } from '../dist/data/elements.js'
import { monsters } from '../dist/data/world.js'
import { economy, upgradeOffer, shardCount } from '../dist/data/progression.js'
import { state } from '../dist/engine/state.js'
import { begin, home, resolveRoom } from '../dist/engine/dungeon.js'
import { enhance, rebuild } from '../dist/inventory/equipment.js'
import { named } from '../dist/inventory/loot.js'
import { checkSave, fresh } from '../dist/saves/schema.js'
import { inspectGear } from '../dist/ui/gear.js'
import { journal, legendBook } from '../dist/ui/menus.js'

Math.random=()=>.999
assert.deepEqual(new Set(monsters.map(m=>m.resist)),new Set(elements))
assert.equal(shardCount({apex:true,room:3,elite:true}),3)
for(const m of monsters){
  const p=state.player=fresh()
  rebuild()
  p.clears=[0,1,2,3,4,5,6]
  begin(m.area)
  const key=elements.indexOf(m.resist)
  Object.assign(state.run,{mob:m.id,room:m.boss?3:1,life:0,left:0})
  resolveRoom()
  resolveRoom()
  assert.equal(state.run['shard'+key],m.boss?2:1)
  checkSave(structuredClone({...p,run:state.run}))
  home(true)
  assert.equal(p.shards[key],m.boss?2:1)
  checkSave(JSON.parse(state.lastRaw))
}
const p=state.player=fresh()
rebuild()
p.book=[0]
function chest(bank,kill){
  begin(0)
  Object.assign(state.run,{elite:true,left:0,life:kill?0:2,success:1})
  resolveRoom()
  const special=named(state.run.finds[0])>=0
  home(bank)
  return special
}
chest(false,true)
assert.equal(p.dry,undefined)
assert.equal(p.shards,undefined)
for(let i=1;i<economy.guaranteedChest;i++)assert.equal(chest(true,false),false)
assert.equal(p.shards,undefined)
legendBook()
assert.match(element('body').innerHTML,/within 1 more/)
assert.equal(chest(false,true),true)
assert.equal(chest(true,true),true)
assert.equal(p.dry,0)
assert.equal(p.shards.reduce((a,b)=>a+b),2)
journal()
assert.match(element('body').innerHTML,/Defeat for/)
p.owned.push(0)
p.gold=2000
enhance(0)
assert.equal(p.gold,2000)
p.workshop[0]=1
for(let i=0;i<4;i++)enhance(0)
assert.equal(p.upgrades[0],3)
assert.equal(p.gold,1880)
p.workshop[0]=3
p.shards.fill(0)
enhance(0)
assert.equal(p.gold,1880)
assert.equal(p.upgrades[0],3)
p.shards[0]=50
enhance(0)
enhance(0)
assert.equal(p.gold,1880)
assert.equal(p.shards[0],48)
assert.equal(p.upgrades[0],3)
const saved=checkSave(JSON.parse(state.lastRaw))
assert.equal(upgradeOffer(saved,0,0).chance,100)
inspectGear(0)
assert.match(element('body').innerHTML,/100% SUCCESS/)
enhance(0)
assert.equal(p.upgrades[0],4)
assert.equal(p.gold,1800)
assert.equal(p.shards[0],47)
assert.equal(p.misses[0],undefined)
Math.random=()=>0
for(let i=0;i<7;i++)enhance(0)
assert.equal(p.upgrades[0],10)
assert.equal(p.gold,900)
assert.equal(p.shards[0],36)
for(const patch of [{shards:[1]},{dry:-1},{misses:{0:-1}},{misses:null}]){
  assert.throws(()=>checkSave({...saved,...patch}))
}
