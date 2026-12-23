import { contracts, variants, shinyLimit, signatureLimit, signatures, signatureOf, signatureRow, ancientPrize } from '../data/hunting.js'
import { hunting, contract, ownsSignature } from '../engine/hunting.js'
import { loot, slots, labels } from '../data/items.js'
import { state } from '../engine/state.js'
import { rebuild } from '../inventory/equipment.js'
import { render } from './presentation.js'
import { button, show, modal } from './controls.js'

// Slot silhouettes, cut gems and trim use the permanent monster ID.
const shapes=[
  'M12 1h3v4L7 12 4 9zM2 8h2l5 5v2H7l-2-2-2 2H1v-2l2-2z',
  'M1 5l4-3 3 3 3-3 4 3v3h-2v6H3V8H1z',
  'M8 1l6 7-6 7-6-7z','M3 3h10v2h2v9h-4v-4H5v4H1V5h2z',
  'M3 3h2v3h1V2h2v4h1V1h2v5h1V3h2v8h-2v4H5v-3H3v-2H1V7h2z',
  'M6 1h8v12H2v-3h2V8h2z','M3 4h10v2h2v7h-2v2H3v-2H1V6h2zm2 4v4h6V8z',
  'M1 2h2v3h2v2h6V5h2V2h2v5h-2v2h-2v4H9v2H7v-2H5V9H3V7H1z'
]
export function sigil(item){
  const hue=item.id*137%360,y=item.slot===6?5:8
  const shape=item.id===20?'M1 3l4 4 3-6 3 6 4-4v10H1z':shapes[item.slot]
  const gem=['M0 -3l3 3-3 3-3-3z','M-2 -2h4v4h-4z','M-1 -3h2v2h2v2h-2v2h-2v-2h-2v-2h2z'][item.id%3]
  return '<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges">'+
    '<path fill="hsl('+hue+' 64% 64%)" stroke="#ffdf96" stroke-width=".7" fill-rule="evenodd" d="'+shape+'"/>'+
    '<g transform="translate(8 '+y+')"><path fill="hsl('+((hue+155)%360)+' 95% 70%)" stroke="#251830" d="'+gem+'"/>'+
    '<path fill="#fff" d="M-1 -1h1v1h-1z"/></g></svg>'
}
export const gearArt=(row,fallback)=>signatureOf(row)?sigil(signatureOf(row)):fallback
export function signaturePanel(m){
  const item=signatures.get(m.id)
  if(!item)return ''
  const p=state.player,remaining=signatureLimit-(p.hunting?.foes[m.id]?.misses??0)
  const stats=signatureRow(item).slice(5).map((v,i)=>v?'+'+v+' '+labels[i]:'').filter(Boolean)
  return '<div class=signature><div>'+sigil(item)+'<div><label>Signature / '+slots[item.slot]+'</label><b>'+item.name+'</b></div></div>'+
    '<p>'+stats.join(' &middot; ')+'</p><p>'+item.description+'</p><p class=gold>'+
    (ownsSignature(p,m.id)?'Owned / duplicates paused':'Hunts only / guaranteed within '+remaining+' eligible kill'+(remaining===1?'':'s'))+'</p></div>'
}
export function variantPanel(m){
  const f=state.player.hunting?.foes[m.id]
  return '<h4>Hunt encounters</h4><div class=variantGrid>'+variants.map((v,i)=>{
    const seen=f?.seen&(1<<i)
    return '<div style="--tone:'+v.color+'"><canvas width="115" height="94" data-foe="'+m.id+'" data-mask="'+(seen?0:1)+'" data-variant="'+i+'"></canvas>'+
      '<b>'+v.name+'</b><small>'+(seen?f.kills[i]+' killed':'Unseen')+'</small></div>'
  }).join('')+'</div><h4>Base rates</h4><table><thead><tr><th>Form</th><th>Encounter</th><th>Signature</th></tr></thead><tbody>'+
    variants.map(v=>'<tr><th style="color:'+v.color+'">'+v.name+'</th><td>'+v.weight+'%</td><td>'+v.drop+'%</td></tr>').join('')+
    '</tbody></table>'+signaturePanel(m)
}
export function huntLabel(){
  const h=state.player.hunting
  const ready=contracts.filter(job=>{
    const entry=h?.jobs[job.key]
    return entry&&!entry.claimed&&entry.progress===job.goal
  }).length
  return ready?'Hunts ('+ready+')':h?.enabled?'Hunts &#10003;':'Hunts'
}
function badge(job){
  const marks={moss:'M2 9h2V7h2V5h1V2h2v3h1v2h2v2h2v2H9v3H7v-3H2z',
    shine:'M8 1l2 5 5 2-5 2-2 5-2-5-5-2 5-2z',
    frost:'M7 1h2v5l4-3 1 2-4 3 4 3-1 2-4-3v5H7v-5l-4 3-1-2 4-3-4-3 1-2 4 3z',
    ancient:'M2 3l4 4 2-5 2 5 4-4v9H2z'}
  return '<span class=huntBadge><svg aria-hidden="true" viewBox="0 0 16 16"><path fill="currentColor" d="'+marks[job.key]+'"/></svg>'+job.badge+'</span>'
}
export function huntBadges(){
  const h=state.player.hunting
  const earned=contracts.filter(job=>h?.jobs[job.key]?.claimed)
  return earned.length?'<div class=huntBadges>'+earned.map(badge).join('')+'</div>':''
}
function listing(job,i){
  const entry=state.player.hunting?.jobs[job.key],n=entry?.progress??0
  const reward=job.gold+' gold + '+(job.prize?ancientPrize.name:job.qty+' '+loot[job.material])
  const action=!entry?button('Accept','huntJob('+i+',false)'):
    entry.claimed?badge(job):n===job.goal?button('Claim','huntJob('+i+',true)','mint'):'<b class=green>Active</b>'
  return '<div class="huntJob"><div class=row><b>'+job.target+'</b>'+action+'</div>'+
    '<div class=row><progress aria-label="'+job.target+'" max="'+job.goal+'" value="'+n+'"></progress><small>'+n+'/'+job.goal+'</small></div>'+
    '<small>'+reward+'</small></div>'
}
export function huntBoard(){
  if(state.run)return
  const h=state.player.hunting,on=!!h?.enabled
  const earned=contracts.filter(j=>h?.jobs[j.key]?.claimed).length
  const dry=h?.dry??0
  const scroll=modal.open?modal.scrollTop:0
  show('Hunting Board','<div class=huntBoard><div class=row><label>RARE ENCOUNTERS</label>'+
    button(on?'On / Pause':'Off / Enable','huntToggle()',on?'mint':'cta')+'</div>'+
    '<p>Accept a contract to enable hunts in Classic and Tactical. Kills count even on defeat. Extract to keep gear.</p>'+
    '<div class=shinyTrack><div class=row><b>&#10022; Shiny trail</b><span>'+(dry===shinyLimit?'Next encounter!':dry+' / '+shinyLimit)+'</span></div>'+
    '<progress aria-label="Encounters since shiny" value="'+dry+'" max="'+shinyLimit+'"></progress></div>'+
    '<details><summary>Variants and signature drops</summary>'+variants.map(v=>'<p><b style="color:'+v.color+'">'+v.name+' '+v.weight+'%</b> &middot; '+v.detail+
      (v.gold?' / +'+v.gold+' gold':'')+' / '+v.drop+'% signature</p>').join('')+
    '<p>After '+shinyLimit+' misses the next hunt is shiny. Each monster guarantees its signature by kill '+signatureLimit+'. Owned signatures stop dropping. Elite and Apex paths keep their own bonuses.</p></details>'+
    '<div class="row huntTitle"><label>CONTRACTS</label><small>'+earned+' / '+contracts.length+' badges</small></div>'+
    contracts.map(listing).join('')+'</div>')
  modal.scrollTop=scroll
}
export function huntToggle(){
  if(state.run)return
  const h=hunting(state.player)
  h.enabled=!h.enabled
  render()
  huntBoard()
}
export function huntJob(i,claim){
  if(state.run||!contract(state.player,i,claim))return
  if(claim){
    rebuild()
    state.msg=contracts[i].badge+' earned! Rewards banked.'
  }
  render()
  huntBoard()
}
