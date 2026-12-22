import { plan } from './tactics.js'
import { tree } from '../characters/skills.js'
import { move } from './actions.js'
import { intent } from './monsters.js'
import { enemies } from '../data/world.js'
import { home, resolveRoom } from '../engine/dungeon.js'
import { state } from '../engine/state.js'
import { skillOdds } from '../inventory/loot.js'
import { save } from '../saves/storage.js'
import { duelHUD, stageRound } from '../ui/battle.js'
import { $ } from '../ui/controls.js'
import { render } from '../ui/presentation.js'

function startBattle(){
  if(!state.run||state.run.clear||state.duel)return
  if(state.run.duel&&(!state.run.hp||!state.run.life)){
    $('settingsBtn').disabled=$('help').disabled=true
    state.duel={start:performance.now()-(!state.run.life?690:1450),skill:-1,hp:state.run.hp,life:state.run.life,healed:state.run.hp,wound:state.run.life,reply:'Strike',round:state.run.rounds||1}
    state.msg=state.run.life?'':'Defeated '+enemies[state.run.mob]+'! '
    stageRound();
    return
  }
  state.run.duel=true
  $('settingsBtn').disabled=$('help').disabled=true
  save()
  battleRound(performance.now())
  if(innerWidth<901)$('top').scrollIntoView?.({block:'start'})
}
function battleRound(now){
  const pool=tree().bar.filter(i=>!state.run['cd'+i])
  const skill=pool.length&&Math.random()*100<skillOdds()?pool[Math.floor(Math.random()*pool.length)]:-1
  state.duel={start:now,skill,hp:state.run.hp,life:state.run.life,reply:intent(),stop:state.run.freeze?'Frozen':state.run.guard?'Blocked':plan(state.run).rest?'Recover':'',round:(state.run.rounds||0)+1}
  state.run.rounds=state.duel.round
  move(1,skill,true)
  state.stamp=now
}
function tickBattle(ms){
  if(!state.duel)return
  const d=state.duel,age=ms-d.start
  duelHUD(age)
  if(age<d.end+(d.dead?1500:0))return
  if(!d.dead){battleRound(ms);return}
  state.duel=null;
  state.mode='';
  state.stamp=-9999;
  state.run.duel=false;
  state.run.rounds=0
  $('settingsBtn').disabled=$('help').disabled=false
  if(state.run.hp<=0){home(false);state.msg='Defeat. '+state.msg}
 else{
    resolveRoom();
    state.msg='Victory! '+state.msg
  }
  render()
}

export { startBattle, battleRound, tickBattle }
