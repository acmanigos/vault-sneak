// Seeded starter benchmark. Repeat Forgotten Forest, take campfires and bank full clears.
import '../tests/setup.js'
import '../dist/main.js'
import { state } from '../dist/engine/state.js'
import { fresh } from '../dist/saves/schema.js'
import { begin, home, next } from '../dist/engine/dungeon.js'
import { startBattle, tickBattle } from '../dist/combat/battle.js'
import { craft, equip, rebuild, facility, enhance } from '../dist/inventory/equipment.js'
import { upgradeOffer } from '../dist/data/progression.js'

const samples=Number(process.argv[2]??100)
if(!Number.isSafeInteger(samples)||samples<1)throw Error('Enter a positive sample size')
let battles=0, clears=0, shards=0, gold=0
const firstRelic=[0,0,0,0,0,0]
const milestones=Array(6).fill(0)
for(let i=0;i<samples;i++){
  let seed=3721+i*2027
  Math.random=()=> (seed=seed*16807%2147483647)/2147483647
  const p=state.player=fresh()
  rebuild()
  craft(0)
  equip(0)
  let reached=false,found=false
  for(let run=0;run<6;run++){
    begin(0)
    for(let room=1;room<=3;room++){
      if(room>1)next(false)
      battles++
      startBattle()
      for(let n=0;state.duel&&n<100;n++)tickBattle(state.duel.start+4000)
      if(state.duel)throw Error('Stalled battle')
      if(!state.run)break
      if(!state.run.clear)throw Error('Unresolved battle')
    }
    if(!state.run)continue
    clears++
    gold+=state.run.gold
    home(true)
    if(!found&&p.hunts?.[9]?.collected){
      firstRelic[run]++
      found=true
    }
    if(!p.workshop[0])facility(0)
    while(upgradeOffer(p,0,0)?.ready)enhance(0)
    if(!reached&&p.upgrades[0]===3){
      reached=true
      milestones[run]++
    }
  }
  shards+=(p.shards??[]).reduce((a,b)=>a+b,0)
}
console.log({samples,battles,clears,attempts:samples*6,shards,gold,firstRelic,firstPlusThreeByAttempt:milestones})
