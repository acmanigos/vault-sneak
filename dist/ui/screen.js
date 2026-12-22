import { elements } from '../data/elements.js'
import { badges } from './tactics.js'
import { points } from '../characters/skills.js'
import { counter, damage } from '../combat/damage.js'
import { intent } from '../combat/monsters.js'
import { classes } from '../data/classes.js'
import { colors, extras, families, gear, icons, labels, loot, rarity, recipes, value } from '../data/items.js'
import { byId, monsterCount, areas, enemies, tips, traits } from '../data/world.js'
import { state } from '../engine/state.js'
import { width } from '../engine/stealth.js'
import { stats, weapon } from '../inventory/equipment.js'
import { skillOdds } from '../inventory/loot.js'
import { save } from '../saves/storage.js'
import { $, button, row } from './controls.js'
import { bindGrid, bonus, gridPanel, styled } from './gear.js'
import { abilities, heroBar, progress, skillHint, workshop } from './menus.js'

function switchTab(i){
  state.tab=i;
  render();
  if(innerWidth<901)$('panel').scrollIntoView()
}
function render(){
  $('settingsBtn').textContent='Settings · '+state.active;
  save();
  $('gold').textContent='● '+state.player.gold+' gold';
  $('score').textContent='Best haul '+state.player.best+'  ·  '+state.player.kills+' kills · '+state.player.seen.length+'/'+monsterCount+' foes seen · '+state.player.clears.length+'/5 dungeons cleared';
  let st=stats(),homeView=!state.run;
  $('top').innerHTML=homeView?'<label>HOME BASE</label>'+row('Thief’s Hideout','Your loot and equipment are safe here.',button('Map','choose()')):'<label>'+areas[state.player.area].toUpperCase()+'  /  ROOM '+state.run.room+' OF 3</label>'+row((state.run.apex?'Apex ':state.run.elite?'Elite ':'')+enemies[state.run.mob]+(state.run.room===3?' · Boss':''),state.run.life+' / '+state.run.max+' HP · '+traits[state.run.mob]+' · '+(state.run.clear?'Cleared':!state.run.tactical&&state.run.life<=damage()?'Finishing strike':((state.run.freeze?'Frozen':state.run.guard?'Guarded · '+intent():intent())+' · Counter −'+counter()+' HP')),'<strong>♥ '+state.run.hp+'/'+st[1]+'</strong>');
  let summary='<div class=stats>'+st.map((v,i)=>'<div><b>'+v+'</b><small>'+labels[i]+'</small></div>').join('')+'</div>';
  let actions='',panel='';
  if(homeView){
    actions=row(classes[state.player.hero][0],classes[state.player.hero][2],button('Class','classesMenu()')+button('Skills · '+points()+' SP','skillMenu()','mint'))+'<p>'+ (state.player.wear.filter(j=>j>=0).map(j=>weapon(j)[0]).join(' · ')||'No gear equipped')+'</p>'+progress()+summary+'<div class=actions>'+button('Enter dungeon →','choose()','cta')+button('Craft gear','switchTab(2)')+'</div>';
    panel='<nav>'+['Gear','Stash','Forge','Base'].map((v,i)=>button(v,'switchTab('+i+')',i===state.tab?'sel':'')).join('')+'</nav>';
    if(!state.tab)panel+=gridPanel();
    if(state.tab===1)panel+='<label>FORGE DUST · '+(state.player.dust??0)+'</label><p>Dismantle spare gear for dust. Open an item in Gear to reforge it.</p><label>STORED TREASURE</label>'+loot.map((v,i)=>row('<span style="color:'+colors[i]+'">'+v+' ×'+state.player.stash[i]+'</span>',rarity[i],button('Sell · '+value[i],'trade('+i+')','',!state.player.stash[i]))).join('');
    if(state.tab===3)panel+=workshop();
    if(state.tab===1)panel+='<div class=line><label>FORGE SHARDS</label><p>'+
      elements.map((name,i)=>name+' ×'+(state.player.shards?.[i]??0)).join(' · ')+
      '</p><p>Defeat monsters and extract. Weapons use matching shards from +4.</p>'+
      button('Monster journal','journal()')+'</div>'
    if(state.tab===2)panel+='<label>CRAFTING RECIPES</label>'+gear.slice(0,recipes).concat(extras).map((a,i)=>row(a[0],families[a[2]]+' set · '+bonus(a)+'<br>'+loot[a[2]]+' '+state.player.stash[a[2]]+'/'+a[3]+' · '+a[4]+' gold',(i<recipes?state.player.owned.includes(i):state.player.relics.some(o=>o?.[0]===a[0]))?'<small>Owned</small>':button('Craft',i<recipes?'craft('+i+')':'forgeExtra('+(i-recipes)+')','mint',state.player.stash[a[2]]<a[3]||state.player.gold<a[4]))).join('')
  }else{
    actions=state.run.clear?'<h2>'+(state.run.room===3?'Dungeon cleared':'Room cleared')+'</h2>':row('Alert '+state.run.alert+'% · '+(state.run.alert<=25?'Sleeping':state.run.alert<=50?'Suspicious':'Investigating'),state.run.left+' attempts · '+Math.min(state.run.success,state.run.room===3?2:1)+'/'+(state.run.room===3?2:1)+' steals needed · '+state.run.stones+' stones<br>'+tips[traits[state.run.mob]]+skillHint())+'<progress max=100 value='+state.run.alert+'></progress><div id=meter><i style="left:'+(50-width())+'%;width:'+width()*2+'%"></i><em style="left:45%;width:10%"></em><div id=needle></div></div><div class=actions>'+(state.run.left?button('Steal','move(0)','cta'):button('Retry −1 HP','retry()','',state.run.hp<=1))+button('Battle','startBattle()','mint')+button('Distract','move(2)','',!state.run.stones||state.run.slow||!state.run.left)+'</div>';
    if(!state.run.clear)actions+='<p class=hint>Defeat for '+byId.get(state.run.mob).resist+' shards · Battle fights to the death · '+skillOdds()+'% chance to use a ready skill each turn.</p>'+heroBar()+abilities();
    actions+='<div class=actions>'+(!state.run.clear&&state.run.success>=(state.run.room===3?2:1)?button('Slip past','slip()','mint'):'')+button(state.run.room===3&&state.run.clear?'Return home':'Extract','home(true)',state.run.clear?'cta':'')+(state.run.room<3&&state.run.clear?button('Choose path →','routeMenu()','mint'):'')+'</div>';
    const haul=elements.map((name,i)=>state.run['shard'+i]?name+' ×'+state.run['shard'+i]:'').filter(Boolean)
    const shardLine=haul.length?'<p>Forge shards · '+haul.join(' · ')+'</p>':''
    panel='<label>AT RISK</label><h2>'+state.run.gold+' gold · '+state.run.xp+' XP</h2><p>Extract to bank loot and XP.</p>'+shardLine+state.run.finds.map(a=>'<div class=line>'+row(styled(a),rarity[a[2]]+' · '+bonus(a),'',icons[a[1]])+'</div>').join('')+'<div class=line>'+ (state.run.bag.map(i=>row('<span style="color:'+colors[i]+'">'+loot[i]+'</span>',rarity[i],'<strong>Sell '+value[i]+'</strong>')).join('')||'<p>Your bag is empty.</p>')+'</div>'+summary;
    if(state.run.bag.length&&!state.run.bet)panel+='<div class=actions>'+button('Gamble last item','gamble()')+'</div><p style="margin-top:10px">50% chance of losing it and its gold.</p>'
  }
  $('panel').innerHTML=panel;
  if(state.run?.tactical)$('top').innerHTML+=badges()
  $('play').innerHTML=actions+'<p id=msg role=status>'+(state.msg||(state.run?'Time your steal in green. Gold gives two drops.':state.player.owned.length?'Choose a dungeon when ready.':'Start at the forge or take your chances unarmed.'))+'</p>';
  bindGrid();
}

export { switchTab, render }
