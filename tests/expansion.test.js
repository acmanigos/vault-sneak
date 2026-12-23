import {element} from './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import {state} from '../dist/engine/state.js'
import {begin,next,heal,home,resolveRoom,unlocked} from '../dist/engine/dungeon.js'
import {loadState} from '../dist/saves/slots.js'
import {fresh,checkSave} from '../dist/saves/schema.js'
import {areas,byId,routes} from '../dist/data/world.js'
import {dungeons} from '../dist/data/dungeons.js'
import {elements} from '../dist/data/elements.js'
import {recipes,statRow} from '../dist/data/items.js'
import {bossRelics} from '../dist/data/relics.js'
import {units} from '../dist/animations/sheets.js'
import {hunting} from '../dist/engine/hunting.js'
import {startBattle,tickBattle} from '../dist/combat/battle.js'
import {choose} from '../dist/ui/menus.js'

const old={...fresh(),area:4,clears:[0,1,2,3,4]}
loadState(checkSave(structuredClone(old)),'')
assert(unlocked(5))
assert(!unlocked(6))
begin(6)
assert.equal(state.run,null)
assert(!unlocked(7))
assert.throws(()=>checkSave({...old,area:7}))
assert.throws(()=>checkSave({...old,clears:[7]}))
choose()
assert.match(element('body').innerHTML,/Sunken Court/)
assert.match(element('body').innerHTML,/Clear Sunken Court/)
const sprites=routes.slice(5).flat().map(id=>byId.get(id).sprite)
assert.equal(new Set(sprites).size,12)
for(const index of sprites){
  assert(index>=25)
  for(const pose of ['attack','breathing','hit','death'])assert(units[index].anim[pose].length)
}

for(const tactical of [false,true]){
  loadState(checkSave(structuredClone(old)),'')
  hunting(state.player).enabled=true
  Math.random=()=>.999
  for(const area of [5,6]){
    const d=dungeons[area]
    assert(unlocked(area))
    begin(area,tactical)
    for(let room=1;room<=3;room++){
      if(room>1)next(room===3,room===3)
      const saved=checkSave(JSON.parse(state.lastRaw))
      loadState(saved,'reload')
      const r=state.run
      assert.equal(r.room,room)
      assert.equal(r.variant,4)
      assert.equal(r.max,Math.ceil(d.hp[room-1]*1.2)*(room===3?2:1))
      assert.equal(byId.get(r.mob).area,area)
      r.life=1
      startBattle()
      tickBattle(state.duel.start+4000)
      assert(r.clear)
      assert(r.bag.every(n=>n>=0&&n<6))
      if(room===3){
        const key='shard'+elements.indexOf(byId.get(r.mob).resist)
        assert(r[key]>=3+d.shards)
        assert.equal(r.bag.at(-1),d.material)
        const n=r[key]
        resolveRoom()
        assert.equal(r[key],n)
      }
    }
    home(true)
    assert(state.player.clears.includes(area))
    assert.equal(state.player.stash.length,6)
    assert(state.player.stash[d.material]>0)
    checkSave(JSON.parse(state.lastRaw))
  }
  assert.equal(state.player.clears.length,areas.length)
}

const p=fresh()
for(const item of bossRelics.slice(5)){
  const id=recipes+p.relics.length
  p.relics.push([item.name,item.slot,4,0,0,...statRow(item.stats)])
  p.owned.push(id)
  p.wear[item.slot]=id
}
p.workshop[1]=1
loadState(checkSave(p),'')
begin(0)
const r=state.run
r.hp=1
heal()
assert.equal(r.hp,7)
r.clear=true
next()
r.clear=true
next()
r.left=r.life=0
resolveRoom()
assert.equal(r.gold,15)
resolveRoom()
assert.equal(r.gold,15)
