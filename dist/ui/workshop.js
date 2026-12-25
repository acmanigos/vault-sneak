import { elements } from '../data/elements.js'
import { colors, extras, families, gear, loot, rarity, recipes, slots, value } from '../data/items.js'
import { state } from '../engine/state.js'
import { render } from './presentation.js'
import { button } from './controls.js'
import { bonus, compare, glyph } from './gear.js'

const groups=[[0],[1,3,4,5],[2,6,7]]
const paths=[
  'M2 13 8 5h12l2 7-6 7H4z M4 13h11l5-6 M15 13l1 6',
  'M5 3h12l2 4-2 2v8l2 4H5l2-4V9L5 7z M7 10l10-3 M7 14l10-3 M7 18l10-3',
  'M12 2 21 10 12 22 3 10z M3 10h18 M12 2l-4 8 4 12 4-12z',
  'M12 1 15 8 22 10 16 14 17 22 12 17 6 22 7 14 2 10 9 8z M12 1v16',
  'M3 6l5 5 4-8 4 8 5-5-2 13H5z M5 16h14',
  'M12 21 3 12 2 7 6 3 12 6 18 3 22 7 21 12z M12 6l-3 5 3 10 3-10z'
]
function gem(i){
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[i]+'" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>'
}
function entry(a,i){
  const p=state.player
  const index=i<recipes?i:recipes+p.relics.findIndex(r=>r?.[0]===a[0])
  const owned=i<recipes?p.owned.includes(i):index>=recipes
  return {a,i,index,owned,ready:!owned&&p.stash[a[2]]>=a[3]&&p.gold>=a[4]}
}
function detail({a,i,index,owned,ready}){
  const [name,slot,tier,qty,cost]=a,p=state.player
  const action=i<recipes?'craft('+i+')':'forgeExtra('+(i-recipes)+')'
  const craft=owned?button('View gear','inspectGear('+index+')'):
    button('Craft',action,'mint',!ready)
  return '<div class=blueprint><div class=row><span class=stamp style="color:'+colors[tier]+'">'+glyph(slot)+
    '</span><div class=grow><label>'+slots[slot]+' · '+families[tier]+' set</label><h3>'+name+'</h3></div></div>'+
    '<p>'+bonus(a)+'</p>'+(owned?'':'<div class=delta>'+compare(a)+'</div>')+
    '<div class="row bill"><div>'+(owned?'<span class=green>Already crafted</span>':
    '<b class="'+(p.stash[tier]<qty?'danger':'green')+'">'+loot[tier]+' '+p.stash[tier]+'/'+qty+
    '</b><br><b class="'+(p.gold<cost?'danger':'gold')+'">'+cost+' gold</b>')+'</div>'+craft+'</div></div>'
}
export function forgePanel(){
  const all=gear.slice(0,recipes).concat(extras).map(entry)
  const ready=all.filter(it=>it.ready)
  const group=state.recipeGroup??0
  const list=group===3?ready:all.filter(it=>groups[group].includes(it.a[1]))
  const chosen=list.find(it=>it.i===state.recipeId)??list.find(it=>it.ready)??list[0]
  return '<div class=bench><div class=row><label>FORGE</label><small>'+ready.length+' ready to craft</small></div>'+
    '<div class=categories>'+['Weapons','Armor','Trinkets','Ready'].map((s,i)=>
      button(s,'recipeGroup('+i+')',group===i?'active':'')).join('')+'</div>'+
    (chosen?'<div class="patterns '+(list.length===4?'four':'')+'">'+list.map(it=>'<button aria-pressed="'+(chosen===it)+'" data-action="pickRecipe('+group+','+it.i+')" style="--ink:'+colors[it.a[2]]+'">'+
      glyph(it.a[1])+'<b>'+it.a[0]+'</b><small class="'+(it.ready?'green':'')+'">'+
      (it.owned?'Owned':it.ready?'Ready':'Missing')+'</small></button>').join('')+'</div>'+detail(chosen):
      '<p>Nothing ready yet. Choose a category to see the materials you need.</p>')+'</div>'
}
export function pickRecipe(group,id){
  if(state.run||state.tab!==2||![0,1,2,3].includes(group))return
  const scroll=document.querySelector('.patterns')?.scrollTop??0
  state.recipeGroup=group
  state.recipeId=id
  render()
  const grid=document.querySelector('.patterns')
  if(grid&&id!==undefined)grid.scrollTop=scroll
}
export function selectMaterial(i){
  if(state.run||state.tab!==1||!loot[i])return
  state.material=i
  render()
}
export function stashPanel(){
  const p=state.player,selected=state.material??Math.max(0,p.stash.findIndex(n=>n>0))
  const uses=gear.slice(0,recipes).concat(extras).filter(a=>a[2]===selected)
  return '<div class=bench><div class=row><label>MARKET</label>'+button('Buy goods','merchant()')+'</div><div class="line row"><label>CRAFTING MATERIALS</label><small>'+p.stash.reduce((a,b)=>a+b,0)+' total</small></div>'+
    '<div class=materials>'+loot.map((name,i)=>'<button data-action="selectMaterial('+i+')" aria-pressed="'+(selected===i)+'" style="--ink:'+colors[i]+'">'+gem(i)+'<span>'+name+'</span><b>'+p.stash[i]+'</b></button>').join('')+
    '</div><div class="row market"><div class=grow><b style="color:'+colors[selected]+'">'+loot[selected]+'</b> · '+rarity[selected]+
    '<p>'+uses.map(a=>a[0]).join(' · ')+'</p></div>'+button('Sell 1 · '+value[selected]+'g','trade('+selected+')','',!p.stash[selected])+
    '</div><div class=line><div class=row><label>FORGE SHARDS</label>'+button('Journal','journal()')+'</div>'+
    '<div class=shardGrid>'+elements.map((name,i)=>'<span><i></i>'+name+'<b>'+(p.shards?.[i]??0)+'</b></span>').join('')+
    '</div><p>Use matching shards for weapon upgrades from +4.</p></div>'+
    '<div class="line dust"><div class=row><label>FORGE DUST</label><b class=gold>'+(p.dust??0)+'</b></div>'+
    '<p>Dismantle spare gear for dust. Spend it on Reforge in Gear.</p></div></div>'
}
