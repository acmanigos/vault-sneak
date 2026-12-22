import { frame } from './animations/scene.js'
import { startBattle } from './combat/battle.js'
import { state } from './engine/state.js'
import { rebuild } from './inventory/equipment.js'
import { fresh, migrate, normalize } from './saves/schema.js'
import { read, slotKey } from './saves/storage.js'
import { bindEvents } from './ui/events.js'
import { render } from './ui/screen.js'

import { connectViews } from './ui/presentation.js'
import { skillMenu } from './ui/menus.js'
import { inspectGear, revealLoot } from './ui/gear.js'

connectViews({ render, inspectGear, skillMenu, revealLoot })
state.active=[1,2,3].includes(+read('vaultActive'))?+read('vaultActive'):1;
state.key=slotKey(state.active);state.lastRaw=read(state.key);
state.player=fresh()
try{
  state.player=normalize(JSON.parse(state.lastRaw||'{}'));
  if(state.active===1&&state.lastRaw&&!('cycle' in JSON.parse(state.lastRaw)))state.player.best=Math.max(state.player.best,+localStorage.vaultBest||0)
}catch{state.bad=!!state.lastRaw}
state.run=state.player.run
if(state.run){
  state.run.xp??=0;
  state.run.success??=0;
  state.run.completed??=0;
  state.run.legacy??=true
}
state.player.hero??=0;state.player.relics??=[];state.player.upgrades??={};state.player.workshop??=[0,0,0];
rebuild();
migrate();
bindEvents()
render();if(state.run?.duel)startBattle();requestAnimationFrame(frame);
