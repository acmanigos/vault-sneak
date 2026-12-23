import { affinity, bonuses, build, elements, percent, tier } from '../data/elements.js'
import { gear, labels } from '../data/items.js'
import { state } from '../engine/state.js'
import { button } from './controls.js'

const hues=['#ff996c','#93dafa','#90e0a6','#b9a6ff','#ffd779','#ef9ece']
export const mark=i=>'<i class="runeMark" style="color:'+hues[i]+'" aria-hidden="true"></i>'
const describe=([stat,n])=>'+'+n+' '+labels[stat]
const current=(wear=state.player.wear)=>build(wear,gear,state.player.runes)
const name=(i,n)=>elements[i]+' x'+n+' (+'+percent(tier(n))+'% vs weak)'

export function buildPanel(){
  const {counts}=current()
  const active=counts.map((n,i)=>n>=2?name(i,n)+' &middot; '+
    bonuses[i].slice(0,tier(n)-1).map(describe).join(' / '):'').filter(Boolean)
  return '<div class="setnote">'+active.join('<br>')+'</div>'+
    '<details class="line"><summary>Element builds &middot; 2 / 4 pieces</summary>'+
    '<p>Inspect gear to change its rune. Bonuses stack across elements. Pick one attack element on the map.</p>'+
    elements.map((e,i)=>'<p>'+mark(i)+'<b>'+e+' x'+counts[i]+'</b> &middot; '+
      bonuses[i].map(describe).join(' / ')+'</p>').join('')+'</details>'
}

export function buildChange(id){
  const wear=state.player.wear.slice()
  wear[gear[id][1]]=id
  const before=current(),after=current(wear)
  return after.counts.flatMap((n,i)=>{
    const old=tier(before.counts[i]),next=tier(n)
    if(old===next)return []
    const effects=bonuses[i].slice(Math.max(0,Math.min(old,next)-1),Math.max(old,next)-1)
    return [name(i,n)+(effects.length?(old>next?' loses ':' gains ')+effects.map(describe).join(' / '):'')]
  })
}

export function runePanel(id){
  const p=state.player,active=affinity(id,gear,p.runes)
  return '<details class="line"><summary>Rune &middot; '+elements[active]+'</summary>'+
    '<p>Spend 1 shard to change the rune. Reset free, no refund. Family and upgrades stay. Hunt resistant foes for shards.</p>'+
    '<div class="actions">'+elements.map((e,i)=>{
      const native=i===gear[id][2],qty=p.shards?.[i]??0
      return button(mark(i)+e+(i===active?' (active)':native?' (free)':' x'+qty),
        'tuneGear('+id+','+i+')',i===active?'mint':'',i===active||(!native&&!qty))
    }).join('')+'</div></details>'
}
