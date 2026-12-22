import { traits } from '../data/world.js'
import { state } from './state.js'
import { stats } from '../inventory/equipment.js'

function pos(t){
  return 100*Math.abs(1-(t*(state.run.slow?.00048:(.00073+state.player.area*.00009)*(traits[state.run.mob]==='Swift'?1.32:traits[state.run.mob]==='Armored'?.85:1)))%2)
}
function width(){
  return Math.max(6,Math.min(37,20-state.player.area*2+stats()[3]*.65-(state.run.room===3?3:0))-(state.run.chill||0))
}

export { pos, width }
