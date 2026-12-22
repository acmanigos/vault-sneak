import { starterTrees } from '../characters/skills.js'
import { startBattle } from '../combat/battle.js'
import { classes } from '../data/classes.js'
import { levels } from '../data/world.js'
import { rank } from '../engine/dungeon.js'
import { state } from '../engine/state.js'
import { rebuild } from '../inventory/equipment.js'
import { checkSave, fresh, migrate, normalize } from './schema.js'
import { persist, read, slotKey } from './storage.js'
import { $, button, modal, row, show } from '../ui/controls.js'
import { render } from '../ui/screen.js'

function summaryText(t){
  return classes[t.hero][0]+' · Lv '+levels.filter(x=>t.xp>=x).length+' · '+t.gold+' gold'+(t.cycle?' · NG+'+t.cycle:'')+(t.run?' · Room '+t.run.room:' · Home')
}
function settings(){
  state.pending=null;
  let lines=[1,2,3].map(i=>{
    let txt='Empty · Start at level 1',raw=read(slotKey(i));
    try{
      if(i===state.active||raw)txt=summaryText(i===state.active?state.player:normalize(JSON.parse(raw)))
    }catch{txt='Unreadable save'}
    return row('Slot '+i,txt,button(i===state.active?'Active':raw?'Load':'Start','switchSave('+i+')',i===state.active?'sel':'',i===state.active))
  }).join('');
  show('Settings','<label>CHARACTER SAVES</label>'+lines+'<div class=line><label>SLOT '+state.active+' · BACKUP</label><div class=actions>'+button('Export JSON','exportSave()')+button('Import JSON',"pickBackup()")+'</div><p>Progress stays in this browser. Export before changing devices.</p></div><div class=line><label>SLOT '+state.active+' · RESTART OPTIONS</label>'+row('Reset level','Keep equipment, gold, training and dungeon unlocks.',button('Level 1','askReset(0)'))+row('New Game+','Clear Dragon Vault to replay with tougher guards and bonus XP.',button('NG+','askReset(1)','',!state.player.clears.includes(4)))+row('New game','Start fresh in this slot.',button('Restart','askReset(2)','danger'))+'</div>'+(read(state.key+'Undo')?'<div class=line>'+button('Restore previous save','askReset(4)')+'</div>':'')+'<p id=warning class=danger></p>')
}
function switchSave(i){
  if(i===state.active||!persist())return report('Could not save. Export your progress first.');
  try{
    let raw=read(slotKey(i)),t=raw?normalize(JSON.parse(raw)):fresh();
    if(raw)checkSave(t);
    localStorage.setItem('vaultActive',String(i));
    state.active=i;
    state.key=slotKey(i);
    state.lastRaw=raw;
    loadState(t,'Playing slot '+i+'.')
  }catch{
    report('Could not load this slot. Your current save is unchanged.')
  }
}
function loadState(t,note){
  state.combatLog=[]
  state.player=t;
  state.run=t.run;
  state.filterSlot=-1;
  rebuild();
  migrate();
  state.tab=0;
  state.mode='';
  state.stamp=-9999;
  state.msg=note;
  modal.close();
  render();
  if(state.run?.duel)startBattle()
}
function report(t){let el=$('warning');if(el)el.textContent=t}
function exportSave(){
  state.player.run=state.run;
  const link=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify({format:'VaultSneak-1',data:state.player})],{type:'application/json'}));
  link.href=url;
  link.download='VaultSneak-slot-'+state.active+'-level-'+rank()+'.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
async function importSave(file){
  if(!file)return;
  let original=state.key;
  try{
    if(file.size>4000000)throw Error();
    let data=JSON.parse(await file.text());
    if(data.format!=='VaultSneak-1'||original!==state.key||!modal.open)throw Error();
    state.pending=checkSave(data.data);
    askReset(3)
  }catch{
    report('Invalid Vault Sneak backup. This slot was not changed.')
  }
}
function askReset(op){
  if(op===1&&!state.player.clears.includes(4))return;
  if(op===4){
    try{
      state.pending=checkSave(JSON.parse(read(state.key+'Undo')))
    }catch{return report('Backup unavailable.')}
  }
  let title=['Reset level','New Game+','New game','Import backup','Restore backup'][op];
  let copy=['Return to level 1 with zero XP and reset all skill trees. Your items, gold, training, class and dungeon unlocks stay.','Keep your character, gear and stash. Restart the map with tougher enemies and 25% more room XP per cycle.','Replace this character with a level 1 Spellthief, 15 gold and two iron scraps.','Replace this slot with the selected save.','Return to the save from before your last reset or import.'][op];
  show(title+' · Slot '+state.active,'<p>'+copy+'</p>'+(op>=3?'<p>'+summaryText(state.pending)+'</p>':'')+(state.run?'<p class=danger>The current run will end. Unbanked loot and XP will be lost.</p>':'')+'<p>Your other slots are unchanged. A recovery copy of this slot will be kept.</p><div class=actions>'+button('Cancel','settings()')+button('Confirm '+title,'commitChange('+op+')','cta')+'</div><p class=danger id=warning></p>')
}
function commitChange(op){
  if(op===1&&!state.player.clears.includes(4)||op>=3&&!state.pending)return;
  if(!persist())return report('Unable to save. No changes made.');
  let t=op>=3?state.pending:op===2?fresh():{...state.player,run:null};
  if(op===0){t.xp=0;t.trees=starterTrees()}
  if(op===1){t.cycle++;t.clears=[];t.area=0}
  try{
    localStorage.setItem(state.key+'Undo',state.lastRaw);
    let raw=JSON.stringify(t);
    localStorage.setItem(state.key,raw);
    state.lastRaw=raw
  }
 catch{
    return report('Storage full. No changes made.')
  }
  state.pending=null;
  loadState(t,'Slot '+state.active+' updated.')
}


export { summaryText, settings, switchSave, loadState, report, exportSave, importSave, askReset, commitChange }
