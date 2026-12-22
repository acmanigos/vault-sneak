import './setup.js'
import '../dist/main.js'
import assert from 'node:assert'
import { points, refundSkills, slotSkill, trainSkill, tree } from '../dist/characters/skills.js'
import { move } from '../dist/combat/actions.js'
import { tickBattle } from '../dist/combat/battle.js'
import { damage } from '../dist/combat/damage.js'
import { begin, home, next } from '../dist/engine/dungeon.js'
import { state } from '../dist/engine/state.js'
import { stats } from '../dist/inventory/equipment.js'
import { checkSave, fresh } from '../dist/saves/schema.js'
import { loadState } from '../dist/saves/slots.js'


let legacy=fresh();delete legacy.trees;assert.equal(checkSave(legacy).trees.length,5)
Math.random=()=>.95
for(let h=0;h<5;h++){
  state.player=fresh();
  state.player.hero=h
  assert.equal(points(),1)
  trainSkill(4);
  assert(!tree().lv[4])
  trainSkill(1);
  assert.equal(points(),0)
  state.player.xp=1440
  let old=stats()
  for(let j of [2,3,4,0,1])for(let i=0;i<5;i++)trainSkill(j)
  assert.equal(points(),0);
  assert.equal(tree().bar.length,3)
  assert(stats()[[3,1,6,5,2][h]]>old[[3,1,6,5,2][h]])
  slotSkill(1);
  slotSkill(3);
  assert.deepEqual(tree().bar,[0,2,3])
  checkSave(JSON.parse(state.lastRaw))
  refundSkills();
  trainSkill(1);
  trainSkill(2);
  trainSkill(3)
  begin(0);
  Object.assign(state.run,{mob:0,life:25,max:100,freeze:false,turn:1,hp:4})
  let d=damage(),raw=stats()[0]
  move(1,0)
  assert.equal(state.run.lastDamage,[d,d,raw+2,3*d,2*d][h])
  assert.equal(state.run.hp,[3,4,2,2,2][h])
  assert.equal(state.run.cd0,3)
  let snap=state.lastRaw;
  move(1,0);
  assert.equal(state.lastRaw,snap)
  loadState(checkSave(JSON.parse(snap)),'');
  assert.equal(state.run.cd0,3)
  state.run.life=100;
  move(1,1);
  assert.equal(state.run.cd0,2);
  assert.equal(state.run.cd1,4)
  move(1,2);
  assert.equal(state.run.lastHit,0);
  assert.equal(state.run.cd0,1)
  move(1);
  assert.equal(state.run.cd0,0)
  state.run.clear=true;
  next();
  assert.equal(state.run.cd1,0);
  home(true)
  slotSkill(1);
  slotSkill(3);
  begin(0);
  state.run.mob=0;
  move(1,3);
  assert.equal(state.run.lastDamage,raw+1);
  if(state.duel)tickBattle(state.duel.start+3500);
  home(true)
}
console.log('five classes passed')
