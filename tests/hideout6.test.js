import {element,listeners} from './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import {market,purchase,income,collect,shift} from '../dist/engine/hideout.js'
import {state} from '../dist/engine/state.js'
import {fresh,checkSave} from '../dist/saves/schema.js'
import {facility} from '../dist/inventory/equipment.js'
import {upgradeOffer} from '../dist/data/progression.js'
import {gearChance} from '../dist/data/rewards.js'
import {begin,heal} from '../dist/engine/dungeon.js'
import {village} from '../dist/ui/village.js'

const p=state.player=fresh()
p.gold=10000
for(let i=0;i<3;i++)for(let j=0;j<6;j++)facility(i)
assert.deepEqual(p.workshop,[5,5,5])
assert.equal(new Set(Array.from({length:6},(_,n)=>village([n,n,n]).replace(/ [0-5]<\/span>/g,''))).size,6)
assert.equal(gearChance(p,{room:2}),58)
p.owned=[0]
p.upgrades[0]=9
const offer=upgradeOffer(p,0,0)
assert.equal(offer.chance,75)
assert.equal(offer.gold,160)
const now=10*shift
assert(purchase(p,10,1,now))
assert(!purchase(p,10,1,now))
assert(!purchase(p,10,0,now+shift))
assert(purchase(p,11,1,now+shift))
assert.notEqual(market(p,now).offers[1].name,market(p,now+shift).offers[1].name)
assert(collect(p,now))
assert(!collect(p,now+1))
assert.equal(income(p,now+2*shift).gold,40)
const before=p.gold
assert(collect(p,now+2*shift))
assert.equal(p.gold,before+40)
assert.equal(p.dust,4)
assert(!collect(p,now+2*shift))
assert(!collect(p,now))
checkSave(structuredClone(p))
for(const patch of [{incomeAt:-1},{shop:{period:5,sold:8}},{workshop:[6,0,0]}]){
  assert.throws(()=>checkSave({...p,...patch}))
}
const click=action=>listeners.click({target:{closest:()=>({dataset:{action}})}})
for(const action of ['merchant()','practice()','vaultIncome()']){
  assert(element('top').innerHTML.includes(action))
  click(action)
}
click('practice(1,25,0)')
assert.match(element('body').innerHTML,/damage/)
click('trainBase()')
assert.equal(p.level,1)
begin(0)
assert.equal(state.run.potions,5)
state.run.hp=1
heal()
assert.equal(state.run.hp,7)
click('trainBase()')
assert.equal(p.level,1)
checkSave(JSON.parse(state.lastRaw))
