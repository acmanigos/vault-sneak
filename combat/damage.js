import { masteredHit } from '../engine/mastery.js'
import { currentHero } from '../engine/progression.js'
import { threat } from './monsters.js'
import { strength, matchup, elementalDamage } from '../data/elements.js'
import { gear } from '../data/items.js'
import { traits, byId } from '../data/world.js'
import { state } from '../engine/state.js'
import { stats } from '../inventory/equipment.js'

function damage(){
  return Math.max(1,stats()[0]-(state.run.shell||0)-(traits[state.run.mob]==='Armored'&&!currentHero().traits.pierce?1:0))
}
export function elementHit(amount){
  const {run:r,player:p}=state
  const delta=matchup(byId.get(r.mob),r.element,strength(r.element,p.wear,gear,p.runes))
  return elementalDamage(amount,delta)
}
export function previewHit(){return elementHit(masteredHit(state.player,state.run,damage()))}
function counter(){return threat(state.run.life-previewHit())}

export { damage, counter }
