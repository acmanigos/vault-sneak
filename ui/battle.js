import { variantLabel } from '../data/hunting.js'
import { encounterElement } from './elements.js'
import { badges } from './tactics.js'
import { skillEffects, talent, tree } from '../characters/skills.js'
import { classes } from '../data/classes.js'
import { areas, enemies } from '../data/world.js'
import { chime } from '../engine/audio.js'
import { state } from '../engine/state.js'
import { stats } from '../inventory/equipment.js'
import { skillOdds, power } from '../inventory/loot.js'
import { save } from '../saves/storage.js'
import { $, row } from './controls.js'

function stageRound(){
  const d=state.duel
  d.crit=state.msg.includes('Critical!')
  d.name=d.skip||(d.skill<0?'Strike':talent(d.skill).name)+(d.twice?' ×2':'')
  d.dead=!state.run.life||state.run.hp<=0
  d.end=!state.run.life?690:state.run.hp<=0?1450:1540
  if(state.run.life&&!state.run.lastHit)d.stop=skillEffects(d.skill).stun?'Stunned':d.stop||'Deflected'
  state.run.hp=Math.max(0,state.run.hp);
  save()
  $('top').innerHTML='<label>'+areas[state.player.area]+(state.run.apex?' · APEX':'')+' · ROOM '+state.run.room+'/3</label><div class=duelHP>'+[classes[state.player.hero][0],variantLabel(state.run)+enemies[state.run.mob]].map((name,i)=>'<div><b>'+name+'</b> <span id="hp'+i+'"></span><progress id="life'+i+'"></progress></div>').join('')+'</div>'
  $('play').innerHTML='<div class=duelText><label>⚔ BATTLE · ROUND '+d.round+'</label><h2 id=castName></h2><p id=detail role=status></p></div>'
  $('panel').innerHTML=badges()+'<label>IN BATTLE</label><h2>'+state.run.gold+' gold · '+state.run.xp+' XP at risk</h2><p>'+skillOdds()+'% chance to use a ready skill each turn.'+encounterElement()+'</p>'+tree().bar.map(i=>row(talent(i).name,state.run['cd'+i]?'Cooldown · '+state.run['cd'+i]:'Ready')).join('')
  duelHUD(Math.max(0,performance.now()-d.start))
}
function duelHUD(age){
  const d=state.duel,hero=age<760||!state.run.life,land=age>=(hero?330:1090),death=d.dead&&age>=d.end
  const phase=death?4:hero?(land?1:0):(land?3:2)
  if(phase===d.state)return
  d.state=phase
  const hp=age<330?d.hp:age<1090?d.healed:Math.max(0,state.run.hp),life=age<330?d.life:age<1090?d.wound:state.run.life
 ;
  [hp,life].forEach((v,i)=>{
    let max=i?state.run.max:stats()[1];
    $('hp'+i).textContent=v+'/'+max;
    $('life'+i).max=max;
    $('life'+i).value=v
  })
  $('castName').textContent=death?(!state.run.life?'Victory':'Defeat'):hero?d.name+(d.crit&&land?' · Critical!':''):d.stop||d.reply
  $('detail').textContent=death?(!state.run.life?enemies[state.run.mob]:classes[state.player.hero][0])+' fell in battle.':hero?classes[state.player.hero][0]+(land?' dealt '+state.run.lastDamage+' damage'+(d.healed>d.hp?' · +'+(d.healed-d.hp)+' HP':''):' attacks'):enemies[state.run.mob]+(d.stop?' · No damage':land?' dealt '+state.run.lastHit+' damage'+(state.run.life>d.wound?' · +'+(state.run.life-d.wound)+' HP':''):' counters')
  if(hero&&land&&!death&&(d.twice||d.crown))$('detail').textContent+=' · '+[d.twice?power('repeat')?.name:null,d.crown?power('bossMultiplier')?.name:null].filter(Boolean).join(' + ')
  if(!hero&&land&&d.revive){
    $('castName').textContent=power('revive')?.name;
    $('detail').textContent='Revived with '+state.run.hp+' HP';
    chime(440,660,880)
  }
  if(death)chime(...(!state.run.life?[392,523,784]:[220,165,98]))
 else if(land)chime(...(hero?[d.crit?880:440,330]:d.stop?[555]:[165,98]))
}

export { stageRound, duelHUD }
