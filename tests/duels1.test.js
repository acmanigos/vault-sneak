import './setup.js'
import '../dist/main.js'
import assert from 'node:assert'
import { startBattle, tickBattle } from '../dist/combat/battle.js'
import { begin, home } from '../dist/engine/dungeon.js'
import { state } from '../dist/engine/state.js'
import { checkSave, fresh } from '../dist/saves/schema.js'
import { loadState } from '../dist/saves/slots.js'


for(let win of [true,false]){
  state.player=fresh();
  begin(0);
  state.run.life=win?1:4;
  state.run.hp=1;
  Math.random=()=>.9
  startBattle();
  assert(state.duel.dead);
  let file=checkSave(JSON.parse(state.lastRaw));
  state.duel=null
  loadState(file,'reload');
  assert(state.duel.dead);
  tickBattle(state.duel.start+3500)
  if(win){
    assert(state.run.clear&&state.player.kills===1);
    home(true)
  }else assert(!state.run)
}
console.log('both terminal reloads passed')
