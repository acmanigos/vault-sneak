import { state } from '../engine/state.js'
import { $ } from '../ui/controls.js'

const slotKey=n=>'vaultSneakHome'+n;
function read(k){
  try{return localStorage.getItem(k)}catch{return null}
}
function persist(){
  state.player.run=state.run;
  try{
    if(state.bad||read(state.key)!==state.lastRaw){
      $('save').textContent='Save changed in another tab. Reload before playing.';
      return false
    }
    let raw=JSON.stringify(state.player);
    localStorage.setItem(state.key,raw);
    state.lastRaw=raw;
    $('save').textContent='Slot '+state.active+' · Saved on this browser'+(state.player.cycle?' · NG+'+state.player.cycle:'');
    return true
  }catch{
    $('save').textContent='Storage unavailable. Export your progress in Settings.';
    return false
  }
}
function save(){persist()}

export { slotKey, read, persist, save }
