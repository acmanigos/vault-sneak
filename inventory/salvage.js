import { recipes, loot } from '../data/items.js'
import { dustYield } from './reforge.js'

export function bulkEligible(p,id){
  const item=p.relics[id-recipes]
  return !!item && item[2]<4 && !item[4] && !p.upgrades[id] &&
    p.runes?.[id]===undefined && !p.forges?.[id] && !p.misses?.[id] && !p.wear.includes(id)
}

// Validate the entire request before changing any item or awarding materials.
export function salvagePlan(p,ids,bulk=true){
  if(!ids.length || new Set(ids).size!==ids.length)return null
  const owned=new Set(p.owned),materials=loot.map(()=>0)
  let dust=0
  for(const id of ids){
    if(!owned.has(id)||id<recipes||p.wear.includes(id)||p.forges?.[id]?.offer)return null
    const item=p.relics[id-recipes]
    if(!item||(bulk&&!bulkEligible(p,id)))return null
    materials[item[2]]++
    dust+=dustYield(item[2])
  }
  return {materials,dust}
}

export function dismantle(p,ids,bulk=true){
  const plan=salvagePlan(p,ids,bulk)
  if(!plan)return null
  const removed=new Set(ids)
  for(const id of ids){
    p.relics[id-recipes]=null
    delete p.runes?.[id]
    delete p.forges?.[id]
    delete p.upgrades[id]
    delete p.misses?.[id]
  }
  p.owned=p.owned.filter(id=>!removed.has(id))
  p.dust=(p.dust??0)+plan.dust
  plan.materials.forEach((n,tier)=>p.stash[tier]+=n)
  return plan
}
