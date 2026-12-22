import { heroes } from '../data/classes.js'
import { state } from './state.js'
import { levels } from '../data/world.js'
export const currentHero=()=>heroes[state.player.hero]

export function rank() {
  return levels.filter(level => state.player.xp >= level).length
}

export function starterTrees() {
  return heroes.map(h => ({ lv: h.skills.map((_,i)=>Number(i===0)), bar: [0] }))
}

export function tree() {
  return state.player.trees[state.player.hero]
}
