import { villageTools } from './base.js'
import { village } from './village.js'
import { huntLabel } from './hunting.js'
import { variants, variantLabel } from '../data/hunting.js'
import { icon, inventoryTabs, health, roomTrack, haulList } from './hud.js'
import { forgePanel, stashPanel } from './workshop.js'
import { elements } from '../data/elements.js'
import { badges } from './tactics.js'
import { points, tree, talent } from '../characters/skills.js'
import { counter, previewHit } from '../combat/damage.js'
import { intent } from '../combat/monsters.js'
import { classes } from '../data/classes.js'
import { icons, labels, rarity } from '../data/items.js'
import { byId, monsterCount, areas, enemies, tips, traits } from '../data/world.js'
import { state } from '../engine/state.js'
import { width } from '../engine/stealth.js'
import { stats, weapon } from '../inventory/equipment.js'
import { skillOdds } from '../inventory/loot.js'
import { save } from '../saves/storage.js'
import { $, button, row } from './controls.js'
import { clearSelection, bindGrid, bonus, gridPanel, styled } from './gear.js'
import { abilities, heroBar, progress, skillHint, workshop } from './menus.js'

function switchTab(i){
  if(i!==state.tab){
    state.recipeGroup=state.recipeId=state.material=undefined
  }
  state.tab=i;
  render();
  if(innerWidth<901)$('panel').scrollIntoView()
}
function render(){
  if(state.run||state.tab)clearSelection()
  $('settingsBtn').textContent='Settings · '+state.active;
  save();
  $('gold').textContent='● '+state.player.gold+' gold';
  $('score').textContent='Best haul '+state.player.best+'  ·  '+state.player.kills+' kills · '+state.player.seen.length+'/'+monsterCount+' foes seen · '+state.player.clears.length+'/'+areas.length+' dungeons cleared';
  let st=stats(),homeView=!state.run;
  const r=state.run
  if(homeView){
    $('top').innerHTML='<div class="row location"><div><label>HOME BASE</label><h2>Thief&rsquo;s Hideout</h2></div>'+
      '<span class=safe>Loot secured</span><a class=jump href="#panel">Inventory &darr;</a></div>'+village(state.player.workshop,$('top').querySelector?.('.village')?.open)+villageTools(state.player)
  }else{
    const name=variantLabel(r)+enemies[r.mob]+(r.room===3?' &middot; Boss':'')
    const v=variants[r.variant]
    const next=r.clear?'Cleared':!r.tactical&&r.life<=previewHit()?'Finishing strike':
      (r.freeze?'Frozen':r.guard?'Guarded':intent())+' &middot; Counter -'+counter()+' HP'
    $('top').innerHTML='<div class=row><label>'+areas[state.player.area].toUpperCase()+' / ROOM '+r.room+' OF 3</label>'+
      roomTrack(r.room,r.clear)+'</div><div class=vitals>'+health(classes[state.player.hero][0],r.hp,st[1])+
      health(name,r.life,r.max,true)+'</div><p class=intent>'+traits[r.mob]+' &middot; '+next+'</p>'+
      (r.variant&&!r.clear?'<p class="variantBanner" style="color:'+v.color+'">'+v.detail+' &middot; +'+v.gold+' gold</p>':'')
  }
  let summary='<div class=stats>'+st.map((v,i)=>'<div><b>'+v+'</b><small>'+labels[i]+'</small></div>').join('')+'</div>';
  let actions='',panel='';
  if(homeView){
    const bar=tree().bar.map(i=>talent(i).name)
    const auto='<div class=autoSkills><div class=row><label>AUTO-BATTLE</label><b class=green>'+
      (bar.length?skillOdds()+'% when ready':'Basic attacks')+'</b></div><p>'+
      (bar.join(' · ')||'Equip an active skill in Skills.')+'</p></div>'
    const worn=state.player.wear.filter(j=>j>=0).map(j=>weapon(j)[0])
    const loadout=worn.length?'<details class=loadout><summary>Equipped gear ('+worn.length+'/8)</summary><p>'+worn.join(' &middot; ')+'</p></details>':''
    actions='<div class="actions launch">'+button(icon('door')+'Enter dungeon','choose()','cta')+
      button(icon('book')+'Bestiary','journal()')+button(huntLabel(),'huntBoard()','huntLink')+'</div>'+
      '<div class=heroInfo>'+row(classes[state.player.hero][0],classes[state.player.hero][2],
        button('Class','classesMenu()')+button('Skills &middot; '+points()+' SP','skillMenu()','mint'))+'</div>'+
      progress()+summary+loadout+auto
    panel=inventoryTabs(state.tab)
    if(!state.tab)panel+=gridPanel();
    if(state.tab===1)panel+=stashPanel()
    if(state.tab===2)panel+=forgePanel()
    if(state.tab===3)panel+=workshop()
  }else{
    actions=state.run.clear?'<h2>'+(state.run.room===3?'Dungeon cleared':'Room cleared')+'</h2>':row('Alert '+state.run.alert+'% · '+(state.run.alert<=25?'Sleeping':state.run.alert<=50?'Suspicious':'Investigating'),state.run.left+' attempts · '+Math.min(state.run.success,state.run.room===3?2:1)+'/'+(state.run.room===3?2:1)+' steals needed · '+state.run.stones+' stones<br>'+tips[traits[state.run.mob]]+skillHint())+'<progress aria-label="Alert" max=100 value='+state.run.alert+'></progress><div id=meter><i style="left:'+(50-width())+'%;width:'+width()*2+'%"></i><em style="left:45%;width:10%"></em><div id=needle></div></div><div class=actions>'+(state.run.left?button('Steal','move(0)','cta'):button('Retry −1 HP','retry()','',state.run.hp<=1))+button('Battle','startBattle()','mint')+button('Distract','move(2)','',!state.run.stones||state.run.slow||!state.run.left)+'</div>';
    if(!state.run.clear)actions+='<p class=hint>Defeat for '+byId.get(state.run.mob).resist+' shards · Battle fights to the death · '+(tree().bar.length?skillOdds()+'% chance to use a ready skill each turn.':'Basic attacks only.')+'</p>'+heroBar()+abilities();
    actions+='<div class=actions>'+(!state.run.clear&&state.run.success>=(state.run.room===3?2:1)?button('Slip past','slip()','mint'):'')+button(state.run.room===3&&state.run.clear?'Return home':'Extract','home(true)',state.run.clear?'cta':'')+(state.run.room<3&&state.run.clear?button('Choose path →','routeMenu()','mint'):'')+'</div>';
    const haul=elements.map((name,i)=>state.run['shard'+i]?name+' ×'+state.run['shard'+i]:'').filter(Boolean)
    const shardLine=haul.length?'<p>Forge shards · '+haul.join(' · ')+'</p>':''
    panel='<label>AT RISK</label><h2>'+state.run.gold+' gold · '+state.run.xp+' XP</h2><p>Extract to bank loot and XP.</p>'+shardLine+state.run.finds.map(a=>'<div class=line>'+row(styled(a),rarity[a[2]]+' · '+bonus(a),'',icons[a[1]])+'</div>').join('')+'<div class=line>'+ haulList(r.bag,r.bet)+'</div>'+summary;
  }
  $('panel').innerHTML=panel+'<a class="jump backTop" href="#top">&uarr; Back to '+(homeView?'hero':'encounter')+'</a>'
  if(state.run?.tactical)$('top').innerHTML+=badges()
  $('play').innerHTML=actions+'<p id=msg role=status>'+(state.msg||(state.run?'Time your steal in green. Gold gives two drops.':state.player.owned.length?'Choose a dungeon when ready.':'Start at the forge or take your chances unarmed.'))+'</p>';
  bindGrid();
}

export { switchTab, render }
