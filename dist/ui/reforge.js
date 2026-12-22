import { gear, labels } from '../data/items.js'
import { state } from '../engine/state.js'
import { weapon } from '../inventory/equipment.js'
import { price, rollForge, resolveForge } from '../inventory/reforge.js'
import { persist } from '../saves/storage.js'
import { button, modal, show } from './controls.js'
import { inspectGear, render } from './presentation.js'

const owns=id=>!state.run&&Number.isInteger(id)&&state.player.owned.includes(id)
const line=([stat,n])=>'+'+n+' '+labels[stat]
export function forgeLink(id){
  const record=state.player.forges?.[id]
  const summary=record?.current?.map(line).join(' · ')||'Add two bonus stats'
  return '<div class=line><label>REFORGE · '+(record?.count??0)+' ROLLS</label><p>'+
    summary+'</p>'+button(record?.offer?'Review saved roll':'Reforge','forgeView('+id+')','mint')+'</div>'
}
function comparison(id,record){
  const before=weapon(id),after=weapon(id,record.offer)
  const locked=record.offer[record.lock]?.[0]
  const rows=labels.map((label,k)=>{
    const a=before[k+5]||0,b=after[k+5]||0
    if(!a&&!b)return ''
    const style=b>a?'green':b<a?'danger':''
    return '<tr><th>'+label+(k===locked?' · Locked':'')+'</th><td>'+a+
      '</td><td class="'+style+'">'+b+(b>a?' ↑':b<a?' ↓':'')+'</td></tr>'
  }).join('')
  return '<p>Rolled '+record.offer.map(line).join(' · ')+'</p>'+
    '<table class=forgeStats><thead><tr><th>Item stat</th><th>Current</th><th>New</th></tr></thead><tbody>'+
    rows+'</tbody></table><p>Already paid. Closing saves this choice for later.</p><div class=actions>'+
    button('Keep original','forgeChoice('+id+',false)')+
    button('Accept new stats','forgeChoice('+id+',true)','mint')+'</div>'
}
export function forgeView(id,lock=-1){
  if(!owns(id))return
  const p=state.player,record=p.forges?.[id]
  const title=weapon(id)[0]
  let body='<label>REFORGE · '+(record?.count??0)+' ROLLS</label>'
  if(record?.offer)body+=comparison(id,record)
  else{
    if(!record?.current||![-1,0,1].includes(lock))lock=-1
    const {gold,dust}=price(gear[id][2],lock)
    body+='<p>Roll Crit or Drain, plus Stealth or Dex. Only these two bonuses change. Base stats, upgrades and passives stay.</p>'
    if(record?.current){
      body+='<div class=line><label>LOCK ONE BONUS · +1 DUST</label><div class=actions>'+
        ['No lock',...record.current.map(line)].map((text,i)=>
          button(text,'forgeView('+id+','+(i-1)+')',lock===i-1?'mint':'')).join('')+'</div></div>'
    }
    body+='<div class=line><b>Balance · '+p.gold+' gold · '+(p.dust??0)+' dust</b>'+
      '<p>Pay once to preview. Keeping your original stats costs the same.</p><div class=actions>'+
      button('Roll · '+gold+' gold + '+dust+' dust','forgeRoll('+id+','+lock+')','cta',
        p.gold<gold||(p.dust??0)<dust)+'</div>'+
      ((p.dust??0)<dust?'<p>Dismantle unequipped loot in Gear to get forge dust.</p>':'')+'</div>'
  }
  show(title,body+'<div class=line>'+button('Back to gear','inspectGear('+id+')')+'</div>')
  modal.scrollTop=0
}
function commit(id,change){
  if(!owns(id))return false
  const p=state.player
  const updated={...p,forges:{...p.forges}}
  if(p.forges?.[id])updated.forges[id]={...p.forges[id]}
  if(!change(updated))return false
  state.player=updated
  if(!persist()){
    state.player=p
    show('Reforge paused','<p>Could not save. No changes made. Check the save status before retrying.</p>')
    return false
  }
  render()
  return true
}
export function forgeRoll(id,lock){
  if(commit(id,p=>rollForge(p,id,gear[id][2],lock)))forgeView(id)
}
export function forgeChoice(id,accept){
  if(commit(id,p=>resolveForge(p,id,accept))){
    inspectGear(id,accept?'New bonuses applied.':'Original stats kept.')
    modal.scrollTop=0
  }
}
