import {element,listeners} from './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import {state} from '../dist/engine/state.js'
import {begin,next} from '../dist/engine/dungeon.js'
import {move} from '../dist/combat/actions.js'
import {apply, startTurn, value, validStatus} from '../dist/combat/status.js'
import {heroStrike,plan,resetEncounter,updateRage} from '../dist/combat/tactics.js'
import {checkSave,fresh} from '../dist/saves/schema.js'
import {loadState,switchSave} from '../dist/saves/slots.js'
import {startBattle,tickBattle} from '../dist/combat/battle.js'
import {frame} from '../dist/animations/scene.js'
import {routes} from '../dist/data/world.js'

const click=(id,action)=>{
  assert.ok(element(id).innerHTML.includes('data-action="'+action+'"'),action)
  listeners.click({target:{closest:()=>({dataset:{action}})}})
}
Math.random=()=>.91
click('play','choose()')
click('body','choose(true)')
click('body','begin(0,true)')
assert.equal(state.run.tactical,true)
assert.match(element('top').innerHTML,/Tactical/)
Object.assign(state.run,{life:15,max:15})
move(1,0)
assert.equal(value(state.run,'foe','poison'),1)
const saved=JSON.parse(state.lastRaw)
switchSave(2)
switchSave(1)
assert.deepEqual(state.run,saved.run)
for(const patch of [{turns:-1},{amount:999},{side:'bogus'},{id:'__proto__'}]){
  const bad=structuredClone(saved)
  Object.assign(bad.run.effects[0],patch)
  assert.throws(()=>checkSave(bad))
}
const add=(r,side,id,turns=1,amount=1)=>apply(r,side,[{id,turns,amount,target:'self'}])
function encounter(hero=0){
  state.duel=null
  loadState({...fresh(),hero},'')
  begin(0,true)
  return Object.assign(state.run,{life:10,max:10,mob:7,freeze:false})
}
let r=encounter()
for(let i=0;i<7;i++)add(r,'foe','burn',2)
assert.equal(value(r,'foe','burn'),5)
assert(validStatus(r))
add(r,'foe','shield',1,2)
add(r,'foe','poison')
add(r,'foe','bleed')
startTurn(r,'foe',10,false,[]).finish()
assert.equal(r.life,6)
assert.equal(r.effects.length,1)
startTurn(r,'foe',10,true,[]).finish()
assert.equal(r.life,1)
assert.equal(r.effects.length,0)
r=encounter()
r.hp=3
add(r,'hero','regen')
add(r,'hero','bleed')
add(r,'hero','blind',1,100)
move(1,0)
assert.deepEqual([r.hp,r.life,r.cd0],[2,10,0])
for(const id of ['freeze','stun']){
  r=encounter()
  add(r,'foe',id)
  move(1)
  assert.equal(r.lastHit,0)
  move(1)
  assert.equal(r.lastHit,2) // Signature follows the cancelled strike.
}
r=encounter()
add(r,'foe','break',2,2)
move(1)
assert.equal(r.life,7)
r=encounter()
add(r,'foe','poison',3)
assert.deepEqual(heroStrike(r,0,0,3,false,[]).hits,[3,1])
assert.deepEqual(heroStrike(r,4,0,7,false,[]).hits,[4,3])
assert.deepEqual(heroStrike(r,3,0,9,false,[]).hits,[9,1])
for(const id of ['reflect','poison','counter']){
  r=encounter(id==='counter'?1:0)
  r.life=2
  if(id==='reflect')add(r,'hero','reflect',1,100)
  if(id==='poison')add(r,'foe','poison')
  move(1)
  assert.equal(r.life,0,id)
  assert.equal(state.player.kills,1)
  const backup=checkSave(JSON.parse(state.lastRaw))
  state.duel=null
  loadState(backup,'reload')
  tickBattle(state.duel.start+3500)
  assert.equal(state.player.kills,1)
  assert.equal(state.run.completed,1)
}
r=encounter(1)
Object.assign(r,{hp:1,life:2,turn:1})
move(1)
assert.equal(r.hp,0)
assert.equal(r.life,1,'A lethal hit must not trigger retaliation')
checkSave(JSON.parse(state.lastRaw))
r=encounter()
r.hp=1
add(r,'hero','poison')
move(1)
assert.equal(r.life,10)
assert.equal(r.hp,0)
checkSave(JSON.parse(state.lastRaw))
r=encounter()
r.room=3
r.life=5
updateRage(r)
assert.equal(plan(r).name,'Frenzy')
r.life=10
updateRage(r)
assert.ok(r.enraged)
r=encounter()
r.clear=true
add(r,'hero','burn')
next(true)
assert.equal(r.effects.length,1)
assert.equal(r.effects[0].side,'foe')
let seed=173
Math.random=()=> (seed=seed*16807%2147483647)/2147483647
let count=0
for(let hero=0;hero<5;hero++)for(const [area,route] of routes.entries())for(const mob of route)for(const elite of [true,false]){
  r=encounter(hero)
  state.player.area=area
  Object.assign(r,{mob,elite,room:mob===route.at(-1)?3:2,life:12,max:12})
  resetEncounter(r)
  startBattle()
  for(let round=0;round<80&&state.duel;round++){
    const d=state.duel
    checkSave(JSON.parse(state.lastRaw))
    for(const age of [0,340,600,1100])frame(d.start+age)
    tickBattle(d.start+3500)
  }
  assert(!state.duel)
  assert(!state.run||state.run.clear)
  count++
}
console.log(count,'tactical battles, statuses, slot and terminal reload checks passed')
