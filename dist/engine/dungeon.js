import { dungeons } from '../data/dungeons.js'
import { encounter, bankSignatures, huntNote } from './hunting.js'
import { bossRelics, relicOf } from '../data/relics.js'
import { elements } from '../data/elements.js'
import { materialLimits } from '../data/rewards.js'
import { rewardNote } from './mastery.js'
import { economy, shardCount } from '../data/progression.js'
import { resetEncounter } from '../combat/tactics.js'
import { activeIds } from '../data/classes.js'
import { currentHero } from '../engine/progression.js'
import { strength } from '../data/elements.js'
import { gear, loot, recipes, value } from '../data/items.js'
import { rank } from './progression.js'
import { areas, routes, byId } from '../data/world.js'
import { chime } from './audio.js'
import { state } from './state.js'
import { rebuild, stats } from '../inventory/equipment.js'
import { bankHunt, findGear, named, power, relicRemaining } from '../inventory/loot.js'
import { migrate } from '../saves/schema.js'
import { modal } from '../ui/controls.js'
import { render } from '../ui/presentation.js'


function unlocked(i){
  return Number.isInteger(i)&&!!dungeons[i]&&(!i||state.player.clears.some(n=>n>=i-1))
}
export function apexAvailable(){
  return state.player.area>=3 && state.run?.clear && state.run.room===2
}
function pathChoice(elite){
  if(elite===2&&!apexAvailable())return
  if(!state.run||!state.run.clear||state.run.room>=3)return;
  modal.close();
  next(!!elite,elite===2)
}
function block(){
  if(!state.run||state.run.clear||!state.run.blocks||state.run.guard||state.run.freeze)return;
  state.run.blocks--;
  state.run.guard=true;
  state.msg='Guard raised. The next hit in this room is blocked.';
  render()
}
function heal(){
  if(!state.run||state.run.clear||!state.run.potions||state.run.hp>=stats()[1])return;
  state.run.potions--;
  const amount=4+Math.max(0,state.player.workshop[1]-3)+(power('potionHeal')?.value??0)
  state.run.hp=Math.min(stats()[1],state.run.hp+amount);
  state.msg='Drank a potion. Restored up to '+amount+' HP.';
  render()
}
function begin(i,tactical=false,element=-1){
  if(element!==-1&&!strength(element,state.player.wear,gear,state.player.runes))return
  if(state.run||!unlocked(i))return;
  modal.close();
  state.player.area=i;
  state.run={room:0,gold:0,xp:0,completed:0,legacy:false,bag:[],hp:stats()[1],stones:2+(currentHero().traits.stones??0)};
  if(tactical)state.run.tactical=true
  if(element!==-1)state.run.element=element
  migrate();
  state.run.potions+=power("potion")?.value??0
  state.run.stones+=power("stone")?.value??0
  next()
}
export function campfireHeal(){
  const {player,run}=state
  const bonus=run?.room===2&&!run.tactical&&!player.cycle
    ? economy.classicBossRest[player.area]??0 : 0
  return 2+bonus+(power("campfire")?.value??0)
}
function next(elite=false,apex=false){
  if(apex&&(!elite||!apexAvailable()))return
  if(!state.run||state.run.room>=3||state.run.room&&!state.run.clear)return;
  if(state.run.room&&!elite)state.run.hp=Math.min(stats()[1],state.run.hp+campfireHeal());
  state.run.room++;
  delete state.run.masteryStep
  delete state.run.masteryDrop
  let pool=routes[state.player.area].slice(0,-1).filter(m=>m!==state.run.mob);
  state.run.mob=state.run.room===3?routes[state.player.area].at(-1):pool[Math.floor(Math.random()*pool.length)];
  if(!state.player.seen.includes(state.run.mob))state.player.seen.push(state.run.mob);
  state.run.life=state.run.max=dungeons[state.player.area].hp[state.run.room-1];
  const hp=byId.get(state.run.mob).hp;
  if(hp)state.run.life=state.run.max=hp;
  if(state.player.cycle)state.run.life=state.run.max=Math.ceil(state.run.max*(1+.45*state.player.cycle));
  state.run.lastDamage=state.run.lastHit=0;
  state.run.elite=elite;
  if(apex)state.run.apex=true
  else delete state.run.apex
  encounter(state.player,state.run)
  if(state.run.tactical)resetEncounter(state.run)
  state.combatLog=[]
  if(elite)state.run.life=state.run.max=Math.ceil(state.run.max*(apex?2:1.25));
  for(const i of activeIds(currentHero()))state.run['cd'+i]=0
  Object.assign(state.run,{shell:0,chill:0,guard:false,turn:0,blocks:1+(currentHero().traits.blocks??0),freeze:!!currentHero().traits.freeze,backstab:true});
  if(state.run.room===3)state.run.blocks+=power("bossBlock")?.value??0
  state.run.alert=0;
  state.run.success=0;
  state.run.left=3;
  state.run.slow=false;
  state.run.bet=false;
  state.run.clear=false;
  state.msg='Steal in green. Gold gives two drops and no alert.';
  state.mode='';
  render()
}
function slip(){
  if(!state.run||state.run.clear||state.run.success<(state.run.room===3?2:1))return;
  state.run.left=0;
  state.msg='Escaped unnoticed.';
  resolveRoom();
  render()
}
function retry(){
  if(!state.run||state.run.clear||state.run.left||state.run.hp<=1)return;
  state.run.hp--;
  state.run.left=3;
  state.run.alert=0;
  state.msg='Lock reset. −1 HP.';
  render()
}
function resolveRoom(){
  if(!state.run.left&&!state.run.clear){
    if(state.run.life&&state.run.success<(state.run.room===3?2:1)){
      state.msg+=' Lock jammed. Fight, retry or extract.';
      return
    }
    state.run.clear=true;
    state.run.completed++;
    if(state.run.apex&&!state.run.life){
      state.run.gold+=60
      state.msg+=' Apex bounty +60 gold.'
    }
    if(!state.run.life){
      const bounty=state.run.room===3&&power('bossGold')?.value
      if(bounty){
        state.run.gold+=bounty
        state.msg+=' Stormcaller +'+bounty+' gold.'
      }
      state.msg+=rewardNote(state.player,state.run)+huntNote(state.run)
      const name=byId.get(state.run.mob).resist
      const key='shard'+elements.indexOf(name), count=shardCount(state.run)
      state.run[key]=(state.run[key]||0)+count
      state.msg+=' +'+count+' '+name+' shard'+(count===1?'':'s')+'.'
    }
    findGear();
    let gain=([9,12,20][state.run.room-1]+state.player.area*6)+(state.run.elite?10:0);
    gain=Math.ceil(gain*(1+.25*state.player.cycle));
    state.run.xp+=gain;
    state.msg+=' +'+gain+' XP.';
    if(state.run.room===3&&(state.run.completed===3||state.run.legacy)){
      let extra=10+10*state.player.area;
      state.run.gold+=extra;
      state.msg+=' +'+extra+' gold.';
      if(!state.player.clears.includes(state.player.area)){
        state.player.clears.push(state.player.area);
        const {material,shards}=dungeons[state.player.area]
        state.run.bag.push(material)
        if(shards){
          const element=byId.get(state.run.mob).resist
          const key='shard'+elements.indexOf(element)
          state.run[key]=(state.run[key]??0)+shards
          state.msg+=' +'+shards+' '+element+' shards.'
        }
        state.run.xp+=15;
        state.msg+=' First clear! +15 XP and '+loot[material]+'. '+(areas[state.player.area+1]?areas[state.player.area+1]+' unlocked.':'Final vault cleared!');
        state.run.bet=true
      }
    }
  }
}
function home(ok){
  if(state.duel)return;
  let total=state.run.gold;
  if(ok){
    bankHunt()
    bankSignatures(state.player,state.run)
    for(let a of state.run.finds){
      let idx=named(a);
      if(idx>=0&&!state.player.book.includes(idx))state.player.book.push(idx);
      state.player.owned.push(recipes+state.player.relics.length);
      state.player.relics.push(a)
    }
    rebuild();
    let before=rank();
    state.player.xp+=state.run.xp;
    state.player.gold+=total;
    if(state.run.dry!==undefined)state.player.dry=state.run.dry
    let banked=0
    elements.forEach((_,i)=>{
      const qty=state.run['shard'+i]||0
      if(!qty)return
      state.player.shards??=elements.map(()=>0)
      state.player.shards[i]+=qty
      banked+=qty
    })
    state.run.bag.forEach(i=>state.player.stash[i]++);
    state.player.best=Math.max(state.player.best,total);
    state.player.wins++;
    state.msg='Banked '+total+' gold and '+state.run.bag.length+' materials. Shards banked · '+banked+'. Gear found: '+state.run.finds.length+'. +'+state.run.xp+' XP.'+(rank()>before?' Level up! Now level '+rank()+'. +'+(2*(rank()-before))+' SP per class.':'');
    if(state.run.hunt){
      const item=bossRelics.find(it=>it.boss===state.run.mob)
      const won=state.run.finds.some(row=>relicOf(row)===item)
      state.msg+=won?' '+item.name+' secured!':' '+item.name+' guaranteed within '+relicRemaining(item)+' more kills.'
    }
    chime(523,784,1047)
  }
else{
    state.msg='Captured! Lost '+total+' gold, '+state.run.bag.length+' materials, '+state.run.finds.length+' pieces of gear and '+state.run.xp+' XP. Your stash is safe.';
    chime(200,120)
  }
  state.run=null;
  state.mode='';
  state.filterSlot=-1;
  state.tab=ok&&!state.player.owned.some(i=>i>=recipes)?1:0;
  render()
}
function drop(){
  let best=0;
  for(let i=0;i<=stats()[4]+Math.floor(state.player.area/2);i++){
    let n=Math.random()*100;
    best=Math.max(best,materialLimits.findIndex(x=>n<x))
  }
  best=Math.min(best,state.player.area+2);
  state.run.bag.push(best);
  state.run.gold+=Math.ceil(value[best]/2);
  return loot[best]
}
function gamble(){
  if(!state.run||state.run.bet||!state.run.bag.length)return;
  state.run.bet=true;
  let lost=state.run.bag.pop();
  state.run.gold-=Math.ceil(value[lost]/2);
  state.msg='Gambled '+loot[lost]+'. '+(Math.random()<.5?'Lost it.':'Won '+drop()+'!');
  render()
}

export { rank, unlocked, pathChoice, block, heal, begin, next, slip, retry, resolveRoom, home, drop, gamble }
