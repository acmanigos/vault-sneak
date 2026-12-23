import { elements, strength, matchup, percent } from '../data/elements.js'
import { gear, families } from '../data/items.js'
import { byId, routes } from '../data/world.js'
import { state } from '../engine/state.js'

function power(index) {
  return strength(index, state.player.wear, gear, state.player.runes)
}

export function elementPicker(selected,tactical) {
  const options = ['Neutral', ...elements].map((label, i) => {
    const index = i - 1
    const bonus = power(index)
    if (index >= 0 && !bonus) return ''
    const action = 'choose('+tactical+(index<0?'':','+index)+')'
    return '<button data-action="'+action+'" aria-pressed="'+(selected===index)+'">'+
      label+(bonus?' +'+percent(bonus)+'%':'')+'</button>'
  }).join('')
  return '<section class="attune"><label>Element for this run</label><div>'+options+
    '</div><p>Weakness +25 / 40 / 60% with 1 / 2 / 4 matching pieces. Resistance -30%. Neutral skips both. Change runes in Equipment.</p>'+
    '<details><summary>Gear families</summary><p>'+families.map((name,i)=>name+' → '+elements[i]).join(' · ')+'</p></details></section>'
}

export function affinities(m) {
  return '<span class="weakness">Weak to '+m.weak+'</span> · <span class="resist">Resists '+m.resist+'</span>'
}

export function bossPreview(area, selected) {
  const boss = byId.get(routes[area].at(-1))
  const delta = matchup(boss, selected, power(selected))
  return '<br>Boss · '+affinities(boss)+(delta ? ' ('+(delta>0?'+':'')+percent(delta)+'%)' : '')
}

export function encounterElement() {
  const r = state.run
  if (!r) return ''
  const m = byId.get(r.mob)
  const n = matchup(m, r.element, power(r.element))
  const label = elements[r.element] ?? 'Neutral'
  return '<br>'+affinities(m)+'<br>Your attack &middot; '+label+(n?(n>0?' +':' ')+percent(n)+'%':'')
}
