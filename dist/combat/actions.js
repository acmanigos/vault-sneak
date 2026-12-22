import { activeIds } from '../data/classes.js'
import { currentHero } from '../engine/progression.js'
import { heroHit, skillEffects, talent, tree } from '../characters/skills.js'
import { counter, damage } from './damage.js'
import { cast, intent, threat } from './monsters.js'
import { enemies, traits } from '../data/world.js'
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
  const used=skill>=0,effect=skillEffects(skill)
  if(used)state.run['cd'+skill]=talent(skill).cd
  state.stamp=now;
  if(a===1||a===3){
    let st=stats(),critical=Math.random()*100<st[5],amount=((used?heroHit(skill):damage())+(a===3?(currentHero().traits.backstab??1):0))*(critical?2:1);
    const boss=power('bossMultiplier'),repeat=power('repeat')
    const crown=state.run.room===3&&!!boss
    if(crown)amount=Math.round(amount*boss.value)
    const twice=!!repeat&&amount<state.run.life&&Math.random()<repeat.value
    if(twice)amount*=2
    if(automatic){
      state.duel.twice=twice;
      state.duel.crown=crown
    }
    let drain=Math.floor(Math.min(amount,state.run.life)*st[6]/100+(state.run.drain||0));
    state.run.drain=((state.run.drain||0)+Math.min(amount,state.run.life)*st[6]/100)%1;
    let healBy=effect.heal??0
    state.run.hp=Math.min(st[1],state.run.hp+drain+healBy);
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
    if(!state.run.life){
      state.player.kills++;
      state.msg+='Defeated '+enemies[state.run.mob]+'! ';
      let won=[];
      while(state.run.left>0){won.push(drop());state.run.left--}
      state.msg+=won.join(', ');
    }else hit=true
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
  if(hit&&effect.stun){
    blow=0;
    state.run.turn++;
    state.msg+=' Stunned! Counter cancelled.'
  }
else if(hit){
    blow=Math.max(0,threat(state.run.life)-(effect.reduce??0));
    let frozen=state.run.freeze;
    if(state.run.freeze)state.run.freeze=false;else if(state.run.guard&&state.run.turn%3!==2)state.run.guard=false;
    const dodge=power('dodge')
    if(blow&&dodge&&Math.random()<dodge.value){
      blow=0;
      state.msg+=' Dodged!';
      if(automatic)state.duel.stop='Dodged'
    }
    state.run.hp-=blow;
    state.run.alert=0;
    const action=blow&&state.run.turn%3===1?cast():intent();
    state.run.turn++;
    state.msg+=blow?' '+action+' hit for '+blow+' HP.':frozen?' Frozen!':' No damage taken.'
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
