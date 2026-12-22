import './setup.js'
import '../dist/main.js'
import assert from 'node:assert'
import { move } from '../dist/combat/actions.js'
import { counter } from '../dist/combat/damage.js'
import { intent } from '../dist/combat/monsters.js'
import { routes, skills } from '../dist/data/world.js'
import { begin } from '../dist/engine/dungeon.js'
import { state } from '../dist/engine/state.js'
import { stats } from '../dist/inventory/equipment.js'
import { checkSave } from '../dist/saves/schema.js'
import { journal } from '../dist/ui/menus.js'


begin(0)
for(let mob of routes.flat())for(let defense of ['none','guard','freeze']){
  Object.assign(state.run,{left:3,mob,turn:1,life:50,max:60,hp:stats()[1],guard:defense==='guard',freeze:defense==='freeze',chill:0,shell:0,alert:0})
  let [name,k,n]=skills[mob],b=counter(),ok=defense==='none'
  assert(intent()===name)
  move(1)
  assert(state.run.hp===stats()[1]-b&&state.run.turn===2&&counter()===0)
  assert(state.run.life===50-state.run.lastDamage+(ok&&k==='heal'?n:0))
  assert(state.run.alert===(ok&&k==='alarm'?n:0))
  assert(state.run.shell===(ok&&k==='armor'?n:0))
  assert(state.run.chill===(ok&&k==='ice'?n:0))
  checkSave(JSON.parse(state.lastRaw))
  move(1);
  assert(!state.run.shell)
  move(0);
  assert(!state.run.chill)
}
state.player.seen=routes.flat();journal();console.log(routes.flat().length*3,'cases passed')
