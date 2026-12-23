import { huntKill } from '../engine/hunting.js'
import { signatureOf, variants } from '../data/hunting.js'
import { startTurn, apply } from './status.js'
import { plan, heroStrike, react, strike, updateRage } from './tactics.js'
import { masteredHit, recordKill, bonusMaterial } from '../engine/mastery.js'
import { activeIds } from '../data/classes.js'
import { currentHero } from '../engine/progression.js'
import { heroHit, skillEffects, talent, tree } from '../characters/skills.js'
import { counter, damage } from './damage.js'
import { cast, intent, threat } from './monsters.js'
import { strength, matchup, elementalDamage } from '../data/elements.js'
import { gear } from '../data/items.js'
import { byId, enemies, traits } from '../data/world.js'
import { chime } from '../engine/audio.js'
import { drop, resolveRoom } from '../engine/dungeon.js'
import { state } from '../engine/state.js'
import { pos, width } from '../engine/stealth.js'
import { stats } from '../inventory/equipment.js'
import { power } from '../inventory/loot.js'
import { stageRound } from '../ui/battle.js'
import { $ } from '../ui/controls.js'
import { render } from '../ui/presentation.js'

function move(a,skill=-1,automatic=false){
  if(state.duel&&!automatic)return
  if(!state.run||state.run.clear)return;
  const manual=automatic?null:{start:performance.now(),skill,hp:state.run.hp,life:state.run.life,reply:intent(),round:state.run.turn+1}
  if(skill!==-1&&(a!==1||!tree().bar.includes(skill)||state.run['cd'+skill]))return
  if(a===3&&(!state.run.backstab||state.run.alert>25||state.run.turn))return;
  if(!state.run.left&&a!==1&&a!==3)return;
  let blow=counter(),now=performance.now(),hit=false,attack=false;
  if(a===2){
    if(!state.run.stones||state.run.slow||!state.run.left)return;
    state.run.stones--;
    state.run.slow=true;
    state.run.alert=Math.max(0,state.run.alert-45);
    state.msg='Distracted! Slower timing until your next steal.';
    render();
    return
  }
  for(const i of activeIds(currentHero()))state.run['cd'+i]=Math.max(0,(state.run['cd'+i]||0)-1)
  const r=state.run, hero=state.player.hero, log=[]
  state.combatLog=log
  state.lastCrit=false
  state.lastSkill=-1
  const heroTurn=r.tactical?startTurn(r,'hero',stats()[1],a!==0,log):null
  const skipped=heroTurn?.skip
  if(skipped){
    skill=-1
    if(automatic)state.duel.skill=-1
    else manual.skill=-1
  }
  const equipped=new Set(state.player.wear.map(id=>signatureOf(gear[id])?.power))
  const used=skill>=0,effect=skillEffects(skill)
  if(used)state.run['cd'+skill]=talent(skill).cd
  state.stamp=now;
  if(skipped){
    state.msg=skipped+'! '
    attack=true
    hit=true
    r.lastDamage=0
    log.push({side:'hero',id:skipped,amount:0})
    if(automatic)Object.assign(state.duel,{wound:r.life,healed:r.hp,skip:skipped})
  }else if(a===1||a===3){
    const eliteBonus=r.elite?(power('eliteHit')?.value??0):0
    let st=stats(),critical=Math.random()*100<st[5],amount=(eliteBonus+(used?heroHit(skill):damage())+(a===3?(currentHero().traits.backstab??1):0))*(critical?2:1);
    if(critical&&equipped.has('critical'))amount+=2
    if(r.ignited){amount++;delete r.ignited}
    if(equipped.has('burn'))r.ignited=true
    if(!r.freeze&&equipped.has('freeze')&&Math.random()<.15)r.freeze=true
    state.lastCrit=critical
    state.lastSkill=skill
    const boss=power('bossMultiplier'),repeat=power('repeat')
    const crown=state.run.room===3&&!!boss
    if(crown)amount=Math.round(amount*boss.value)
    const twice=!!repeat&&amount<state.run.life&&Math.random()<repeat.value
    if(twice)amount*=2
    amount=masteredHit(state.player,r,amount,true)
    if(automatic){
      state.duel.twice=twice;
      state.duel.crown=crown
    }
    if(r.tactical){
      const delta=matchup(byId.get(r.mob),r.element,strength(r.element,state.player.wear,gear))
      const adjusted=elementalDamage(amount,delta)
      if(adjusted!==amount)log.push({side:'hero',id:delta>0?'Weakness':'Resistance',amount:adjusted-amount})
      amount=adjusted
      const result=heroStrike(r,hero,skill,amount,critical,log)
      amount=result.hits.reduce((sum,n)=>sum+n,0)
      st[6]=Math.min(50,st[6]+result.drain)
      if(automatic)state.duel.hits=result.hits
    }
    let drain=Math.floor(Math.min(amount,state.run.life)*st[6]/100+(state.run.drain||0));
    state.run.drain=((state.run.drain||0)+Math.min(amount,state.run.life)*st[6]/100)%1;
    let healBy=effect.heal??0
    const healed=Math.min(st[1],r.hp+drain+healBy)
    if(r.tactical&&healed>r.hp)log.push({side:'hero',id:'Heal',amount:healed-r.hp})
    r.hp=healed
    state.run.life=Math.max(0,state.run.life-amount);
    attack=true;
    state.msg=(twice?repeat.name+' ×2! ':'')+(crown?boss.name+'! ':'')+(used?talent(skill).name+'! ':'')+(critical?'Critical! ':'')+'Dealt '+amount+' damage. '+(drain?'Drained '+drain+' HP. ':'');
    if(automatic){
      state.duel.wound=state.run.life;
      state.duel.healed=state.run.hp
    }
    state.run.shell=0;
    state.run.backstab=false;
    state.run.lastDamage=amount;
    if(r.tactical)react(r,'foe',amount,hero,log)
    hit=!!r.life
  }
else{
    let d=Math.abs(pos(now)-50);
    state.run.slow=false;
    state.run.left--;
    const zone=width();
    state.run.chill=0;
    if(d<=zone){
      state.run.success++;
      state.msg=(d<=5?'Perfect! ':'Stole ')+drop()+(d<=5?' + '+drop():'');
      if(d>5)state.run.alert+=Math.max(0,26+state.player.area*2+(traits[state.run.mob]==='Watchful'?12:0)-stats()[2])
    }
else{
      state.msg='Missed! ';
      state.run.alert+=Math.max(0,45+(traits[state.run.mob]==='Watchful'?12:0)-stats()[2]);
      if(d>42)hit=true
    }
    if(state.run.alert>=76)hit=true
  }
  const actionPlan=plan(r)
  const foeTurn=hit&&r.hp>0&&r.tactical?startTurn(r,'foe',r.max,!actionPlan.rest&&!effect.stun&&!r.guard&&!r.freeze,log):null
  if(hit&&(effect.stun||foeTurn?.skip||r.hp<=0)){
    blow=0;
    state.run.turn++;
    const reason=r.hp<=0?'No counter':foeTurn?.skip||'Stunned'
    state.msg+=' '+reason+'! Counter cancelled.'
    if(automatic)state.duel.stop=reason
    if(foeTurn?.skip)log.push({side:'foe',id:reason,amount:0})
  }
else if(hit){
    blow=Math.max(0,threat(state.run.life)-(effect.reduce??0));
    let frozen=state.run.freeze;
    if(state.run.freeze)state.run.freeze=false;else if(state.run.guard&&!actionPlan.rest)state.run.guard=false;
    const dodge=power('dodge')
    if(blow&&((dodge&&Math.random()<dodge.value)||(equipped.has('evade')&&Math.random()<.1))){
      blow=0;
      state.msg+=' Dodged!';
      if(automatic)state.duel.stop='Dodged'
    }
    if(blow&&equipped.has('ward')&&!r.wardUsed){
      r.wardUsed=true
      blow--
      if(!blow&&automatic)state.duel.stop='Ward'
    }
    if(r.tactical&&blow){
      const hits=strike(r,'foe',blow,actionPlan,log)
      blow=hits.reduce((sum,n)=>sum+n,0)
      if(automatic)state.duel.enemyHits=hits
    }
    state.run.hp-=blow;
    state.run.alert=0;
    const action=blow&&actionPlan.signature?cast():intent();
    const drain=variants[r.variant]?.drain
    if(blow&&drain&&r.life>0&&r.life<r.max){
      r.life=Math.min(r.max,r.life+drain)
      state.msg+=' Corruption healed '+drain+' HP.'
    }
    if(r.tactical&&blow){
      apply(r,'foe',actionPlan.apply,log)
      react(r,'hero',blow,hero,log)
    }
    state.run.turn++;
    state.msg+=blow?' '+action+' hit for '+blow+' HP.':frozen?' Frozen!':' No damage taken.'
  }
  heroTurn?.finish()
  foeTurn?.finish()
  updateRage(r)
  if(!r.life){
    recordKill(state.player,r)
    huntKill(state.player,r)
    state.msg+='Defeated '+enemies[r.mob]+'! '
    const won=[]
    while(r.left>0){
      won.push(drop())
      if(bonusMaterial(state.player,r))r.masteryDrop=true
      r.left--
    }
    if(won.length){
      const counts=new Map()
      for(const name of won)counts.set(name,(counts.get(name)??0)+1)
      state.msg+=Array.from(counts,([name,n])=>name+(n>1?' x'+n:'')).join(', ')+'. '
    }
  }
  const revive=power('revive')
  if(state.run.hp<=0&&!state.run.reborn&&revive){
    state.run.reborn=true;
    state.run.hp=Math.ceil(stats()[1]*revive.value);
    state.msg+=' '+revive.name+' revived you with '+state.run.hp+' HP!'
    if(automatic)state.duel.revive=true
  }
  state.run.lastHit=hit?blow:0;
  if(!attack)state.run.lastDamage=0;
  state.mode=attack?(hit?'both':'strike'):hit?'hurt':'loot';
  if(!automatic&&(!state.run.life||state.run.hp<=0)){
    state.run.duel=true;
    state.run.rounds=manual.round
    state.duel={...manual,healed:Math.max(0,state.run.hp+state.run.lastHit),wound:state.run.life}
    $('settingsBtn').disabled=$('help').disabled=true
    if(!attack){
      state.duel.start-=760;
      state.duel.healed=manual.hp
    }
  }
  if(state.duel){stageRound();return}
  chime(hit?132:660,hit?98:880);
  resolveRoom();
  render()
}

export { move }
