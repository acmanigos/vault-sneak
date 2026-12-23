import { economy } from './progression.js'
import { perks, killsFor } from './mastery.js'
import { byId } from './world.js'

export const materialLimits=[50,75,90,97,99.5,100]
export function materialChances(area,luck){
  const rolls=1+luck+Math.floor(area/2)
  const top=Math.min(area+2,materialLimits.length-1)
  let previous=0
  return materialLimits.slice(0,top+1).map((limit,i)=>{
    const cumulative=i===top?1:(limit/100)**rolls
    const chance=(cumulative-previous)*100
    previous=cumulative
    return chance
  })
}
export function relicChance(p,r,nextKill=false){
  const m=byId.get(r.mob)
  const rate=economy.relic[r.apex?'apex':r.elite?'elite':'normal']
  return Math.min(100,rate+(perks(p,m,killsFor(p,m)+Number(nextKill)).relic??0))
}
export function gearChance(p,r){
  if(r.variant===1||r.elite||r.room===3||r.room===1&&!p.relics.some(Boolean))return 100
  return economy.gear+economy.scouting*p.workshop[2]
}
export function legendaryChance(p,r){
  if(!r.elite&&r.room!==3)return 0
  if((r.room===3&&!p.book.length)||(r.dry??p.dry??0)+1>=economy.guaranteedChest)return 100
  return r.room===3?economy.boss:economy.elite
}
