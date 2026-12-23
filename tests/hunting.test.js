import {element} from './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import {state} from '../dist/engine/state.js'
import {monsters} from '../dist/data/world.js'
import {recipes} from '../dist/data/items.js'
import {contracts,signatures,signatureRow,signatureOf,ancientPrize} from '../dist/data/hunting.js'
import {encounter,chooseVariant,hunting,huntKill,contract,bankSignatures} from '../dist/engine/hunting.js'
import {recordKill} from '../dist/engine/mastery.js'
import {begin,home,slip,resolveRoom} from '../dist/engine/dungeon.js'
import {fresh,checkSave} from '../dist/saves/schema.js'
import {loadState} from '../dist/saves/slots.js'
import {move} from '../dist/combat/actions.js'
import {startBattle,tickBattle} from '../dist/combat/battle.js'
import {dispatch} from '../dist/ui/events.js'
import {damage} from '../dist/combat/damage.js'
import {sigil,huntBadges,huntLabel} from '../dist/ui/hunting.js'

assert.equal(new Set(monsters.map(m=>sigil(signatures.get(m.id)))).size,monsters.length)
for(const m of monsters){
  const item=signatures.get(m.id)
  assert.equal(signatureOf(signatureRow(item)),item)
}
const rates=[0,0,0,0,0]
for(let i=0;i<100;i++)rates[chooseVariant(0,()=>(i+.5)/100)]++
assert.deepEqual(rates,[80,12,5,2,1])
const p=fresh(),r={mob:0,bag:[],finds:[],max:10,gold:0}
encounter(p,r,()=>assert.fail())
assert.equal(p.hunting,undefined)
contracts.forEach((job,i)=>assert(contract(p,i,false)))
const h=hunting(p)
for(let i=0;i<30;i++)encounter(p,r,()=>0)
assert.equal(h.dry,30)
encounter(p,r,()=>0)
assert.equal(r.variant,2)
assert.equal(h.dry,0)
for(let i=1;i<=15;i++){
  encounter(p,r,()=>i<=3?.94:0)
  recordKill(p,r)
  huntKill(p,r,()=>.999)
  assert.equal(r.finds.length,Number(i===15))
}
assert.equal(signatureOf(r.finds[0]).id,0)
r.finds=[]
encounter(p,r,()=>0)
recordKill(p,r)
huntKill(p,r,()=>.99)
assert.equal(r.finds.length,1)
bankSignatures(p,r)
p.relics.push(...r.finds)
p.owned.push(recipes)
assert.equal(h.foes[0].misses,0)
r.finds=[]
for(let i=0;i<10;i++){
  r.mob=i===0?0:1
  encounter(p,r,()=>.999)
  recordKill(p,r)
  huntKill(p,r,()=>0)
  if(i===0)assert.equal(r.finds.length,0)
}
r.mob=1
encounter(p,r,()=>0)
recordKill(p,r)
huntKill(p,r,()=>0)
assert.equal(r.finds.length,1)
contracts.forEach((job,i)=>{
  assert.equal(h.jobs[job.key].progress,job.goal)
  assert(contract(p,i,true))
  assert(!contract(p,i,true))
  assert(!contract(p,i,false))
})
assert.equal(signatureOf(p.relics.at(-1)),ancientPrize)
checkSave(structuredClone(p))
for(const patch of [{dry:31},{enabled:1},{foes:{0:{...h.foes[0],kills:[-1]}}},{jobs:{moss:{progress:1,claimed:true}}}]){
  assert.throws(()=>checkSave({...p,hunting:{...h,...patch}}))
}

for(const tactical of [false,true]){
  Math.random=()=>.999
  loadState(fresh(),'')
  dispatch('huntBoard()')
  dispatch('huntJob(3,false)')
  begin(0,tactical)
  const id=state.run.mob
  assert.equal(state.run.variant,4)
  assert.match(element('top').innerHTML,/Ancient/)
  state.run.life=1
  if(tactical)startBattle()
  else move(1)
  const saved=checkSave(JSON.parse(state.lastRaw))
  assert.throws(()=>checkSave({...saved,run:{...saved.run,variant:9}}))
  state.duel=null
  loadState(saved,'reload')
  tickBattle(state.duel.start+4000)
  resolveRoom()
  assert.equal(state.player.hunting.foes[id].kills[4],1)
  assert.equal(state.run.finds.filter(signatureOf).length,1)
  home(true)
  assert.equal(state.player.hunting.foes[id].misses,0)
  assert.equal(huntLabel(),'Hunts (1)')
  dispatch('huntJob(3,true)')
  assert.match(huntBadges(),/Timekeeper/)
  assert.equal(state.player.relics.filter(signatureOf).length,2)
  dispatch('journal(0,'+id+',3)')
  assert.match(element('body').innerHTML,/duplicates paused/)
  checkSave(JSON.parse(state.lastRaw))
  begin(0,tactical)
  state.run.success=1
  slip()
  assert.equal(state.player.hunting.foes[id].kills[4],1)
  home(false)
}

// Exercise each passive through actual attacks, including single-use ward.
for(const id of [0,4,13,5,20]){
  const item=signatures.get(id),player=fresh()
  player.relics=[signatureRow(item)]
  player.owned=[recipes]
  player.wear[item.slot]=recipes
  loadState(player,'')
  Math.random=()=>.999
  begin(0)
  const run=state.run
  run.life=run.max=100
  const base=damage()
  if(id===4||id===5)Math.random=()=>.08
  if(id===20)Math.random=()=>0
  move(1)
  if(id===20)assert.equal(run.lastDamage,base*2+2)
  if(id===0||id===4||id===5)assert.equal(run.lastHit,0)
  if(id===0){
    assert(run.wardUsed)
    move(1)
    assert(run.lastHit>0)
  }
  if(id===13){
    assert(run.ignited)
    move(1)
    assert.equal(run.lastDamage,base+1)
  }
  home(false)
}
