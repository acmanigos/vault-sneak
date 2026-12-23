import { element } from './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import { state } from '../dist/engine/state.js'
import { begin, pathChoice, resolveRoom } from '../dist/engine/dungeon.js'
import { routeMenu } from '../dist/ui/menus.js'
import { fresh, checkSave } from '../dist/saves/schema.js'
import { extras, recipes } from '../dist/data/items.js'
import { equip, forgeExtra, rebuild, weapon } from '../dist/inventory/equipment.js'
import { dungeons } from '../dist/data/dungeons.js'
import { threat } from '../dist/combat/monsters.js'
import { heroHit } from '../dist/characters/skills.js'
import { damage } from '../dist/combat/damage.js'

const p=state.player
p.stash.fill(10)
p.gold=100
for (const [name,atk] of [['Tempered knife',3],['Jade cutter',4]]) {
  const i=extras.findIndex(a=>a[0]===name)
  const before=p.gold
  forgeExtra(i)
  forgeExtra(i)
  assert.equal(before-p.gold,extras[i][4])
  const id=recipes+p.relics.length-1
  equip(id)
  assert.equal(weapon(id)[5],atk)
  assert.equal(checkSave(JSON.parse(state.lastRaw)).wear[0],id)
}
assert.equal(p.relics.length,2)

function prepare(area,tactical=false){
  state.run=null
  state.player=fresh()
  rebuild()
  state.player.clears=[0,1,2,3,4,5]
  state.player.hero=3
  begin(area,tactical)
  const r=state.run
  r.clear=true
  pathChoice(2)
  assert.equal(r.room,1)
  pathChoice(0)
  r.clear=true
  r.completed=2
  r.hp=3
  routeMenu()
  assert.equal(element('body').innerHTML.includes('pathChoice(2)'),area>=3)
  return r
}
for(const area of [0,1,2]){
  const r=prepare(area)
  pathChoice(2)
  assert.equal(r.room,2)
}
for(const area of [3,4])for(const tactical of [false,true]){
  for(const path of [0,1,2]){
    const r=prepare(area,tactical)
    pathChoice(path)
    assert.equal(r.room,3)
    assert.equal(r.hp,path?3:tactical?5:7)
    assert.equal(r.max,Math.ceil(dungeons[area].hp[2]*[1,1.25,2][path]))
    assert.equal(threat(r.max),dungeons[area].attack+path)
    assert.equal(checkSave(JSON.parse(state.lastRaw)).run.apex,path===2?true:undefined)
    if(path!==2)assert.throws(()=>checkSave({...state.player,run:{...r,apex:true,room:2}}))
    r.life=r.left=0
    resolveRoom()
    resolveRoom()
    assert.equal(r.gold,10+10*area+(path===2?60:0))
    assert.equal(r.xp,20+area*6+(path?10:0))
  }
}
for(const area of [5,6]){
  const r=prepare(area)
  const d=dungeons[area]
  assert.ok(element('body').innerHTML.includes('Drain capped at '+d.apexDrain+'%'))
  pathChoice(2)
  assert.equal(r.max,d.hp[2]*2)
  assert.equal(threat(r.max),d.attack+d.apexAttack)
}
const r=prepare(4)
pathChoice(2)
r.life=Math.floor(.4*r.max)
assert.equal(heroHit(0),3*damage())
r.life++
assert.equal(heroHit(0),damage())
r.success=2
r.left=0
resolveRoom()
assert.equal(r.gold,50)
