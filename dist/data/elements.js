// Index matches the saved material/family ID. Never reorder these entries.
export const elements = ['Fire', 'Frost', 'Nature', 'Storm', 'Light', 'Shadow']

// Stat index and incremental bonus at two and four matching pieces.
export const bonuses = [
  [[0,1],[5,8]], [[1,3],[1,4]], [[6,5],[1,3]],
  [[5,8],[5,10]], [[1,2],[4,2]], [[3,4],[2,10]]
]
export const affinity=(id,items,runes)=>runes?.[id]??items[id]?.[2]
export const tier=n=>n>=4?3:n>=2?2:n>=1?1:0
export const percent=delta=>delta<0?-30:[0,25,40,60][delta]

export function build(wear,items,runes){
  const counts=elements.map(()=>0), totals=Array(7).fill(0)
  for(const id of wear)if(id>=0)counts[affinity(id,items,runes)]++
  counts.forEach((n,i)=>{
    for(const [stat,value] of bonuses[i].slice(0,Math.max(0,tier(n)-1)))totals[stat]+=value
  })
  return {counts,totals}
}

export function strength(element, wear, items, runes) {
  if (!Number.isInteger(element) || !elements[element]) return 0
  return tier(wear.filter(id => id >= 0 && affinity(id,items,runes) === element).length)
}

export function matchup(monster, element, power) {
  if (!power) return 0
  if (monster.weak === elements[element]) return power
  return monster.resist === elements[element] ? -1 : 0
}

// Apply once per action, after multipliers but before shields and multi-hit splitting.
export function elementalDamage(amount, delta) {
  if(amount<=0)return 0
  const change=Math.round(amount*Math.abs(percent(delta))/100)
  return Math.max(1,amount+Math.sign(delta)*Math.max(1,change))
}
