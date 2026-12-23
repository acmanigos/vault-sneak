import './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import {state} from '../dist/engine/state.js'
import {fresh} from '../dist/saves/schema.js'
import {facility} from '../dist/inventory/equipment.js'
import {workshop} from '../dist/ui/menus.js'
import {campfireHeal} from '../dist/engine/dungeon.js'

const p=state.player=fresh()
p.gold=49
assert.match(workshop(),/50 gold/)
facility(0)
assert.equal(p.workshop[0],0)
p.gold=50
facility(0)
assert.equal(p.gold,0)
assert.equal(p.workshop[0],1)
assert.match(workshop(),/150 gold/)
p.gold=450
for(let i=0;i<4;i++)facility(0)
assert.equal(p.gold,75)
assert.equal(p.workshop[0],3)
facility(1)
assert.equal(p.gold,0)
assert.equal(p.workshop[1],1)
for(const cycle of [0,1])for(const tactical of [true,false]){
  p.cycle=cycle
  for(const room of [1,2])for(const area of [0,1,2,3,4]){
    p.area=area
    state.run={room,tactical}
    assert.equal(campfireHeal(),!cycle&&!tactical&&room===2&&area>=3?4:2)
  }
}
