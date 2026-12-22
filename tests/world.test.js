import assert from 'node:assert/strict'
import { monsters, buildWorld, routes } from '../dist/data/world.js'
import { units } from '../dist/animations/sheets.js'
assert.deepEqual(routes,[[0,7,8,9],[1,10,11,4],[2,6,12,13],[14,15,16,5],[17,18,19,20]])
const extra={...monsters[0],id:42,name:'Test Golem'}
const world=buildWorld([...monsters,extra])
assert.equal(world.count,21)
assert.deepEqual(world.routes[0],[0,7,8,42,9])
assert.equal(world.byId.get(42).sprite,0)
for(const m of monsters) assert.ok(units[m.sprite])
for(const id of [0,3]) assert.throws(()=>buildWorld([...monsters,{...extra,id}]))
