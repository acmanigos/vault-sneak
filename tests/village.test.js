import {element,listeners} from './setup.js'
import '../dist/main.js'
import assert from 'node:assert/strict'
import {state} from '../dist/engine/state.js'
import {render} from '../dist/ui/screen.js'
import {begin} from '../dist/engine/dungeon.js'
state.player.workshop=[1,2,3]
render()
const map=element('top').innerHTML
for(const label of ['Forge 1','Lab 2','Hunts 3'])assert(map.includes(label))
for(const action of ['classesMenu()','journal()','huntBoard()','choose()'])assert(map.includes('data-action="'+action+'"'))
for(let i=1;i<=4;i++){
  const action='switchTab('+(i%4)+')'
  assert(map.includes('data-action="'+action+'"'))
  listeners.click({target:{closest:()=>({dataset:{action}})}})
  assert.equal(state.tab,i%4)
}
begin(0)
assert(!element('top').innerHTML.includes('class=village'))
