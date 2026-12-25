import { validHunting } from '../engine/hunting.js'
import { validMastery } from '../engine/mastery.js'
import { validForge } from '../inventory/reforge.js'
import { bossRelics, relicOf } from '../data/relics.js'
import { strength } from '../data/elements.js'
import { validStatus } from '../combat/status.js'
import { activeIds, heroes } from '../data/classes.js'
import { currentHero } from '../engine/progression.js'
import { starterTrees } from '../engine/progression.js'
import { gear, legends, recipes, slots } from '../data/items.js'
import { levels, byId, areas } from '../data/world.js'
import { state } from '../engine/state.js'

function fresh(){
  return {book:[],trees:starterTrees(),xp:0,seen:[],gold:15,stash:[2,0,0,0,0,0],owned:[],wear:Array(slots.length).fill(-1),wins:0,kills:0,best:0,level:0,run:null,area:0,clears:[],hero:0,relics:[],workshop:[0,0,0],upgrades:{},cycle:0}
}
// Phase 1 wrote five levels per tree. Append unlearned levels only.
function extendTrees(obj){
  if(!Array.isArray(obj.trees))return
  obj.trees.forEach((tree,h)=>{
    if(!heroes[h]||!Array.isArray(tree?.lv)||tree.lv.length<5)return
    while(tree.lv.length<heroes[h].skills.length)tree.lv.push(0)
  })
}
function normalize(obj){
  const t={...fresh(),...obj};
  while(t.wear.length<slots.length)t.wear.push(-1);
  extendTrees(t)
  return t
}
function checkSave(obj){
  const int=(v,max=1e10)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
  const array=(v,n,fn)=>Array.isArray(v)&&v.length===n&&v.every(fn);
  const item=a=>Array.isArray(a)&&a.length===12&&typeof a[0]==='string'&&/^[a-zA-Z0-9 +'-]{1,80}$/.test(a[0])&&int(a[1],slots.length-1)&&int(a[2],5)&&a.slice(1).every(v=>int(v,200));
  function need(b){if(!b)throw Error('Invalid save')}
  need(obj&&typeof obj==='object'&&Object.keys(obj).every(k=>Object.hasOwn(fresh(),k)||['mastery','shards','misses','dry','hunts','hunting','dust','forges','runes','shop','incomeAt'].includes(k)));
  need(['gold','xp','level','wins','kills','best','cycle'].every(k=>int(obj[k]))&&int(obj.level,5)&&int(obj.hero,heroes.length-1)&&int(obj.area,areas.length-1));
  if(obj.incomeAt!==undefined)need(int(obj.incomeAt,8640000000000000))
  if(obj.shop!==undefined)need(obj.shop&&int(obj.shop.period)&&int(obj.shop.sold,7))
  need(array(obj.stash,6,v=>int(v))&&array(obj.workshop,3,v=>int(v,5)));
  need(Array.isArray(obj.relics)&&obj.relics.length<=20000&&obj.relics.every(a=>a===null||item(a)));
  const list=gear.slice(0,recipes).concat(obj.relics);
  need(Array.isArray(obj.owned)&&obj.owned.every(j=>int(j)&&list[j])&&new Set(obj.owned).size===obj.owned.length);
  need(array(obj.wear,slots.length,(j,i)=>j===-1||obj.owned.includes(j)&&list[j][1]===i));
  need(Array.isArray(obj.seen)&&obj.seen.every(i=>byId.has(i))&&Array.isArray(obj.clears)&&obj.clears.every(i=>int(i,areas.length-1)));
  need(validMastery(obj)&&validHunting(obj))
  need(obj.upgrades&&Object.getPrototypeOf(obj.upgrades)===Object.prototype&&Object.entries(obj.upgrades).every(([i,n])=>/^\d+$/.test(i)&&obj.owned.includes(+i)&&int(n,10)));
  if(obj.dust!==undefined)need(int(obj.dust))
  if(obj.forges!==undefined){
    const owned=new Set(obj.owned)
    need(obj.forges&&Object.getPrototypeOf(obj.forges)===Object.prototype&&
      Object.entries(obj.forges).every(([id,record])=>String(+id)===id&&
        owned.has(+id)&&validForge(record,list[id][2])))
  }
  if(obj.hunts!==undefined)need(obj.hunts&&Object.getPrototypeOf(obj.hunts)===Object.prototype&&
    Object.entries(obj.hunts).every(([id,h])=>bossRelics.some(item=>String(item.boss)===id)&&
      h&&typeof h.collected==='boolean'&&int(h.misses)))
  if(obj.runes!==undefined){
    const owned=new Set(obj.owned)
    need(obj.runes&&Object.getPrototypeOf(obj.runes)===Object.prototype&&
      Object.entries(obj.runes).every(([id,e])=>String(+id)===id&&owned.has(+id)&&int(e,5)&&e!==list[id][2]))
  }
  if(obj.shards!==undefined)need(array(obj.shards,6,v=>int(v)))
  if(obj.dry!==undefined)need(int(obj.dry))
  if(obj.misses!==undefined)need(obj.misses&&Object.getPrototypeOf(obj.misses)===Object.prototype&&Object.entries(obj.misses).every(
    ([id,n])=>String(+id)===id&&obj.owned.includes(+id)&&list[id][1]===0&&int(n)))
  const run=obj.run;
  if(run!==null){
    need(run&&validStatus(run))
    if(run.hunt!==undefined)need(run.hunt===true&&run.clear&&run.room===3&&run.life===0&&
      bossRelics.some(item=>item.boss===run.mob&&byId.get(item.boss).area===obj.area))
    need(run.dry===undefined||int(run.dry))
    for(let i=0;i<6;i++)need(run['shard'+i]===undefined||int(run['shard'+i],100))
    need(run.element===undefined || strength(run.element,obj.wear,list,obj.runes)>0)
    need(run.apex===undefined||run.apex===true&&run.elite===true&&run.room===3&&obj.area>=3)
    const hero=heroes[obj.hero]
    need(run&&Object.keys(run).filter(key=>key.startsWith('cd')).every(key=>
      activeIds(hero).some(i=>key==='cd'+i && int(run[key],hero.skills[i].cd))))
    need(run&&typeof run==='object'&&Object.entries(run).every(([k,v])=>['bag','finds','effects'].includes(k)||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<1e9));
    need(['room','hp','left','mob','max','life','alert','success','gold','xp','stones','turn','completed','blocks','potions'].every(k=>int(run[k])));
    need(run.room>=1&&run.room<=3&&byId.has(run.mob)&&(run.hp>0||run.duel===true&&run.life>0&&!run.clear)&&run.max>0&&run.life<=run.max&&run.left<=3);
    need(Array.isArray(run.bag)&&run.bag.every(i=>int(i,5))&&Array.isArray(run.finds)&&run.finds.every(item))
    const trophies=run.finds.filter(relicOf)
    need(trophies.length<=1&&trophies.every(row=>run.hunt&&relicOf(row).boss===run.mob))
  }
  if(obj.book===undefined)obj.book=[]
  need(Array.isArray(obj.book)&&obj.book.length<=legends.length&&obj.book.every(i=>int(i,legends.length-1))&&new Set(obj.book).size===obj.book.length)
  if(obj.trees===undefined)obj.trees=starterTrees()
  extendTrees(obj)
  const budget=2*levels.filter(x=>obj.xp>=x).length
  need(array(obj.trees,heroes.length,(t,h)=>{
    const {skills}=heroes[h]
    return t && array(t.lv,skills.length,(v,i)=>int(v,skills[i].max) &&
      (!v || skills[i].requires==null || t.lv[skills[i].requires]>0)) &&
      t.lv[0]>0 && t.lv.reduce((a,b)=>a+b,0)<=budget &&
      Array.isArray(t.bar) && t.bar.length<=3 && new Set(t.bar).size===t.bar.length &&
      t.bar.every(i=>int(i,skills.length-1)&&skills[i].cd&&t.lv[i])
  }))
  return obj
}
function migrate(){
  if(!state.run)return;
  state.run.xp??=0;
  state.run.success??=0;
  state.run.completed??=0;
  state.run.legacy??=true;
  state.run.finds??=[];
  state.run.blocks??=1+(currentHero().traits.blocks??0);
  state.run.potions??=state.player.workshop[1];
  state.run.turn??=0;
  state.run.backstab??=true;
  state.run.elite??=false;
  state.run.guard??=false;
  state.run.freeze??=!!currentHero().traits.freeze;
}

export { fresh, normalize, checkSave, migrate }
