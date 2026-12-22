import { elements, strength, matchup } from '../data/elements.js'
import { gear, families } from '../data/items.js'
import { byId, routes } from '../data/world.js'
import { state } from '../engine/state.js'

function power(index) {
  return strength(index, state.player.wear, gear)
}

export function elementPicker(selected) {
  const options = ['Neutral', ...elements].map((label, i) => {
    const index = i - 1
    const bonus = power(index)
    if (index >= 0 && !bonus) return ''
    const action = index < 0 ? 'choose(true)' : 'choose(true,' + index + ')'
    return '<button data-action="'+action+'" aria-pressed="'+(selected===index)+'">'+
      label+(bonus?' +'+bonus:'')+'</button>'
  }).join('')
  return '<section class="attune"><label>Element for this run</label><div>'+options+
    '</div><p>Equip one piece for +1 against weaknesses or two matching pieces for +2. Resistance reduces damage by 1. Neutral skips both.</p>'+
    '<details><summary>Gear families</summary><p>'+families.map((name,i)=>name+' → '+elements[i]).join(' · ')+'</p></details></section>'
}

export function affinities(m) {
  return '<span class="weakness">Weak to '+m.weak+'</span> · <span class="resist">Resists '+m.resist+'</span>'
}

export function bossPreview(area, selected) {
  const boss = byId.get(routes[area].at(-1))
  const delta = matchup(boss, selected, power(selected))
  return '<br>Boss · '+affinities(boss)+(delta ? ' ('+(delta>0?'+':'')+delta+')' : '')
}

export function encounterElement() {
  const r = state.run
  if (!r?.tactical) return ''
  const m = byId.get(r.mob)
  const n = matchup(m, r.element, power(r.element))
  const label = elements[r.element] ?? 'Neutral'
  return '<br>'+affinities(m)+'<br>Your attack · '+label+(n>0?' +'+n:n<0?' −1':'')
}
