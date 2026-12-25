import { merchant, practice, trainBase, vaultIncome } from './base.js'
import { huntBoard, huntToggle, huntJob } from './hunting.js'
import { pickRecipe, selectMaterial } from './workshop.js'
import { forgeView, forgeChoice, forgeRoll } from './reforge.js'
import { refundSkills, selectHero, slotSkill, trainSkill } from '../characters/skills.js'
import { move } from '../combat/actions.js'
import { startBattle } from '../combat/battle.js'
import { toggleSound } from '../engine/audio.js'
import { begin, block, gamble, heal, home, pathChoice, retry, slip } from '../engine/dungeon.js'
import { state } from '../engine/state.js'
import { craft, enhance, equip, facility, forgeExtra, salvage, trade } from '../inventory/equipment.js'
import { skillOdds } from '../inventory/loot.js'
import { askReset, commitChange, exportSave, importSave, settings, switchSave } from '../saves/slots.js'
import { $, button, modal, show } from './controls.js'
import { inspectGear, slotDetail, selectPack, pickGear, reviewPack, confirmPack, tuneGear } from './gear.js'
import { choose, classesMenu, journal, legendBook, routeMenu, skillMenu } from './menus.js'
import { render, switchTab } from './screen.js'

const actions = {
  merchant, practice, trainBase, vaultIncome,
  huntBoard, huntToggle, huntJob,
  selectPack, pickGear, reviewPack, confirmPack, tuneGear,
  pickRecipe, selectMaterial, recipeGroup: group=>pickRecipe(group),
  forgeView, forgeChoice, forgeRoll,
  settings, switchSave, exportSave, askReset, commitChange, trainSkill, slotSkill, refundSkills, move, selectHero, facility, journal, inspectGear, enhance, salvage, pathChoice, block, heal, slotDetail, legendBook, trade, begin, choose, classesMenu, skillMenu, switchTab, craft, forgeExtra, retry, startBattle, slip, home, routeMenu, gamble,
  pickBackup: () => $('pick').click(),
  closeDialog: () => modal.close(),
  equipItem: id => { modal.close(); equip(id) }
}

// Only dispatch declared game commands with numeric or boolean arguments.
function dispatch(command) {
  const match = /^([a-zA-Z]+)\(((?:(?:-?\d+|true|false)(?:,(?:-?\d+|true|false))*)?)\)$/.exec(command)
  if (!match || !Object.hasOwn(actions, match[1])) throw Error('Unknown action: ' + command)
  const args = match[2] ? match[2].split(',').map(v => v === 'true' ? true : v === 'false' ? false : Number(v)) : []
  actions[match[1]](...args)
}

function bindEvents() {
  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]')
    if (button && !button.disabled) dispatch(button.dataset.action)
  })
  document.addEventListener('change', event => {
    if (event.target.matches('[data-filter]')) {
      state.filterSlot = +event.target.value
      render()
    }
  })
  $('pick').onchange = function () { importSave(this.files[0]); this.value = '' }
  $('sound').onclick=toggleSound
  $('closeBtn').onclick=()=>modal.close();
  $('help').onclick=()=>show('Thief’s handbook','<p>Craft a dagger with your starter iron, then use Gear → backpack → Equip. Switch classes at home. Crit doubles damage. Drain restores a percentage of damage dealt and carries fractions through your run. Stash items are safe at home. Each run starts with full health. Upgrade Base for potions, enhancements and better gear odds.</p><p>Press Steal when the white marker hits green. Gold gives an extra drop. Red raises alert and a miss near the edges triggers an attack. Each chest holds three attempts. Distract reduces alert and slows the marker.</p><p>Battle fights to the death. You strike first and have a '+skillOdds()+'% chance each turn to use a random ready skill. The monster follows its usual pattern. Set up your block or potion before committing. Defeat it to take all remaining rolls. Extract anytime to bank your haul. Death costs unbanked loot, gear and XP. Block stops one hit. Guards cycle through Strike, a signature skill and Recover when they respond. Block or Freeze cancels the entire skill. Recover gives you a free hit. Check the monster journal at Base for skill details. Defeat each guard or score one successful steal per room and two at the boss. Use Slip past after enough steals, or risk more rolls. Retry a jammed lock for health. Extract to bank XP. The first clear of each dungeon guarantees a crafting material and opens the next dungeon.</p><p>Stealth reduces alert. Dex widens the green zone. Luck adds extra loot rolls and keeps the best result. Each deeper dungeon improves loot.</p><p>Gamble rerolls the last item with a 50% chance of losing it. Each room allows one gamble.</p><p>Character art from your Duelyst pack.</p>');
}

export { dispatch, bindEvents }
