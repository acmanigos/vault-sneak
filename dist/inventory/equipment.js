import { addBonuses, dustYield } from './reforge.js'
import { economy, upgradeOffer } from '../data/progression.js'
import { passiveStats } from '../characters/effects.js'
import { currentHero, rank, tree } from '../engine/progression.js'
import { statRow, extras, families, gear, loot, recipes, value } from '../data/items.js'
import { chime } from '../engine/audio.js'
import { state } from '../engine/state.js'
import { modal } from '../ui/controls.js'
import { inspectGear } from '../ui/presentation.js'
import { render } from '../ui/presentation.js'

function weapon(j,lines=state.player.forges?.[j]?.current){
  let a=gear[j].slice(),n=state.player.upgrades[j]||0;
  if(n){
    a[0]+=' +'+n;
    a[5]+=Math.ceil(n/3);
    a[10]=(a[10]||0)+n
  }
  return addBonuses(a,lines)
}
function rebuild(){
  gear.length=recipes;
  gear.push(...state.player.relics)
}
function enhance(i){
  const p=state.player
  if(state.run||!p.owned.includes(i)||gear[i][1]!==0)return
  const element=gear[i][2], offer=upgradeOffer(p,i,element)
  if(!offer?.ready)return
  const {gold,shards,chance,target,attempt}=offer
  const success=chance===100||Math.random()<chance/100
  if(shards)p.shards[element]-=shards
  if(success){
    p.gold-=gold
    p.upgrades[i]=target
    delete p.misses?.[i]
    state.msg='Enhanced to +'+target+'.'
  }else{
    p.misses??={}
    p.misses[i]=attempt
    state.msg='Upgrade failed. Spent '+shards+(shards===1?' shard':' shards')+'. Gold and weapon level kept.'
  }
  modal.close()
  render()
  inspectGear(i,state.msg)
}
function salvage(i){
  if(state.run||state.player.forges?.[i]?.offer||i<recipes||state.player.wear.includes(i)||!state.player.owned.includes(i))return;
  if(!confirm('Dismantle '+gear[i][0]+' permanently?'))return;
  const dust=dustYield(gear[i][2])
  state.player.dust=(state.player.dust??0)+dust
  delete state.player.forges?.[i]
  state.player.stash[gear[i][2]]++;
  state.player.owned=state.player.owned.filter(j=>j!==i);
  state.player.relics[i-recipes]=null;
  delete state.player.upgrades[i];
  delete state.player.misses?.[i]
  rebuild();
  modal.close();
  state.msg='Recovered a crafting material and '+dust+' forge dust.';
  render()
}
function sets(wear=state.player.wear){
  let totals=[0,0,0,0,0,0,0],parts=[],counts=[0,0,0,0,0,0];
  for(let id of wear)if(id>=0)counts[gear[id][2]]++;
  counts.forEach((n,i)=>{
    if(n>=2){
      totals[1]+=2;
      if(n>=4)totals[0]+=1;
      parts.push(families[i]+' ×'+n+' · +2 HP'+(n>=4?' · +1 ATK':''))
    }
  });
  return {totals,parts}
}
function stats(){
  const buffs=sets().totals;
  const hero=statRow(passiveStats(currentHero(),tree().lv))
  const base=[1+Math.floor((rank()-1)/2),6+state.player.level+Math.floor(rank()/2),0,0,0,0,0]
  const result=base.map((v,i)=>v+hero[i]+buffs[i]+state.player.wear.reduce((n,j)=>
    n+(j<0?0:weapon(j)[5+i]||0),0))
  result[5]=Math.min(80,result[5]);
  result[6]=Math.min(50,result[6]);
  return result
}
function forgeExtra(i){
  let a=extras[i];
  if(state.run||!a||state.player.relics.some(o=>o?.[0]===a[0])||state.player.gold<a[4]||state.player.stash[a[2]]<a[3])return;
  state.player.gold-=a[4];
  state.player.stash[a[2]]-=a[3];
  state.player.owned.push(recipes+state.player.relics.length);
  state.player.relics.push(a.slice());
  rebuild();
  state.filterSlot=-1;
  state.tab=0;
  state.msg=a[0]+' crafted. Tap it in your backpack to equip.';
  chime(440,660,880);
  render()
}
function craft(i){
  let a=gear[i];
  if(state.run||state.player.owned.includes(i)||state.player.gold<a[4]||state.player.stash[a[2]]<a[3])return;
  state.player.gold-=a[4];
  state.player.stash[a[2]]-=a[3];
  state.player.owned.push(i);
  state.filterSlot=-1;
  state.tab=0;
  state.msg=a[0]+' crafted. Select the item in your backpack to equip it.';
  chime(440,660,880);
  render()
}
function equip(i){
  if(state.run||!state.player.owned.includes(i))return;
  state.filterSlot=-1;
  let a=gear[i],j=a[1];
  state.player.wear[j]=state.player.wear[j]===i?-1:i;
  state.msg=a[0]+(state.player.wear[j]===i?' equipped.':' removed.');
  chime(550);
  render()
}
function trade(i){
  if(state.run)return;
  if(i<0){
    if(state.player.level>=5||state.player.gold<30*(state.player.level+1))return;
    state.player.gold-=30*(++state.player.level);
    state.msg='Training complete. +1 permanent HP.'
  }
else{
    if(!state.player.stash[i])return;
    state.player.stash[i]--;
    state.player.gold+=value[i];
    state.msg='Sold '+loot[i]+' for '+value[i]+' gold.'
  }
  render()
}
function facility(i){
  if(state.run)return;
  const cost=economy.facilityCosts[i]?.[state.player.workshop[i]]
  if(cost==null||state.player.gold<cost)return
  state.player.gold-=cost;
  state.player.workshop[i]++;
  state.msg='Hideout upgraded.';
  chime(330,494,660);
  render()
}

export { weapon, rebuild, enhance, salvage, sets, stats, forgeExtra, craft, equip, trade, facility }
