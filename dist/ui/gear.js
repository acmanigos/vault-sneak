import { signatureOf } from '../data/hunting.js'
import { gearArt } from './hunting.js'
import { forgeLink } from './reforge.js'
import { dustYield } from '../inventory/reforge.js'
import { bossRelics, relicOf } from '../data/relics.js'
import { economy, upgradeOffer } from '../data/progression.js'
import { monsters, areas } from '../data/world.js'
import { inscribe } from '../inventory/runes.js'
import { buildChange, buildPanel, mark, runePanel } from './builds.js'
import { elements } from '../data/elements.js'
import { colors, families, gear, labels, legends, loot, rarity, recipes, slots } from '../data/items.js'
import { state } from '../engine/state.js'
import { equip, sets, weapon, rebuild } from '../inventory/equipment.js'
import { named } from '../inventory/loot.js'
import { bulkEligible, dismantle, salvagePlan } from '../inventory/salvage.js'
import { render } from './presentation.js'
import { $, button, row, show, modal } from './controls.js'

function styled(a){
  return '<span style="color:'+colors[a[2]]+'">'+a[0].replaceAll('&','&amp;').replaceAll('<','&lt;')+'</span>'
}
function compare(a,id){
  let j=state.player.wear[a[1]],old=j<0?[]:weapon(j);
  let changes=labels.map((name,k)=>{
    let n=(a[5+k]||0)-(old[5+k]||0);
    return n?'<span class="'+(n>0?'green':'danger')+'">'+(n>0?'+':'')+n+' '+name+'</span>':''
  }).filter(Boolean);
  let after=state.player.wear.map(j=>j<0?-1:gear[j][2]);
  after[a[1]]=a[2];
  let count=families.map((_,i)=>after.filter(t=>t===i).length),deltaHp=count.filter(v=>v>=2).length*2-sets().totals[1],deltaAtk=count.filter(v=>v>=4).length-sets().totals[0];
  if(deltaHp||deltaAtk)changes.push('Set change '+(deltaHp>0?'+':'')+deltaHp+' HP / '+(deltaAtk>0?'+':'')+deltaAtk+' ATK');
  if(id!==undefined)changes.push(...buildChange(id))
  return '<p>Compared with '+(old[0]||'empty slot')+'</p><p>'+(changes.join(' · ')||'Same stats')+'</p>'
}
function upgradePanel(i,a){
  if(a[1]!==0)return ''
  const offer=upgradeOffer(state.player,i,a[2])
  if(!offer)return '<p>Maximum enhancement</p>'
  if(offer.locked)return '<p>Upgrade the Blacksmith in Base to enhance further.</p>'
  const {target,chance,gold,shards,ready,attempt}=offer
  const name=elements[a[2]]
  const pool=monsters.filter(m=>m.resist===name)
  const sources=pool.filter(m=>state.player.seen.includes(m.id))
  const hint=sources.length?sources.map(m=>m.name+' ('+areas[m.area]+')').join(', '):
    'Look for '+name+' resistance in '+[...new Set(pool.map(m=>areas[m.area]))].join(', ')+'.'
  return '<div class=line><label>WEAPON +'+target+' · '+chance+'% SUCCESS</label>'+
    '<p>+1% critical chance'+(target%3===1?' and +1 ATK':'')+'</p>'+
    (shards?'<details><summary>'+name+' shards · '+(state.player.shards?.[a[2]]??0)+'/'+shards+
      ' required</summary><p>'+hint+'</p></details>':'')+
    (chance<100?'<p>Failure costs shards only. Attempt '+attempt+' of '+economy.guaranteedAttempt+'. The last attempt is guaranteed.</p>':'')+
    button('Enhance · '+gold+' gold','enhance('+i+')','',!ready)+'</div>'
}
export function tuneGear(id,e){
  if(!inscribe(state,id,e))return
  render()
  inspectGear(id,elements[e]+' rune active.')
}
function inspectGear(i,note=''){
  if(state.run||!state.player.owned.includes(i))return;
  const a=weapon(i),worn=state.player.wear.includes(i)
  show(slots[a[1]],'<div class=reveal style="--shine:'+colors[a[2]]+'"><div>'+gearArt(a,glyph(a[1]))+'</div><label>'+families[a[2]]+' set · '+(i>=recipes&&!a[4]?rarity[a[2]]:'Crafted')+'</label><h2>'+styled(a)+'</h2><p>'+bonus(a,i)+'</p></div>'+(worn?'<p>Equipped</p>':compare(a,i))+'<div class=actions>'+button(worn?'Remove':'Equip','equipItem('+i+')','mint')+'</div>'+
 (note?'<p>'+note+'</p>':'')+runePanel(i)+upgradePanel(i,a)+forgeLink(i)+
 (!worn&&i>=recipes&&!state.player.forges?.[i]?.offer?'<div class=line>'+button('Dismantle for 1 '+loot[a[2]]+' + '+dustYield(a[2])+' dust','salvage('+i+')','danger')+'</div>':''))
}
const paths=[
'M17 2h5v5L11 18l-5-5zM4 10l10 10-2 2L2 12zM2 20l5-5 2 2-5 5z',
'M2 7l6-4 4 5 4-5 6 4-2 6-3-1v9H7v-9l-3 1z',
'M12 2l8 9-8 11-8-11zm0 5-4 4 4 5 4-5z',
'M3 20V9l3-5 6-2 6 2 3 5v11l-6 2v-8l4-2V9l-7 2-7-2v3l4 2v8z',
'M6 16V6h2v5h1V3h2v8h1V2h2v9h1V5h2v10l4-4 1 3-6 7H9z',
'M4 3h11v10l6 3v5H3v-5h2zM3 1h13v4H3z',
'M12 3a9 9 0 1 0 .1 0M12 7a5 5 0 1 1-.1 0',
'M3 3h3v6l6 7 6-7V3h3v7l-7 8v4h-4v-4l-7-8z'
];
function glyph(i){
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="'+paths[i]+'"/><path fill="#fff" opacity=".55" d="M12 2h3v3h-3z"/></svg>'
}
function slotDetail(i){
  show(slots[i],'<div class=reveal><div class=gold>'+glyph(i)+'</div><p>Empty slot</p></div><p>Find '+slots[i].toLowerCase()+' gear in chests or craft equipment in the forge.</p>'+state.player.owned.filter(j=>gear[j][1]===i).map(j=>row(styled(weapon(j)),bonus(weapon(j),j),button('Compare','inspectGear('+j+')'))).join(''))
}
// Selection lives only in the current backpack view, never in a save.
let selection=null,review=null,starting=false
export function clearSelection(){
  selection=review=null
  starting=false
}
function spares(){
  const p=state.player
  return p.owned.filter(id=>!p.wear.includes(id)&&(state.filterSlot<0||gear[id][1]===state.filterSlot)).reverse()
}
function refreshPack(id){
  const pack=$('pack'),scroll=pack.scrollTop
  pack.innerHTML=packTiles(spares())
  pack.scrollTop=scroll
  $('pickCount').textContent=selection.size+' selected'
  const plan=salvagePlan(state.player,[...selection])
  $('reviewPack').disabled=!plan
  $('reviewPack').textContent=plan?'Review & dismantle / +'+plan.dust+' dust':'Review & dismantle'
  pack.querySelector?.('[data-item="'+id+'"]')?.focus({preventScroll:true})
}
export function selectPack(){
  if(state.run||state.tab)return
  if(selection){clearSelection();render();return}
  starting=true
  render()
}
export function pickGear(id){
  if(!selection||state.run||state.tab)return
  review=null
  const allowed=spares().filter(i=>bulkEligible(state.player,i))
  if(id===-1)selection=new Set(allowed)
  else if(id===-2)selection.clear()
  else if(allowed.includes(id)){
    if(selection.has(id))selection.delete(id)
    else selection.add(id)
  }
  refreshPack(id)
}
export function reviewPack(){
  if(!selection||state.run||state.tab)return
  const ids=[...selection],plan=salvagePlan(state.player,ids)
  if(!plan)return
  review={player:state.player,ids,items:ids.map(id=>gear[id])}
  const gains=plan.materials.map((n,i)=>n?n+' '+loot[i]:'').filter(Boolean)
  const count=ids.length+' item'+(ids.length===1?'':'s')
  show('Dismantle '+count+'?', '<p>This permanently removes the selected gear.</p>'+
    '<div class="packReview">'+ids.map(id=>'<div>'+styled(gear[id])+'</div>').join('')+'</div>'+
    '<div class=line><label>YOU RECEIVE</label><p>'+gains.join(' + ')+'</p><b class=gold>+'+plan.dust+' forge dust</b></div>'+
    '<div class=actions>'+button('Back','closeDialog()')+button('Dismantle '+count,'confirmPack()','danger')+'</div>')
}
export function confirmPack(){
  if(!review||!modal.open||state.run||state.tab||state.player!==review.player)return
  const {ids,items}=review
  const visible=new Set(spares())
  if(ids.some((id,i)=>!visible.has(id)||gear[id]!==items[i]))return
  const result=dismantle(state.player,ids)
  if(!result)return
  clearSelection()
  rebuild()
  modal.close()
  state.msg='Dismantled '+ids.length+'. Recovered '+ids.length+' material'+(ids.length===1?'':'s')+' and '+result.dust+' forge dust.'
  render()
}
function packTiles(spare){
  return spare.map(j=>tile(j,gear[j][1],false)).join('')+'<div class=emptyCell></div>'.repeat(Math.max(0,12-spare.length))
}
function tile(id,i,worn){
  let empty=id<0,a=empty?null:weapon(id),name=empty?'Empty '+slots[i]:a[0],kind=empty?'':families[a[2]]+' · '+(id<recipes||a[4]?'Crafted':rarity[a[2]]),hint=empty?name:slots[i]+' · '+name+' — '+kind+' — '+bonus(a,id);
  const picking=selection&&!worn,locked=picking&&!bulkEligible(state.player,id)
  const attrs=picking?(locked?' disabled':' aria-pressed="'+selection.has(id)+'"'):''
  const action=picking?'pickGear('+id+')':empty?'slotDetail('+i+')':'inspectGear('+id+')'
  return '<button'+attrs+' class="tile '+(empty?'blank':named(a)>=0||relicOf(a)||signatureOf(a)?'named':'')+'" style="--item:'+(empty?'#847999':colors[a[2]])+'" aria-label="'+hint+'" title="'+hint+'" data-slot="'+i+'" data-item="'+id+'" draggable="false" data-action="'+action+'">'+gearArt(a,glyph(i))+(empty?'':mark(state.player.runes?.[id]??a[2]))+(worn?'<span>'+slots[i]+'</span>':'')+(!empty&&state.player.upgrades[id]?'<sup>+'+state.player.upgrades[id]+'</sup>':'')+'</button>'
}
function gridPanel(){
  // Any unrelated render (equip, slot switch, filter) ends selection.
  const begin=starting
  clearSelection()
  if(begin)selection=new Set()
  const spare=spares(),activeSets=sets().parts,list=packTiles(spare)
  const select=button(selection?'Cancel':'Select','selectPack()','pickMode',!selection&&!spare.length)
  const controls=selection?'<div class=packTools>'+button('Select all','pickGear(-1)')+button('Clear','pickGear(-2)')+
    '<span id=pickCount aria-live=polite>'+selection.size+' selected</span></div>':''
  const hint=selection?'<button class="danger packRemove" id=reviewPack data-action="reviewPack()" disabled>Review &amp; dismantle</button>'+
    '<p class=hint>Select gear to dismantle. Dimmed items are protected. Filters reset selection.</p>':
    '<p class=hint>'+(spare.length?'Drag to a matching slot or tap an item to compare.':state.filterSlot>=0?'No spare gear of this type.':'Forge equipment or extract gear from a dungeon.')+'</p>'
  const collected=bossRelics.filter(item=>state.player.hunts?.[item.boss]?.collected).length
  return '<div class=row><label>EQUIPMENT</label>'+button('Collection · '+(state.player.book.length+collected)+'/'+(legends.length+bossRelics.length),'legendBook()','bookBtn')+'<small>'+state.player.wear.filter(j=>j>=0).length+' / 8</small></div><div class=kit>'+state.player.wear.map((j,i)=>tile(j,i,true)).join('')+'</div><p class=setnote>'+(activeSets.length?activeSets.join('<br>'):'Same set · 2 pieces +2 HP · 4 pieces +1 ATK')+'</p>'+buildPanel()+'<div class="line row"><label>BACKPACK · '+spare.length+'</label>'+select+'<select aria-label="Filter gear" data-filter>'+['All gear',...slots].map((s,i)=>'<option value="'+(i-1)+'" '+(state.filterSlot===i-1?'selected':'')+'>'+s+'</option>').join('')+'</select></div>'+controls+'<div class=pack id=pack>'+list+'</div>'+hint+'<div class=line>'+row('Training '+state.player.level+'/5','+1 permanent HP',button(30*(state.player.level+1)+' gold','trade(-1)','',state.player.level>=5||state.player.gold<30*(state.player.level+1)))+'</div>'
}
function bindGrid(){
  if(state.run||state.tab||selection)return;
  let pack=$('pack');
  if(!pack||!pack.querySelectorAll)return;
  for(const el of $('panel').querySelectorAll('.tile')){
    el.draggable=false;
    let id=+el.dataset.item;
    if(id<0)continue;
    el.style.touchAction='none';
    el.onpointerdown=ev=>{
      if(!ev.isPrimary||ev.button!==0)return;
      const sx=ev.clientX,sy=ev.clientY,worn=state.player.wear.includes(id),target=worn?pack:$('panel').querySelector('.kit [data-slot="'+gear[id][1]+'"]');
      let ghost=null;
      el.setPointerCapture(ev.pointerId);
      function cleanup(){
        target.classList.remove('dropglow');
        ghost?.remove();
        el.onpointermove=el.onpointerup=el.onpointercancel=el.onlostpointercapture=null
      }
      el.onpointermove=e=>{
        if(!ghost&&Math.hypot(e.clientX-sx,e.clientY-sy)<5)return;
        if(!ghost){
          target.classList.add('dropglow');
          ghost=document.createElement('div');
          ghost.innerHTML=glyph(gear[id][1]);
          ghost.style.cssText='position:fixed;width:40px;pointer-events:none;z-index:99;filter:drop-shadow(0 2px 5px black);color:'+colors[gear[id][2]];
          document.body.appendChild(ghost)
        }
        ghost.style.left=e.clientX-20+'px';
        ghost.style.top=e.clientY-20+'px'
      };
      el.onpointerup=e=>{
        const moved=ghost||Math.hypot(e.clientX-sx,e.clientY-sy)>=5;
        cleanup();
        if(!moved)return;
        e.preventDefault();
        let suppress=e=>{
          e.stopImmediatePropagation();
          e.preventDefault()
        };
        el.addEventListener('click',suppress,{once:true,capture:true});
        setTimeout(()=>el.removeEventListener('click',suppress,true),350);
        const rect=target.getBoundingClientRect();
        if(e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom){state.filterSlot=-1;equip(id)}
    else $('msg').textContent='Move this item to '+(worn?'your backpack':slots[gear[id][1]])+'.'
      };
      el.onpointercancel=el.onlostpointercapture=cleanup
    }
  }
}

function bonus(a,id){
  const i=named(a),relic=relicOf(a);
  return elements[state.player.runes?.[id]??a[2]]+' · '+a.slice(5).map((v,i)=>v?'+'+v+' '+labels[i]:'').filter(Boolean).join(' · ')+(relic?' · ✦ '+relic.description:signatureOf(a)?' / '+signatureOf(a).description:i<0?'':' · ✦ '+legends[i][2])
}

function revealLoot(a, special, relic, signature) {
  const trophy=signature?'<div class="reveal prize radiant" style="--shine:#ffcf72"><label>SIGNATURE</label><div>'+gearArt(signature,'')+
    '</div><h2>'+styled(signature)+'</h2><p>'+bonus(signature)+'</p></div>'+compare(signature):''
  const extra=relic?'<div class="reveal prize radiant" style="--shine:'+colors[4]+'"><label>BOSS RELIC · '+slots[relic[1]]+'</label><h2>'+styled(relic)+'</h2><p>'+bonus(relic)+'</p></div>'+compare(relic):''
  show(signature||signatureOf(a)?'Signature found':relic?'Boss relic found':special?'Legendary discovery':'Treasure found',trophy+extra+'<div class="reveal prize '+(special?'radiant':'')+'" style="--shine:'+colors[a[2]]+'"><div>'+gearArt(a,glyph(a[1]))+'</div><label>'+(special?'✦ Named ':'')+rarity[a[2]]+' · '+slots[a[1]]+'</label><h2>'+styled(a)+'</h2><p>'+bonus(a)+'</p></div>'+compare(a)+'<p>Extract to keep your loot. Equip gear at the hideout.</p><div class=actions>'+button('Continue','closeDialog()','cta')+'</div>')
}

export { revealLoot,  styled, compare, inspectGear, paths, glyph, slotDetail, tile, gridPanel, bindGrid, bonus }
