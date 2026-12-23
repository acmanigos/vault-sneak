import {element} from './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import {monsters, routes} from '../dist/data/world.js'
import {moves,patterns} from '../dist/data/abilities.js'
import {state} from '../dist/engine/state.js'
import {plan} from '../dist/combat/tactics.js'
import {journal} from '../dist/ui/menus.js'
import {checkSave, fresh} from '../dist/saves/schema.js'
import {begin, next} from '../dist/engine/dungeon.js'

for(const m of monsters.filter(m=>m.id>=25&&!m.boss)){
  const pool=routes[m.area].slice(0,-1)
  Math.random=()=> (pool.indexOf(m.id)+0.5)/pool.length
  state.run=null
  state.player=fresh()
  state.player.clears=routes.map((_,i)=>i)
  begin(m.area,true)
  const r=state.run
  assert.equal(r.mob,m.id)
  assert.equal(checkSave(JSON.parse(state.lastRaw)).run.mob,m.id)
  const names=(m.pattern??patterns[m.trait]).map(key=>moves[key].signature?m.skill.name:moves[key].name)
  for(let i=0;i<names.length*2;i++){
    r.turn=i
    assert.equal(plan(r).name,names[i%names.length])
  }
  journal()
  assert(element('body').innerHTML.includes(names.join(' → ')))
  r.clear=true
  next(false)
  assert.notEqual(r.mob,m.id)
  r.clear=true
  next(false)
  assert.equal(r.mob,routes[m.area].at(-1))
}
