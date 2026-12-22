import { economy } from '../data/progression.js'
import { gear, legends, legendary, slots, drops, families, affixes, statRow } from '../data/items.js'
import { chime } from '../engine/audio.js'
import { state } from '../engine/state.js'
import { stats } from './equipment.js'
import { revealLoot } from '../ui/presentation.js'

function named(a){
  return !a||a[2]!==4?-1:legends.findIndex(([name,slot])=>slot===a[1]&&name===a[0].replace(/ \+\d+$/,''))
}
function wearing(i){
  return named(gear[state.player.wear[legends[i][1]]])===i
}
// Only the strongest equipped source of each effect applies.
export function power(key){
  let best
  for(const item of legendary)
    if(item.effects[key]!=null && wearing(item.id) && (!best || item.effects[key]>best.value))
      best={name:item.name,value:item.effects[key]}
  return best
}
function skillOdds(){return power('skillOdds')?.value??60}
function legendaryGear(){
  const available=legends.filter((_,i)=>!state.run.finds.some(a=>named(a)===i))
  const missing=available.filter(a=>!state.player.book.includes(legends.indexOf(a)))
  const pool=missing.length?missing:available.length?available:legends
  const [name,slot,,stats]=pool[Math.floor(Math.random()*pool.length)]
  return [name,slot,4,0,0,...stats]
}
function randomGear(){
  let q=Math.random()*100+Math.min(16,state.player.area*2+stats()[4]+(state.run.elite?5:0));
  let tier=Math.min(state.player.area+2,Math.max(state.run.elite||state.run.room===3?2:0,economy.tiers.findIndex(n=>q<n)));
  const slot=Math.floor(Math.random()*slots.length)
  const affix=affixes[Math.floor(Math.random()*affixes.length)]
  const roll=1+Math.floor(Math.random()*3)
  const template=drops[slot], bonuses={}
  function score({base=0,scale=1,divisor=1},extra=0){
    return base+Math.floor((tier*scale+extra)/divisor)
  }
  for(const [key,rule] of Object.entries(template.stats)) bonuses[key]=score(rule)
  bonuses[affix.stat]=(bonuses[affix.stat]??0)+score(affix,roll)
  const name=families[tier]+' '+template.name+' of '+affix.name
  return [name,slot,tier,0,0,...statRow(bonuses)]
}
function findGear(){
  if(!(state.run.elite||state.run.room===3||state.run.room===1&&!state.player.relics.some(Boolean)||Math.random()<(economy.gear+economy.scouting*state.player.workshop[2])/100))return;
  const r=state.run, boss=r.room===3
  let special=false
  if(boss||r.elite){
    const dry=r.dry??state.player.dry??0
    special=(boss&&!state.player.book.length)||dry+1>=economy.guaranteedChest||
      Math.random()<(boss?economy.boss:economy.elite)/100
    r.dry=special?0:dry+1
  }
  let a=special?legendaryGear():randomGear();
  state.run.finds.push(a)
  if(special)chime(262,392,523,659,784,1047,1319,1568);else chime(523,659,784,1047);
  revealLoot(a, special)
}

export { named, wearing, skillOdds, legendaryGear, randomGear, findGear }
