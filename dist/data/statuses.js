// All durations count the affected actor's turns. Only burn stacks.
export const statuses = {
  burn:   {icon:'🔥', label:'Burn', cap:5, rule:'Damage each turn. Stacks up to five times.'},
  poison: {icon:'☠', label:'Poison', rule:'Damage each turn.'},
  freeze: {icon:'❄', label:'Freeze', rule:'Skip the next action.'},
  stun:   {icon:'⚡', label:'Stun', rule:'Cancel the next action.'},
  bleed:  {icon:'🩸', label:'Bleed', rule:'Take damage before attacking.'},
  shield: {icon:'🛡', label:'Shield', rule:'Absorb incoming damage until depleted.'},
  regen:  {icon:'✚', label:'Regeneration', rule:'Restore HP each turn.'},
  break:  {icon:'⚔', label:'Armor break', rule:'Take extra damage from strikes.'},
  blind:  {icon:'◉', label:'Blind', rule:'Chance to miss an attack, in percent.'},
  reflect:{icon:'↩', label:'Reflect', rule:'Return a percentage of damage, rounded up.'}
}
