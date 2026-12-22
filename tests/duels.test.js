import './setup.js'
import '../dist/main.js'
import assert from 'node:assert'
import { frame } from '../dist/animations/scene.js'
import { trainSkill } from '../dist/characters/skills.js'
import { startBattle, tickBattle } from '../dist/combat/battle.js'
import { routes } from '../dist/data/world.js'
import { begin, home } from '../dist/engine/dungeon.js'
import { state } from '../dist/engine/state.js'
import { stats } from '../dist/inventory/equipment.js'
import { checkSave, fresh } from '../dist/saves/schema.js'


let seed = 1977
Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647
let wins=0,losses=0,attacks=0,abilitiesUsed=0
for(let h=0;h<5;h++)for(let m of routes.flat())for(let strong of [false,true]){
  state.player=fresh();
  state.player.hero=h;
  state.player.xp=strong?1440:0;
  trainSkill(1);
  if(strong)trainSkill(2)
  begin(0);
  state.run.mob=m;
  state.run.life=state.run.max=strong?9:20;
  state.run.hp=strong?stats()[1]:1
  startBattle()
  for(let j=0;state.duel&&j<150;j++){
    let d=state.duel;
    assert.equal(d.round,j+1);
    if(d.skill>=0)abilitiesUsed++;else attacks++
    for(let age of [0,230,340,530,765,1010,1100,1370,1500,1600,2100,2480,2800]){
      if(age>=d.end+(d.dead?1500:0))break
      frame(d.start+age)
    }
    if(d.dead){assert(state.duel);assert.equal(d.state,4)}
    tickBattle(d.start+d.end+(d.dead?1500:0)+1)
  }
  assert(!state.duel)
  if(state.run){
    assert(state.run.clear&&state.run.life===0&&state.player.kills===1&&state.run.completed===1);
    wins++;
    home(true)
  }
 else{assert(!state.player.kills);losses++}
  checkSave(JSON.parse(state.lastRaw))
}
console.log({wins,losses,attacks,abilitiesUsed})
