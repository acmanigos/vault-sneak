import './setup.js'
import '../dist/main.js'
import assert from 'node:assert'
import { frame } from '../dist/animations/scene.js'
import { move } from '../dist/combat/actions.js'
import { startBattle, tickBattle } from '../dist/combat/battle.js'
import { damage } from '../dist/combat/damage.js'
import { gear } from '../dist/data/items.js'
import { begin, home } from '../dist/engine/dungeon.js'
import { state } from '../dist/engine/state.js'
import { equip, stats } from '../dist/inventory/equipment.js'
import { findGear, named, skillOdds } from '../dist/inventory/loot.js'
import { checkSave, fresh } from '../dist/saves/schema.js'
import { inspectGear } from '../dist/ui/gear.js'
import { legendBook } from '../dist/ui/menus.js'


Math.random=()=>.99
let old=fresh();delete old.book;assert.deepEqual(checkSave(old).book,[])
begin(0);state.run.room=3;findGear();assert(named(state.run.finds[0])>=0);home(false);assert(!state.player.book.length)
for(let n=0;n<6;n++){
  begin(0);
  state.run.room=3;
  Math.random=()=>.19;
  findGear()
  assert(!state.player.book.includes(named(state.run.finds[0])))
  home(true);
  legendBook();
  checkSave(JSON.parse(state.lastRaw));
  assert.equal(state.player.book.length,n+1)
}
begin(0);state.run.room=3;Math.random=()=>.20;findGear();assert.equal(named(state.run.finds[0]),-1);home(false)
begin(0);state.run.elite=true;Math.random=()=>.099;findGear();assert(named(state.run.finds[0])>=0);home(false)
function wear(i){
  let j=state.player.owned.find(j=>named(gear[j])===i);
  equip(j);
  inspectGear(j)
}
wear(0);assert.equal(stats()[6],15)
begin(0);state.run.mob=7;state.run.hp=1;state.run.life=state.run.max=80;state.run.turn=2;Math.random=()=>.95;move(1);move(1);assert.equal(state.run.hp,1);assert(state.run.drain>.7);home(false)
wear(1);begin(0);state.run.hp=1;state.run.life=state.run.max=100;startBattle();assert(state.duel.revive);assert.equal(state.run.hp,Math.ceil(stats()[1]*.3));frame(state.duel.start+1200);state.run.hp=1;state.run.drain=0;tickBattle(state.duel.start+1550);assert(!state.duel.revive&&state.duel.dead);tickBattle(state.duel.start+3100)
wear(2);wear(3);wear(4);wear(5);assert.equal(skillOdds(),80)
begin(0);state.run.mob=7;state.run.room=3;state.run.life=state.run.max=100;state.run.turn=1;state.run.freeze=false
Math.random=()=>.14;startBattle();assert(state.duel.twice&&state.duel.crown&&state.duel.stop==='Dodged');assert.equal(state.run.lastDamage,Math.round(damage()*1.3)*2);assert.equal(state.run.lastHit,0);frame(state.duel.start+500);frame(state.duel.start+1200)
Math.random=()=>.20;tickBattle(state.duel.start+1550);assert(!state.duel.twice)
state.run.cd0=0;Math.random=()=>.79;tickBattle(state.duel.start+1550);assert.equal(state.duel.skill,0)
state.run.cd0=0;Math.random=()=>.8;tickBattle(state.duel.start+1550);assert.equal(state.duel.skill,-1)
console.log("collection, save compatibility, drop thresholds and six effects passed")
