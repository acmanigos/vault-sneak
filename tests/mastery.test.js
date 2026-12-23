import './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import { state } from '../dist/engine/state.js'
import { byId } from '../dist/data/world.js'
import { perks } from '../dist/data/mastery.js'
import { masteredHit,recordKill,bonusMaterial } from '../dist/engine/mastery.js'
import { gearChance,legendaryChance,materialChances,relicChance } from '../dist/data/rewards.js'
import { begin,home,slip,resolveRoom } from '../dist/engine/dungeon.js'
import { fresh,checkSave } from '../dist/saves/schema.js'
import { loadState,switchSave } from '../dist/saves/slots.js'
import { move } from '../dist/combat/actions.js'
import { tickBattle,startBattle } from '../dist/combat/battle.js'
import { relicOf } from '../dist/data/relics.js'

const regular=byId.get(0),boss=byId.get(20)
const p=fresh(),r={mob:0,bag:[1],gold:0}
for(let n=1;n<=100;n++){
  recordKill(p,r)
  const b=perks(p,regular)
  assert.equal(b.discovery,true)
  assert.equal(b.damage,n>=50?10:n>=10?5:undefined)
  assert.equal(b.material,n>=25?10:undefined)
  assert.equal(!!b.badge,n===100)
  if(n===10||n===50){
    const before=structuredClone(p)
    assert.equal(masteredHit(p,r,100),100+b.damage)
    assert.deepEqual(p,before)
    let sum=0
    for(let i=0;i<100;i++)sum+=masteredHit(p,r,1,true)
    assert.equal(sum,100+b.damage)
  }
  if(n===24||n===25){
    let copies=0
    for(let i=0;i<10;i++)copies+=bonusMaterial(p,r)
    assert.equal(copies,n===25?1:0)
  }
}
assert.equal(r.bag.length,2)
assert.equal(masteredHit(p,{mob:7},100),100)
for(let n=1;n<=25;n++){
  const run={mob:20,bag:[],gold:0,room:3}
  recordKill(p,run)
  if(n===9)assert.equal(relicChance(p,run,true),30)
  assert.equal(run.gold,n>=3?10:0)
  assert.deepEqual(run.bag,n>=5?[5]:[])
  assert.equal(!!perks(p,boss).badge,n===25)
  for(const [mode,base] of [['normal',25],['elite',40],['apex',60]])
    assert.equal(relicChance(p,{...run,[mode]:true}),base+(n>=10?5:0))
}
assert.deepEqual(checkSave(structuredClone(p)),p)
for(const bad of [null,[],{'3':{kills:1}},{'00':{kills:1}},{0:{kills:-1}},
  {0:{kills:101.2}},{0:{kills:126}},{0:{kills:1,material:50}},{0:{kills:25,damage:100}},
  {0:{kills:25,badge:true}},{20:{kills:10,damage:1}}]){
  assert.throws(()=>checkSave({...p,mastery:bad}))
}

assert.deepEqual(materialChances(0,0),[50,25,25])
assert.deepEqual(materialChances(0,1),[25,31.25,43.75])
for(let i=0;i<5;i++)assert(Math.abs(materialChances(i,3).reduce((a,b)=>a+b)-100)<1e-8)
assert.equal(gearChance(p,{room:1}),100)
assert.equal(gearChance(p,{room:2}),33)
assert.equal(legendaryChance(p,{room:3}),100)
assert.equal(legendaryChance(p,{room:2,elite:true,dry:5}),100)

Math.random=()=>.99
for(const tactical of [false,true]){
  loadState(fresh(),'')
  begin(0,tactical)
  state.run.success=1
  slip()
  assert.equal(state.player.mastery,undefined)
  home(true)
  begin(0,tactical)
  const id=state.run.mob
  state.run.life=1
  if(tactical)startBattle()
  else move(1)
  assert.equal(state.player.mastery[id].kills,1)
  const saved=checkSave(JSON.parse(state.lastRaw))
  state.duel=null
  loadState(saved,'reload')
  tickBattle(state.duel.start+3500)
  resolveRoom()
  assert.equal(state.player.mastery[id].kills,1)
  home(false)
  switchSave(2)
  assert.equal(state.player.mastery,undefined)
  switchSave(1)
  assert.equal(state.player.mastery[id].kills,1)
}

// A threshold kill rolls the upgraded chance, once, even on animation reload.
for(const roll of [.299,.30]){
  const old={...fresh(),kills:9,seen:[20],mastery:{20:{kills:9}},clears:[0,1,2,3,4]}
  loadState(old,'')
  Math.random=()=>roll
  begin(4)
  Object.assign(state.run,{room:3,mob:20,life:1,left:0})
  move(1)
  assert.equal(state.run.gold,10)
  assert.deepEqual(state.run.bag,[5])
  tickBattle(state.duel.start+3500)
  assert.equal(state.run.finds.some(relicOf),roll<.30)
  assert.equal(state.player.mastery[20].kills,10)
  home(true)
  assert.equal(state.player.stash[5],1)
  assert.equal(state.player.gold,25)
}
