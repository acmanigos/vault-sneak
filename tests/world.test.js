import assert from 'node:assert/strict'
import { monsters, buildWorld, routes } from '../dist/data/world.js'
import { units } from '../dist/animations/sheets.js'
assert.deepEqual(routes,[[0,7,8,25,26,9],[1,10,11,27,28,4],[2,6,12,29,30,13],[14,15,16,31,32,5],[17,18,19,33,34,20],[51,52,53,54,55,56],[57,58,59,60,61,62]])
const extra={...monsters[0],id:42,name:'Test Golem'}
const world=buildWorld([...monsters,extra])
assert.equal(world.count,43)
assert.deepEqual(world.routes[0],[0,7,8,25,26,42,9])
assert.equal(world.byId.get(42).sprite,0)
for(const m of monsters) assert.ok(units[m.sprite])
for(const id of [0,3]) assert.throws(()=>buildWorld([...monsters,{...extra,id}]))
for(const pattern of [[],['unknown'],['strike','signature','typo']])
  assert.throws(()=>buildWorld([...monsters,{...extra,pattern}]))
