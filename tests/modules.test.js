import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { units } from '../dist/animations/sheets.js'

const root = new URL('../dist/',import.meta.url)
const visited = new Set()
function visit(url, stack=[]) {
  assert(!stack.includes(url.pathname), 'Circular dependency: '+[...stack,url.pathname].join(' -> '))
  if (visited.has(url.pathname)) return
  visited.add(url.pathname)
  const code = readFileSync(url,'utf8')
  for (const [,link] of code.matchAll(/^import .*?from ['"](.+?)['"]/gm))
    visit(new URL(link,url), [...stack,url.pathname])
}
visit(new URL('main.js',root))
for(const file of readdirSync(root,{recursive:true}).filter(s=>s.endsWith('.js')))
  assert(visited.has(new URL(file,root).pathname),file)
for (const unit of units) {
  const bytes = readFileSync(new URL(unit.url,root))
  assert.equal(bytes.toString('ascii',1,4),'PNG')
  for(const frames of Object.values(unit.anim))
    for(const [x,y,w,h] of frames)
      assert(x+w<=bytes.readUInt32BE(16) && y+h<=bytes.readUInt32BE(20),unit.name)
}
console.log(visited.size,'modules,',units.length,'sprite sheets verified')
