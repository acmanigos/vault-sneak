import { colors, loot, value } from '../data/items.js'
import { button } from './controls.js'

const symbols={
  Gear:'M1 1h3l9 9 1-1 1 1-2 2 2 2-1 1-2-2-2 2-1-1 1-1L1 4zM12 1h3v3l-5 5-3-3zM1 10l1-1 2 2 2-2 1 1-2 2 2 2-1 1-2-2-2 2-1-1 2-2z',
  Stash:'M2 3h12v1h1v5H9V7H7v2H1V4h1zm-1 7h6v2h2v-2h6v4H1z',
  Forge:'M1 4h9V3h5v3h-2v2h-3v3h2v2H4v-2h2V8H4V7H2V6H1z',
  Base:'M1 2h2v2h2V2h2v5h2V2h2v2h2V2h2v12H9v-4H7v4H1z',
  book:'M1 2h5v1h1v11H6v-1H1zm8 1h1V2h5v11h-5v1H9z',
  door:'M4 1h8v2h2v12h-4V7H9V6H7v1H6v8H2V3h2z'
}
export function icon(key){
  return '<svg class="hudIcon" aria-hidden="true" viewBox="0 0 16 16"><path fill="currentColor" d="'+symbols[key]+'"/></svg>'
}

export function inventoryTabs(active){
  return '<nav aria-label="Hideout">'+['Gear','Stash','Forge','Base'].map((name,i)=>
    '<button data-action="switchTab('+i+')" aria-pressed="'+(active===i)+'" class="'+(active===i?'sel':'')+'">'+icon(name)+name+'</button>'
  ).join('')+'</nav>'
}

export function roomTrack(room,clear){
  return '<span class=roomTrack aria-hidden=true>'+[1,2,3].map(n=>
    '<i class="'+(n<room||n===room&&clear?'done':room===n?'here':'')+'"></i>').join('')+'</span>'
}

export function health(name,hp,max,enemy=false){
  return '<div class="health '+(enemy?'foe':'hero')+'"><div><b>'+name+'</b><span>'+hp+' / '+max+' HP</span></div>'+
    '<progress aria-label="'+name+' HP" value="'+hp+'" max="'+max+'"></progress></div>'
}

export function haulList(bag,bet){
  if(!bag.length)return '<p>Your bag is empty.</p>'
  const counts=new Map()
  for(const id of bag)counts.set(id,(counts.get(id)??0)+1)
  const last=bag.at(-1)
  return '<div class=haulList>'+Array.from(counts,([id,n])=>
    '<div class=row><b style="color:'+colors[id]+'">'+loot[id]+'</b><span>x'+n+'</span><small>Sell '+value[id]+' each</small></div>'
  ).join('')+'</div>'+(bet?'':'<div class=actions>'+button('Gamble last item','gamble()')+
    '</div><p class=hint>Risk 1 '+loot[last]+' and '+Math.ceil(value[last]/2)+' gold for a new roll. 50% chance of losing both.</p>')
}
