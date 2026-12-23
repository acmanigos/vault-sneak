import { masteredHit } from '../engine/mastery.js'
import { currentHero } from '../engine/progression.js'
import { threat } from './monsters.js'
import { traits } from '../data/world.js'
import { state } from '../engine/state.js'
import { stats } from '../inventory/equipment.js'

function damage(){
  return Math.max(1,stats()[0]-(state.run.shell||0)-(traits[state.run.mob]==='Armored'&&!currentHero().traits.pierce?1:0))
}
function counter(){return threat(state.run.life-masteredHit(state.player,state.run,damage()))}

export { damage, counter }
