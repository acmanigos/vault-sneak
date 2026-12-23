// Run from the repository root with node tools/balance.mjs [trials per class].
import '../tests/setup.js'
import '../dist/main.js'
import { state } from '../dist/engine/state.js'
import { fresh } from '../dist/saves/schema.js'
import { begin, next } from '../dist/engine/dungeon.js'
import { startBattle, tickBattle } from '../dist/combat/battle.js'
import { rebuild } from '../dist/inventory/equipment.js'
import { extras, recipes, equipment, legends, gear as catalog } from '../dist/data/items.js'
import { elements } from '../dist/data/elements.js'
import { heroes } from '../dist/data/classes.js'
import { levels, areas, monsters } from '../dist/data/world.js'

const trials = Number(process.argv[2] ?? 100)
if (!Number.isSafeInteger(trials) || trials < 1) throw Error('Use a positive integer')
const attunement = process.argv.find(s=>s.startsWith('--element='))?.split('=')[1]
const choice = elements.indexOf(attunement)
if(attunement!==undefined && choice<0)throw Error('Choose '+elements.join(', '))
const numberOption=(name,max)=>{
  const raw=process.argv.find(s=>s.startsWith('--'+name+'='))?.split('=')[1]
  const n=Number(raw??0)
  if(!Number.isInteger(n)||n<0||n>max)throw Error('Invalid '+name)
  return n
}
const upgrade=numberOption('upgrade',10)
const mastery=numberOption('mastery',100)
let turns=0,battles=0
const lean = process.argv.includes('--lean')
const prepared=process.argv.includes('--prepared')
const focus=prepared||process.argv.includes('--match')?'weak':process.argv.includes('--resist')?'resist':null
const bare=process.argv.includes('--bare')
const early=process.argv.includes('--early')
const mixed=process.argv.includes('--mixed')
const full=process.argv.includes('--full')
const cycle=Number(process.argv.find(s=>s.startsWith('--cycle='))?.split('=')[1]??0)
const apex=process.argv.includes('--apex')
const blade=process.argv.find(arg=>arg.startsWith('--blade='))?.split('=')[1]
const chosen=blade && extras.find(item=>item[0]===blade)
if(blade&&!chosen)throw Error('Unknown extra weapon')
// Three normal rooms and first-clear XP per preceding area. Gear is assumed.
const builds = early ? [
  [1,[0],0,[1,0,0]],
  [2,[0],0,[1,1,0]],
  [3,[0,1,2],1,[1,1,1]],
  [4,[3,1,2],1,[2,1,1]],
  [5,[3,4,2],2,[2,2,1]],
  [6,[3,4,5],2,[2,2,2]],
  [7,[3,4,5],3,[3,2,2]]
] : lean ? [
  [1,[0],0,[1,0,0]],
  [2,[0],0,[1,1,0]],
  [3,[0,1],0,[1,1,1]],
  [5,[0,1],1,[2,1,1]],
  [7,[3,1],1,[2,1,1]],
  [9,[3,4],2,[3,2,2]],
  [10,[3,4],3,[3,3,2]]
] : [
  // Level, crafted gear IDs, training, equipped skill ranks
  [1,[0],0,[1,1,0]],
  [3,[0,1],1,[2,1,1]],
  [5,[3,1],2,[2,2,2]],
  [7,[3,4],3,[3,2,2]],
  [9,[3,4,5],4,[4,3,2]],
  [10,[3,4,5],4,[4,3,2]],
  [11,[3,4,5],5,[4,3,3]]
]
// Isolate the weapon breakpoint in Shadow Abyss with all other variables fixed.
if(process.argv.includes('--saber'))builds[3][1][0]=3
function trial(area, hero, tactical, i, checkOnly=false) {
  let seed = 17 + 7919*i + 541*hero + 37*area
  Math.random = () => (seed = seed*16807 % 2147483647)/2147483647
  const [level, gear, training, ranks] = builds[area]
  state.run = null
  const p = state.player = fresh()
  Object.assign(p,{hero,cycle,xp:levels[level-1],level:training,owned:gear.slice(),clears:areas.slice(0,area).map((_,n)=>n)})
  gear.forEach(id=>{p.wear[equipment[id].slot]=id})
  if(chosen){
    p.owned.push(recipes)
    p.relics.push(chosen.slice())
    p.wear[0]=recipes
  }
  if(full){
    p.relics=legends.map(([name,slot,,stats])=>[name,slot,4,0,0,...stats])
    p.relics.push(extras.find(a=>a[1]===7).slice())
    p.relics.forEach((a,i)=>{
      p.owned.push(recipes+i)
      p.wear[a[1]]=recipes+i
    })
  }
  if(bare){p.owned=[];p.wear.fill(-1)}
  if(mixed){
    for(const a of extras.slice(0,5)){
      const id=recipes+p.relics.length
      p.owned.push(id)
      p.relics.push(a.slice())
      p.wear[a[1]]=id
    }
  }
  rebuild()
  if(upgrade){
    p.workshop[0]=upgrade<=3?1:upgrade<=6?2:3
    p.upgrades[p.wear[0]]=upgrade
  }
  if(mastery){
    p.mastery={}
    p.seen=[]
    for(const m of monsters)if(m.area===area){
      p.seen.push(m.id)
      p.kills+=mastery
      p.mastery[m.id]={kills:mastery}
    }
  }
  p.trees[hero]={lv:[...ranks,0,0],bar:ranks.flatMap((n,i)=>n?[i]:[])}
  if(choice>=0 && !p.wear.some(id=>catalog[id]?.[2]===choice))return null
  if(checkOnly)return true
  let element=choice
  if(focus){
    element=elements.indexOf(monsters.find(m=>m.area===area&&m.boss)[focus])
    p.runes={}
    for(const id of p.wear.filter(id=>id>=0).slice(0,2)){
      if(catalog[id][2]!==element)p.runes[id]=element
    }
  }
  begin(area,tactical,prepared?-1:element)
  if(!state.run)throw Error('Element unavailable for this build')
  for(let room=1;room<=3;room++){
    if(room>1)next(apex&&room===3,apex&&room===3)
    battles++
    startBattle()
    let rounds=0
    for(let t=0;state.duel&&t<100;t++){
      rounds=state.duel.round
      tickBattle(state.duel.start+4000)
    }
    turns+=rounds
    if(state.duel)throw Error('Stalemate against '+state.run.mob)
    if(!state.run)return room-1
    if(!state.run.clear)throw Error('Unresolved encounter')
  }
  return 3
}
console.log('Mode | Dungeon | Turns/fight | Reached boss | Cleared | '+heroes.map(h=>h.name).join(' / '))
const percent=(count,n)=> (100*count/n).toFixed(1)+'%'
for(const tactical of [false,true])for(const [area,name] of areas.entries()){
  if(process.argv.includes('--expansion')&&area<5)continue
  if(full&&area<4)continue
  if(apex&&area<3)continue
  if(chosen&&area!==3)continue
  if(process.argv.includes('--saber') && area!==3)continue
  if(choice>=0 && trial(area,0,tactical,0,true)===null)continue
  turns=battles=0
  let reached=0, total=0
  const wins=heroes.map((_,hero)=>{
    let clears=0
    for(let i=0;i<trials;i++){
      const result=trial(area,hero,tactical,i)
      if(result>=2)reached++
      if(result===3)clears++
    }
    total+=clears
    return percent(clears,trials)
  })
  console.log([tactical?'Tactical':'Classic',name,(turns/battles).toFixed(2),percent(reached,heroes.length*trials),percent(total,heroes.length*trials),wins.join(' / ')].join(' | '))
}
