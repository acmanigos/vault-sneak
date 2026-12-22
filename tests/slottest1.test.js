import './setup.js'
import '../dist/main.js'
import assert from 'node:assert'
import { state } from '../dist/engine/state.js'
import { equip, forgeExtra, sets } from '../dist/inventory/equipment.js'
import { checkSave } from '../dist/saves/schema.js'

state.player.stash.fill(20);state.player.gold=500;for(let i=0;i<5;i++){forgeExtra(i);equip(i+6)}checkSave(JSON.parse(state.lastRaw));assert(state.player.owned.length===5);assert(sets().totals[1]===2);console.log("new forge recipes passed")