import './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {state} from '../dist/engine/state.js'
import {settings,importSave,commitChange,exportSave,switchSave} from '../dist/saves/slots.js'
import {checkSave} from '../dist/saves/schema.js'
import {weapon} from '../dist/inventory/equipment.js'
import {wearing} from '../dist/inventory/loot.js'
import {move} from '../dist/combat/actions.js'
import {heroes} from '../dist/data/classes.js'
import {selectHero,trainSkill} from '../dist/characters/skills.js'
import {begin} from '../dist/engine/dungeon.js'

const raw=readFileSync(new URL('./phase1.json',import.meta.url),'utf8')
const original=JSON.parse(raw)
settings()
await importSave(new Blob([raw]))
assert.deepEqual(state.pending,original.data)
commitChange(3)
switchSave(2)
switchSave(1)
assert.equal(weapon(0)[0],'Iron dagger +3')
assert.ok(wearing(1))
assert.equal(state.run.cd1,2)
let exported
document.createElement=()=>({click(){}})
URL.createObjectURL=blob=>{exported=blob;return 'blob:test'}
globalThis.setTimeout=()=>{}
exportSave()
assert.deepEqual(JSON.parse(await exported.text()),original)
for(const patch of [{mob:3},{mob:99},{cd0:4},{cd4:1}])
  assert.throws(()=>checkSave({...original.data,run:{...original.data.run,...patch}}))

// Simulate an appended data-only skill and an older five-level player tree.
heroes[0].skills.push({name:'Test hit',cd:2,max:2,requires:0,
  description:'Restore {heal} HP',effects:{heal:[1,1],stun:true,bonus:[1,0]}})
const upgraded=checkSave(JSON.parse(raw).data)
assert.deepEqual(upgraded.trees[0].lv,[2,1,1,1,1,0])
switchSave(3)
trainSkill(5)
assert.deepEqual(state.player.trees[0].bar,[0,5])
Math.random=()=>0.95
begin(0)
selectHero(2)
assert.equal(state.player.hero,0)
Object.assign(state.run,{mob:7,hp:2,max:20,life:20})
move(1,5)
assert.deepEqual([state.run.hp,state.run.life,state.run.cd5,state.run.lastHit],[4,18,2,0])
checkSave(JSON.parse(state.lastRaw))
