import { market, shift, purchase, collect, income } from '../engine/hideout.js'
import { state } from '../engine/state.js'
import { render } from './presentation.js'
import { button, row, show, modal } from './controls.js'
import { strikeDamage } from '../characters/effects.js'
import { tree, talent, skillEffects } from '../characters/skills.js'
import { currentHero } from '../engine/progression.js'
import { stats, trade } from '../inventory/equipment.js'

export function villageTools(p){
  const ready=income(p).dust>0
  return '<div class=baseTools>'+button('Merchant','merchant()')+
    button('Train '+p.level+'/5','practice()')+
    button(ready?'Collect •':'Income','vaultIncome()',ready?'mint':'')+'</div>'
}
export function merchant(period,index){
  if(state.run)return
  const p=state.player
  let note=''
  if(index!==undefined){
    note=purchase(p,period,index)?'Purchase stored in Stash.':'Offer unavailable. Check the current stock.'
    render()
  }
  const m=market(p)
  const until=new Date((m.period+1)*shift).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})
  show('Night merchant','<label>'+p.gold+' GOLD</label><p>One purchase per offer. Stock rotates every six hours. Next change at '+until+'. Sell materials in Stash.</p>'+
    (note?'<p role=status>'+note+'</p>':'')+'<div class=line>'+m.offers.map((offer,i)=>{
      const sold=m.sold&(1<<i)
      return row(offer.name,'',button(sold?'Sold':offer.price+' gold','merchant('+m.period+','+i+')','',!!sold||p.gold<offer.price))
    }).join('')+'</div>')
}
export function vaultIncome(claim=false){
  if(state.run)return
  const p=state.player,started=p.incomeAt!==undefined
  const paid=claim&&collect(p)
  if(paid)render()
  const {hours,gold,dust}=income(p)
  show('Hideout income','<p>Earn 10 gold and 1 forge dust every two hours, even while away. Storage holds eight hours.</p>'+
    '<div class=line><label>'+Math.floor(hours/2)+' / 4 deliveries</label><progress max="4" value="'+dust+'"></progress>'+
    '<p>'+gold+' gold · '+dust+' dust</p></div>'+
    (paid?'<p role=status>'+(started?'Collected and stored.':'Production started.')+'</p>':'')+
    '<div class=actions>'+button(p.incomeAt===undefined?'Start production':'Collect','vaultIncome(true)','mint',p.incomeAt!==undefined&&!dust)+'</div>')
}
export function practice(armor=0,life=100,skill=-2){
  if(state.run||![0,1].includes(armor)||![25,100].includes(life))return
  const p=state.player,[atk,hp]=stats(),level=p.level,cost=30*(level+1)
  const base=Math.max(1,atk-(currentHero().traits.pierce?0:armor))
  const hit=i=>i===-1?base:strikeDamage(skillEffects(i),base,atk,{life,max:100})
  const ids=[-1,...tree().bar]
  const name=i=>i===-1?'Basic attack':talent(i).name
  const title=ids.includes(skill)?name(skill)+' · '+hit(skill)+' damage':'Choose a strike'
  show('Training grounds','<label>Level '+level+'/5 · '+hp+' max HP · '+p.gold+' gold</label>'+
    row('Permanent training','+1 HP per level',button(level===5?'Max':cost+' gold','trainBase()','',level===5||p.gold<cost))+
    '<div class=line><label>Practice dummy</label><p>Test equipped skills with no costs or cooldowns. Raw damage excludes crits, elements, mastery and combat triggers.</p>'+
    '<div class=actions>'+button(armor?'Armored':'Unarmored','practice('+(1-armor)+','+life+')')+
    button(life+'% HP','practice('+armor+','+(125-life)+')')+'</div>'+
    '<h3 class=dummyHit role=status><svg viewBox="0 0 32 34" shape-rendering="crispEdges" aria-hidden="true"><path fill="#bc8051" d="M3 14h26v4H3zM14 8h4v23h-4zM7 30h18v3H7z"/><path fill="#edbb75" d="M10 1h12v10H10z"/><path fill="#563444" d="M12 5h2v2h-2zM18 5h2v2h-2z"/><path fill="'+(armor?'#96a8c8':'#9b5942')+'" d="M8 12h16v11l-8 5-8-5z"/><path fill="#f8dc96" d="M16 13l6 6-6 6-6-6z"/><path fill="#b3344e" d="M16 16l3 3-3 3-3-3z"/></svg>'+title+'</h3>'+ids.map(i=>row(name(i),hit(i)+' damage',
      button('Strike','practice('+armor+','+life+','+i+')'))).join('')+'</div>')
}
export function trainBase(){
  if(state.run)return
  modal.close()
  trade(-1)
  practice()
}
