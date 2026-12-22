import { element, listeners } from './setup.js'
import '../dist/main.js'
import { state } from '../dist/engine/state.js'
import assert from 'node:assert/strict'
function click(container, command) {
  assert(element(container).innerHTML.includes('data-action="'+command+'"'),command)
  listeners.click({target:{closest:()=>({dataset:{action:command}})}})
}
click('play','classesMenu()')
click('body','selectHero(1)')
click('play','skillMenu()')
click('body','trainSkill(1)')
element('closeBtn').onclick()
click('panel','legendBook()')
element('closeBtn').onclick()
click('panel','switchTab(2)')
click('panel','craft(0)')
click('panel','switchTab(0)')
click('panel','inspectGear(0)')
click('body','equipItem(0)')
assert.equal(state.player.wear[0],0)
click('panel','switchTab(3)')
click('panel','journal()')
element('closeBtn').onclick()
click('play','choose()')
click('body','begin(0)')
click('play','startBattle()')
assert(state.duel)
console.log('Hideout through auto battle verified')
