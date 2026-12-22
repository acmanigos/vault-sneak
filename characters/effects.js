// A scaling pair [rate, offset] is evaluated at the learned level.
export function effectsFor(skill,level) {
  if(!skill) return {}
  if(!skill.cd) return {value:level*skill.rate}
  return Object.fromEntries(Object.entries(skill.effects).map(([key,v])=>
    [key,Array.isArray(v)?v[0]*level+v[1]:v]))
}

export function strikeDamage(effect,base,raw,run) {
  const hit=effect.pierce?raw:base
  const eligible=effect.below==null || 100*run.life<effect.below*run.max
  return hit*(eligible?(effect.multiplier??1):1)+(effect.bonus??0)
}

export function passiveStats(hero,levels) {
  const stats={...hero.traits.stats}
  hero.skills.forEach((skill,i)=>{
    if(skill.cd) return
    stats[skill.stat]=(stats[skill.stat]??0)+effectsFor(skill,levels[i]).value
  })
  return stats
}
