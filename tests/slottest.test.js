import './setup.js'
import '../dist/main.js'
import assert from 'node:assert'
import { begin, home, rank } from '../dist/engine/dungeon.js'
import { state } from '../dist/engine/state.js'
import { craft, equip, rebuild, sets } from '../dist/inventory/equipment.js'
import { checkSave } from '../dist/saves/schema.js'
import { askReset, commitChange, settings, switchSave } from '../dist/saves/slots.js'
import { render } from '../dist/ui/screen.js'


craft(0);equip(0);state.player.xp=200;state.player.clears=[0,1,2,3,4];render();settings();switchSave(2);assert(state.active===2&&rank()===1&&!state.player.owned.length);begin(0);checkSave(JSON.parse(state.lastRaw));switchSave(1);assert(state.active===1&&rank()===4&&state.player.wear[0]===0);askReset(0);commitChange(0);assert(rank()===1&&state.player.wear[0]===0);askReset(4);commitChange(4);assert(rank()===4);commitChange(1);assert(!state.player.clears.length&&state.player.cycle===1&&state.player.wear[0]===0);begin(0);assert(state.run.life>=6);switchSave(2);assert(state.run&&state.player.cycle===0);switchSave(3);assert(!state.run);commitChange(2);assert(!state.player.xp);switchSave(1);assert(state.run&&state.player.cycle===1);let copy=JSON.parse(state.lastRaw);commitChange(2);assert(state.player.gold===15&&!state.run);state.pending=checkSave(copy);commitChange(3);assert(state.run&&state.player.cycle===1);home(false);state.player.relics=[];for(let i=0;i<8;i++){
  state.player.relics.push(['Test',i,0,0,0,0,0,0,0,0,0,0]);
  state.player.owned.push(i+6)
}rebuild();for(let i=0;i<8;i++)equip(i+6);assert(sets().totals[0]===1&&sets().totals[1]===2);checkSave(JSON.parse(state.lastRaw));assert.throws(()=>checkSave({...state.player,wear:[0]}));console.log("all slots, resets, restore, import, sets passed")
