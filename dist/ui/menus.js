import { bossRelics, relicOf } from '../data/relics.js'
import { economy } from '../data/progression.js'
import { affinities, elementPicker, bossPreview, encounterElement } from './elements.js'
import { tacticalGuide,nextHint } from './tactics.js'
import { ability, moves, patterns } from '../data/abilities.js'
import { points, talent, tree, unlockedSkill } from '../characters/skills.js'
import { skillInfo } from '../combat/monsters.js'
import { classes, heroes } from '../data/classes.js'
import { gear, legends, loot, slots } from '../data/items.js'
import { byId, monsterCount, areas, enemies, levels, routes, tips, traits } from '../data/world.js'
import { campfireHeal, rank, unlocked, apexAvailable } from '../engine/dungeon.js'
import { state } from '../engine/state.js'
import { stats } from '../inventory/equipment.js'
import { skillOdds, ownedRelic, relicRemaining, named, wearing } from '../inventory/loot.js'
import { button, modal, row, show } from './controls.js'
import { glyph } from './gear.js'

function progress(){
  let n=rank(),goal=levels[n],start=levels[n-1],target=areas.findIndex((_,i)=>!state.player.clears.includes(i));
  return '<div class=line><div class=row><strong>Level '+n+'</strong><small>'+state.player.xp+(goal?' / '+goal:'')+' XP</small></div><progress style="accent-color:#89dcc1" max="'+(goal?goal-start:1)+'" value="'+(goal?state.player.xp-start:1)+'"></progress><p>'+(goal?'Next level · '+(n%2?'+1 HP':'+1 ATK'):'Maximum level')+' · '+(target<0?'All vaults cleared':'Goal · Clear '+areas[target])+'</p></div>'
}
function skillMenu(){
  const t=tree(),scroll=modal.open?modal.scrollTop:0
  function node(i){
    const {max,requires}=heroes[state.player.hero].skills[i]
    const n=t.lv[i],{name,effect,cd}=talent(i),on=t.bar.includes(i)
    return '<section class="talent '+(on?'lit':'')+'"><label>'+(cd?cd+' TURN COOLDOWN':'PASSIVE')+'</label><b>'+name+' · '+n+'/'+max+'</b><div class=pips>'+Array.from({length:max},(_,j)=>j+1).map(x=>'<i class="'+(x<=n?'full':'')+'"></i>').join('')+'</div><p>'+effect+'</p>'+
  (!unlockedSkill(i)?'<p>Learn '+talent(requires).name+' first</p>':(n<max?button(n?'Upgrade · 1 SP':'Learn · 1 SP','trainSkill('+i+')','mint',points()<1):'<small>Max level</small>'))+
  (n&&cd?button(on?'Unequip':t.bar.length===3?'Slots full':'Equip','slotSkill('+i+')','',!on&&t.bar.length===3):'')+'</section>'
  }
  show(classes[state.player.hero][0]+' skills','<p><strong>'+points()+' SP available</strong> · +2 per level · '+t.bar.length+'/3 equipped</p><p>Auto-battle has a '+skillOdds()+'% chance each turn to use one random ready skill from your equipped slots. With none ready, you attack normally. Learned passives work automatically. Attacks and steals tick cooldowns down. Skills refresh each room.</p><div class=branches>'+[0,1,2,4,3,...t.lv.slice(5).map((_,i)=>5+i)].map(node).join('')+'</div><p>Unequip a skill to free a slot. Reset refunds this class’s points and keeps its starting skill.</p>'+button('Reset this tree','refundSkills()'))
  modal.scrollTop=scroll
}
function heroBar(){
  return '<div class=heroBar>'+tree().bar.map(i=>{
    const {name,effect,cd}=talent(i),wait=state.run['cd'+i]||0
    return button(name+'<small>'+(wait?'Ready in '+wait:effect+' · CD '+cd+(state.run.tactical?'<br>'+(ability(state.player.hero,i)?.text??''):''))+'</small>','move(1,'+i+')','',!!wait)
  }).join('')+'</div>'
}
function classesMenu(){
  show('Choose your class',classes.map(([name,id,desc],i)=>row(name,desc,button(i===state.player.hero?'Active':'Choose','selectHero('+i+')','',state.player.hero===i))).join('')+'<p>Gear, stash and levels are shared between classes.</p>')
}
function workshop(){
  return '<label>HIDEOUT UPGRADES</label>'+['Blacksmith','Alchemy lab','Scouting post'].map((title,i)=>row(title+' '+state.player.workshop[i]+'/3',['Unlock weapon enhancements up to +'+economy.caps[state.player.workshop[i]]+'.','Start each run with '+state.player.workshop[i]+' healing potions.','+'+economy.scouting*state.player.workshop[i]+'% gear drop chance in normal rooms.'][i],button(state.player.workshop[i]===3?'Max':(state.player.workshop[i]+1)*75+' gold','facility('+i+')','',state.player.workshop[i]>=3||state.player.gold<(state.player.workshop[i]+1)*75))).join('')+'<div class=line>'+button('Monster journal','journal()')+'</div>'
}
function journal(){
  function entry(id){
    if(!state.player.seen.includes(id))return '<p>Undiscovered</p>'
    const monster=byId.get(id)
    const sequence=(monster.pattern??patterns[monster.trait]).map(key=>
      moves[key].signature ? monster.skill.name : moves[key].name
    )
    return '<p><b>'+enemies[id]+'</b> · '+traits[id]+'<br>'+tips[traits[id]]+
      '<br>'+affinities(monster)+'<br>Defeat for '+monster.resist+' shards<br><strong>'+skillInfo(id)+'</strong></p>'+
      '<details><summary>Tactical moves</summary><p>'+sequence.join(' → ')+
      (monster.boss?'<br>Rage changes this sequence at half health.':'')+'</p></details>'
  }
  show('Monster journal · '+state.player.seen.length+'/'+monsterCount,
    routes.map((ids,i)=>'<div class=line><label>'+areas[i]+'</label>'+
      ids.map(entry).join('')+'</div>').join(''))
}
function relicCollection(){
  const rates=economy.relic
  return '<label>BOSS RELICS</label><p>Defeat the boss and extract. These bonus drops require a kill. Normal '+rates.normal+'% · Elite '+rates.elite+'% · Apex '+rates.apex+'%. Owning a copy stops duplicates.</p>'+
    bossRelics.map(item=>{
      const id=ownedRelic(item), known=state.player.hunts?.[item.boss]?.collected
      const status=id===undefined?(known?'Dismantled · ':'')+'Guaranteed within '+relicRemaining(item)+' kills':
        state.player.wear.includes(id)?'Equipped':'In backpack'
      return '<section class="entry '+(known?'found':'')+'"><div>'+glyph(item.slot)+'</div><div><label>'+
        enemies[item.boss]+' · '+slots[item.slot]+'</label><b>'+item.name+'</b><p>'+item.description+
        '</p><small>'+status+'</small></div>'+(id===undefined?'':button('View','inspectGear('+id+')'))+'</section>'
    }).join('')
}
function legendBook(){
  if(state.run)return
  show('Legendary collection','<div class=codex>'+relicCollection()+'<label>CHEST LEGENDARIES · '+state.player.book.length+' / '+legends.length+' COLLECTED</label><progress max='+legends.length+' value="'+state.player.book.length+'"></progress><p>Extract to record a find permanently. Your first boss chest guarantees a named item while the book is empty. After that, boss chests have a '+economy.boss+'% chance. Other elite chests have a '+economy.elite+'% chance. Missing pieces drop first.</p><p>Guaranteed within '+Math.max(1,economy.guaranteedChest-(state.player.dry??0))+' more boss or elite chests. Extract to save progress.</p>'+
 legends.map(([name,slot,power],i)=>{
    const j=state.player.owned.find(k=>named(gear[k])===i),known=state.player.book.includes(i)
    return '<section class="entry '+(known?'found':'')+'"><div>'+glyph(slot)+'</div><div><label>'+slots[slot]+' · '+(wearing(i)?'Equipped':j!==undefined?'In backpack':known?'Collected':'Undiscovered')+'</label><b>'+name+'</b><p>'+power+'</p></div>'+(j===undefined?'':button('View','inspectGear('+j+')'))+'</section>'
  }).join('')+'</div>')
  modal.scrollTop=0
}

function routeMenu(){
  if(!state.run||!state.run.clear||state.run.room>=3)return;
  const challenge=apexAvailable()?row('Apex boss','Elite loot and XP. Boss gains 100% HP and +2 damage. Defeat it for 60 extra gold. No campfire heal.',button('Apex','pathChoice(2)')):''
  show('Choose the next path',row('Campfire','Heal up to '+campfireHeal()+' HP before the next room.',button('Rest','pathChoice(0)','mint'))+row('Elite vault','Guard gains 25% HP and +1 damage. Earn a guaranteed rare or better item and 10 extra XP.',button('Risk it','pathChoice(1)','cta'))+challenge)
}
function skillHint(){
  if(state.run.tactical)return nextHint()+encounterElement()+
    (state.run.shell?' · Weakened −'+state.run.shell:'')+(state.run.chill?' · Chilled':'')
  return '<br><b style="color:#ffcf78">'+(['After Strike','Incoming','After Recover and Strike'][state.run.turn%3])+'</b> · '+skillInfo(state.run.mob)+(state.run.shell?'<br>Weakened · −'+state.run.shell+' next attack (min 1)':'')+(state.run.chill?'<br>Chilled · narrower next steal':'')
}
function abilities(){
  return '<div class="actions tactics">'+button(state.run.guard?'Guarded':'Block ×'+state.run.blocks,'block()','',!state.run.blocks||state.run.guard||state.run.freeze)+button('Backstab','move(3)','',!state.run.backstab||state.run.alert>25||state.run.turn>0)+button('Potion ×'+state.run.potions,'heal()','',!state.run.potions||state.run.hp>=stats()[1])+'</div><p class=hint>Backstab before your first attack at 25 alert or less. A surviving guard counters.</p>'
}
function choose(tactical=false,selected=-1){
  const toggle='<div class=actions>'+button('Classic','choose()',tactical?'':'mint')+
    button('Tactical','choose(true)',tactical?'mint':'')+'</div>'
  const intro=tactical?elementPicker(selected)+tacticalGuide():'<p>Classic rules. Choose Tactical for status effects, class passives and boss rage.</p>'
  show('Dungeon map',toggle+intro+areas.map((a,i)=>row(a, ['Easy','Normal','Hard','Expert','Nightmare'][i]+' · '+(state.player.clears.includes(i)?'Cleared':unlocked(i)?'First clear: '+loot[i+1]:'Clear '+areas[i-1])+(tactical&&unlocked(i)?bossPreview(i,selected):''),button(unlocked(i)?'Enter':'Locked','begin('+i+(tactical?',true'+(selected<0?'':','+selected):'')+')',unlocked(i)&&!state.player.clears.includes(i)?'cta':'',!unlocked(i)))).join('')+'<p>After each room, rest at a campfire or risk an elite fight for rare gear. Boss chests always contain equipment. Defeat the boss for a bonus relic chance. See Gear → Collection.</p>')
}

export { progress, skillMenu, heroBar, classesMenu, workshop, journal, legendBook, routeMenu, skillHint, abilities, choose }
