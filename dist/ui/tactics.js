import { skillInfo } from '../combat/monsters.js'
import { statuses } from '../data/statuses.js'
import { ability,passives } from '../data/abilities.js'
import { modifier,plan } from '../combat/tactics.js'
import { state } from '../engine/state.js'
import { currentHero,tree } from '../engine/progression.js'

export function tacticalGuide(){
  const h=state.player.hero
  const list=tree().bar.map(i=>'<p><b>'+currentHero().skills[i].name+'</b> · '+(ability(h,i)?.text??'Standard effect')+'</p>').join('')
  return '<section class="combatGuide"><label>'+currentHero().name+' · Tactical</label><p>'+passives[h].text+'</p>'+list+
    '<details><summary>Status guide</summary>'+Object.values(statuses).map(s=>'<p>'+s.icon+' <b>'+s.label+'</b> · '+s.rule+'</p>').join('')+
    '<p>Effects expire after the affected fighter acts. Elite guards have a modifier. Bosses enter rage at half health.</p></details></section>'
}
export function badges(){
  const r=state.run
  if(!r?.tactical||r.clear)return ''
  const tags=['Tactical',modifier(r)?.name,r.enraged?'Rage':null].filter(Boolean)
  const items=['hero','foe'].map(side=>{
    const active=r.effects.filter(e=>e.side===side)
    if(!active.length)return ''
    return '<div class="effectRow"><b>'+(side==='hero'?'You':'Foe')+'</b>'+active.map(e=>{
      const s=statuses[e.id]
      return '<span title="'+s.rule+'">'+s.icon+' '+s.label+(e.amount>1?' ×'+e.amount:'')+' · '+e.turns+'T</span>'
    }).join('')+'</div>'
  }).join('')
  const events=(state.combatLog??[]).map(e=>(e.side==='hero'?'You':'Foe')+' · '+
    (statuses[e.id]?.label??e.id)+(e.amount>0&&statuses[e.id]?' applied':e.amount?' '+(e.amount>0?'+':'')+e.amount:''))
  return '<section class="combatGuide"><label>'+tags.join(' · ')+'</label>'+items+
    (events.length?'<p role="status">'+events.join(' / ')+'</p>':'')+'</section>'
}
export function nextHint(){
  const move=plan(state.run)
  return '<br><b style="color:#ffcf78">Next · '+(move.signature?skillInfo(state.run.mob):move.name)+'</b>'+
    (move.apply??[]).map(e=>' · '+statuses[e.id].label+' '+e.turns+'T').join('')
}
