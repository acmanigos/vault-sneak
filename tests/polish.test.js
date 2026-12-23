import {element} from './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import {haulList,health,inventoryTabs,roomTrack} from '../dist/ui/hud.js'
import {dispatch} from '../dist/ui/events.js'
import {state} from '../dist/engine/state.js'

const bag=[0,1,0]
const view=haulList(bag,false)
assert.equal(view.match(/<b[^>]*>Iron scrap/g).length,1)
assert.match(view,/x2/)
assert.match(view,/Risk 1 Iron scrap and 3 gold/)
assert.deepEqual(bag,[0,1,0])
assert.doesNotMatch(haulList(bag,true),/gamble\(/)
assert.doesNotMatch(haulList([],false),/gamble\(/)
assert.equal(inventoryTabs(2).match(/aria-pressed="true"/g).length,1)
assert.match(inventoryTabs(2),/switchTab\(2\)" aria-pressed="true"/)
assert.equal(roomTrack(3,false).match(/class="done"/g).length,2)
assert.equal(roomTrack(3,true).match(/class="done"/g).length,3)
assert.match(health('Opponent',0,20,true),/value="0" max="20"/)
dispatch('choose()')
const map=()=>element('body').innerHTML
assert.equal(map().match(/destination locked/g).length,4)
assert.match(map(),/destination current/)
assert.match(map(),/begin\(0\)/)
state.player.clears.push(0)
dispatch('choose(true)')
assert.match(map(),/destination visited/)
assert.match(map(),/begin\(1,true\)/)
assert.match(map(),/Boss/)
