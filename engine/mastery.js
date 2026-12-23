import { dungeons } from '../data/dungeons.js'
import { byId } from '../data/world.js'
import { perks,trackFor } from '../data/mastery.js'
import { loot } from '../data/items.js'

export function validMastery(p){
  if(p.mastery===undefined)return true
  if(!p.mastery||Object.getPrototypeOf(p.mastery)!==Object.prototype)return false
  let total=0
  for(const [key,v] of Object.entries(p.mastery)){
    const m=byId.get(+key)
    if(!m||String(m.id)!==key||!v||Object.getPrototypeOf(v)!==Object.prototype||
       !Number.isSafeInteger(v.kills)||v.kills<1||!p.seen.includes(m.id))return false
    total+=v.kills
    for(const [field,n] of Object.entries(v)){
      if(field==='kills')continue
      if(!['damage','material'].includes(field)||!perks(p,m)[field]||
          !Number.isInteger(n)||n<0||n>=100)return false
    }
  }
  return total<=p.kills
}

// Fixed-point carry, in hundredths. No extra loot or combat RNG draws.
function extra(record,key,base,percent,commit){
  if(!percent)return 0
  const sum=(record[key]??0)+base*percent
  if(commit)record[key]=sum%100
  return Math.floor(sum/100)
}
export function masteredHit(p,r,base,commit=false){
  const m=byId.get(r.mob)
  return base+extra(p.mastery?.[m.id],'damage',base,perks(p,m).damage,commit)
}

// Called once on the lethal action, before the terminal animation is saved.
// Room settlement can replay on reload, so it never increments these counters.
export function recordKill(p,r){
  const m=byId.get(r.mob)
  p.kills++
  if(!p.seen.includes(m.id))p.seen.push(m.id)
  const entry=(p.mastery??={})[m.id]??={kills:0}
  entry.kills++
  const bonus=perks(p,m)
  if(bonus.gold)r.gold+=bonus.gold
  // Keep unpriced extras away from the last (gamble-eligible) roll.
  if(bonus.bonus)for(let i=0;i<bonus.bonus;i++)r.bag.unshift(dungeons[m.area].material)
  const step=trackFor(m).find(s=>s.at===entry.kills)
  if(step)r.masteryStep=step.at
  return step
}
export function bonusMaterial(p,r){
  const m=byId.get(r.mob)
  const count=extra(p.mastery?.[m.id],'material',1,perks(p,m).material,true)
  if(count)r.bag.unshift(r.bag.at(-1))
  return count
}
export function rewardNote(p,r){
  const m=byId.get(r.mob),b=perks(p,m)
  const step=trackFor(m).find(s=>s.at===r.masteryStep)
  const rewards=[]
  if(step)rewards.push(m.name+' · '+(step.perk==='gold'||step.perk==='bonus'?'Reward unlocked':step.label))
  if(b.gold)rewards.push('+'+b.gold+' gold')
  if(b.bonus)rewards.push('+'+b.bonus+' '+loot[dungeons[m.area].material])
  if(r.masteryDrop)rewards.push('+1 bonus material')
  return rewards.length?' Mastery · '+rewards.join(' · ')+'.':''
}
