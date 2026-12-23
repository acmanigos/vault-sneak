import { dungeons } from '../data/dungeons.js'
import { variantPanel, signaturePanel, huntBadges } from './hunting.js'
import { areas, byId, routes, tips, monsters } from '../data/world.js'
import { trackFor, killsFor, perks } from '../data/mastery.js'
import { moves, patterns, rage } from '../data/abilities.js'
import { bossRelics } from '../data/relics.js'
import { loot } from '../data/items.js'
import { shardCount } from '../data/progression.js'
import { materialChances, gearChance, legendaryChance, relicChance } from '../data/rewards.js'
import { stats } from '../inventory/equipment.js'
import { ownedRelic, relicRemaining } from '../inventory/loot.js'
import { skillInfo } from '../combat/monsters.js'
import { state } from '../engine/state.js'
import { animatePortraits } from '../animations/portraits.js'
import { affinities } from './elements.js'
import { $, show, modal } from './controls.js'

const colors=dungeons.map(d=>d.color)
const ordinal=i=>String(i+1).padStart(2,'0')
const known=m=>state.player.seen.includes(m.id)
const count=m=>killsFor(state.player,m)
const discovered=ids=>ids.filter(id=>count(byId.get(id))).length
const meter=(v,max)=>'<progress aria-label="Mastery progress" value="'+Math.min(v,max)+'" max="'+max+'"></progress>'
const pair=(label,value)=>'<div class="bestPair"><span>'+label+'</span><b>'+value+'</b></div>'
const control=(label,action,active,css='')=>'<button class="'+css+'" data-action="'+action+
  '" aria-pressed="'+active+'">'+label+'</button>'
const portrait=m=>'<canvas aria-hidden="true" data-foe="'+m.id+'" data-mask="'+(count(m)?0:1)+'" width="144" height="104"></canvas>'
// Six pixel-cut gems per biome. Bosses wear a crown rather than a shield.
function crest(m){
  const gem=colors[m.area]
  const mark=['M6 5h2v5H6z','M4 7h6v2H4z','M5 5h4v2H5zm0 4h4v2H5z',
    'M4 6h2v2H4zm4 0h2v2H8zM6 8h2v2H6z','M5 5h1v5H5zm3 0h1v5H8z']
  const index=routes[m.area].indexOf(m.id)
  const frame=m.boss?'M1 3h2v2h2V3h1V1h2v2h1v2h2V3h2v7h-1v2H2v-2H1z':
    'M5 1h4v1h4v7h-2v2H9v2H5v-2H3V9H1V2h4z'
  const title=m.name+' · '+trackFor(m).at(-1).label
  return '<svg class="crest" viewBox="0 0 14 14" shape-rendering="crispEdges" role="img" aria-label="'+title+'"><title>'+title+
    '</title><path fill="#ffd373" d="'+frame+'"/><path fill="#442644" d="M3 4h8v5H9v2H5V9H3z"/><path fill="'+gem+
    '" d="'+(m.boss?'M6 5h2v1h1v2H8v1H6V8H5V6h1z':mark[index%mark.length])+'"/></svg>'
}

function card(m,index,selected){
  const n=count(m),steps=trackFor(m),next=steps.find(s=>s.at>n)
  const title=known(m)?m.name:'Unknown'
  return control('<span class="tileArt">'+portrait(m)+'<small>'+(m.boss?'BOSS':ordinal(index))+'</small>'+
    (!next?crest(m):'')+'</span><strong>'+title+'</strong><span class="tileCount">'+
    (n?n+' kill'+(n===1?'':'s'):known(m)?'Sighted':'Undiscovered')+'</span>'+
    meter(n,next?.at??steps.at(-1).at),'journal('+m.area+','+m.id+')',selected,'beast'+(m.boss?' chief':''))
}
function skills(m){
  const sequence=keys=>keys.map(k=>moves[k].signature?m.skill.name:moves[k].name).join(' → ')
  return '<div class="affinity">'+affinities(m)+'</div><h4>'+m.trait+'</h4><p>'+tips[m.trait]+
    '</p><h4>'+m.skill.name+'</h4><p>'+skillInfo(m.id).slice(m.skill.name.length+3)+
    '</p><p class="bestNote">Defeat for '+m.resist+' shards</p><details><summary>Tactical moves</summary><p>'+sequence(m.pattern??patterns[m.trait])+
    (m.boss?'</p><h4>Rage · ≤ '+rage.threshold+'% HP</h4><p>'+sequence(rage.pattern):'')+'</p></details>'
}
function mastery(m){
  const n=count(m),steps=trackFor(m)
  return steps.map((s,i)=>{
    const earned=n>=s.at
    const replaced=steps.slice(i+1).some(t=>t.perk===s.perk&&n>=t.at)
    return '<div class="milestone '+(replaced?'past':earned?'earned':'')+'"><b>'+s.at+'</b><span>'+
      s.label+'</span>'+(earned&&s.perk==='badge'?crest(m):earned?'✓':'◇')+'</div>'
  }).join('')+'<p class="bestNote">'+(m.boss?'Bank bonus loot by extracting.':'Damage tiers replace one another. Fractions carry over to future fights.')+'</p>'
}
function lootPanel(m){
  const p=state.player, relic=bossRelics.find(x=>x.boss===m.id)
  const owned=relic&&ownedRelic(relic)!==undefined
  const paths=m.boss?['Normal','Elite',...(m.area>=3?['Apex']:[])]:['Room 1','Room 2','Elite']
  const values=paths.map((label,i)=>{
    const run={room:m.boss?3:i?2:1,mob:m.id,elite:m.boss?i>0:i===2,apex:m.boss&&i===2}
    return {gear:gearChance(p,run),special:legendaryChance(p,run),shards:shardCount(run),
      relic:relic&&!owned?(relicRemaining(relic)===1?100:relicChance(p,run,true))+'%':'—'}
  })
  const line=(name,key,suffix='')=>'<tr><th scope="row">'+name+'</th>'+values.map(v=>'<td>'+v[key]+suffix+'</td>').join('')+'</tr>'
  const bonuses=perks(p,m,count(m)+1)
  const chances=materialChances(m.area,stats()[4])
  return '<table><thead><tr><th>Reward</th>'+paths.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+
    line(m.resist+' shards','shards')+line('Gear','gear','%')+line('Named gear','special','%')+
    (relic?line('Relic','relic'):'')+'</tbody></table>'+
    (relic?'<h4>'+relic.name+'</h4><p>'+(owned?'Owned · duplicate drops paused.':'Separate roll · guaranteed within '+relicRemaining(relic)+' extracted kills.')+'</p>':'')+
    signaturePanel(m)+(bonuses.gold?pair('Bonus gold','+'+bonuses.gold):'')+
    (bonuses.bonus?pair(loot[dungeons[m.area].material],'+'+bonuses.bonus):'')+
    '<details><summary>Materials per roll</summary>'+chances.map((c,i)=>pair(loot[i],c<.01?'&lt;0.01%':+c.toFixed(2)+'%')).join('')+
    (bonuses.material?'<p>+1 copy per 10 kill rolls.</p>':'')+'</details>'+
    '<p class="bestNote">Next kill with current gear and guarantees. Named gear replaces regular gear. Extract to keep loot.</p>'
}
function profile(m,tab){
  const n=count(m),next=trackFor(m).find(s=>s.at>n)
  const caption=next?next.label:'Mastered'
  const head='<div class="bestHero">'+portrait(m)+'<div><small>'+(m.boss?'Dungeon boss':'Regular monster')+
    '</small><h3>'+(known(m)?m.name:'Unknown')+'</h3><b>'+n+' kill'+(n===1?'':'s')+'</b></div></div>'
  const progress='<div class="bestNext">'+pair(caption,next?n+' / '+next.at:crest(m))+
    meter(n,next?.at??trackFor(m).at(-1).at)+'</div>'
  if(!known(m))return head+progress+'<div class="sealed"><span>◇</span><h4>Undiscovered</h4><p>'+
    (m.boss?'Reach room 3':'Explore rooms 1 and 2')+' in '+areas[m.area]+'. Defeat this foe to reveal its colors.</p></div>'
  return head+progress+'<div class="bestTabs">'+['Skills','Loot','Mastery','Variants'].map((name,i)=>
    control(name,'journal('+m.area+','+m.id+','+i+')',tab===i)).join('')+'</div>'+
    '<div class="bestInfo">'+[skills,lootPanel,mastery,variantPanel][tab](m)+'</div>'
}
export function journal(area,id,tab=0){
  const recent=state.run?.mob??state.player.seen.at(-1)
  area??=byId.get(recent)?.area??0
  const ids=routes[area]
  if(!ids||![0,1,2,3].includes(tab))return
  id??=ids.includes(recent)?recent:ids.find(k=>known(byId.get(k)))??ids[0]
  if(!ids.includes(id))return
  const m=byId.get(id),root=$('body')
  const previous=document.activeElement?.dataset?.action
  const scroll=modal.open&&root.querySelector?.('.bestiary')?modal.scrollTop:0
  const total=monsters.filter(count).length
  const mastered=monsters.filter(v=>perks(state.player,v).badge).length
  const tabs=areas.map((name,i)=>control('<small>'+ordinal(i)+'</small><span>'+name+'</span>','journal('+i+')',i===area)).join('')
  show('Bestiary','<div class="bestiary" style="--biome:'+colors[area]+'">'+
    '<div class="bestStats"><span>'+total+' / '+monsters.length+' discovered</span><span>✦ '+mastered+' mastered</span></div>'+
    huntBadges()+'<div class="bestAreas">'+tabs+'</div><div class="bestLayout"><div><div class="bestRegion">'+pair(areas[area],discovered(ids)+' / '+ids.length)+'</div>'+
    '<div class="bestGrid">'+ids.map((k,i)=>card(byId.get(k),i,id===k)).join('')+'</div></div>'+
    '<div class="bestProfile">'+profile(m,tab)+'</div></div></div>')
  if(previous)Array.from(root.querySelectorAll?.('button')??[]).find(b=>b.dataset.action===previous)?.focus({preventScroll:true})
  modal.scrollTop=scroll
  animatePortraits(root)
}
