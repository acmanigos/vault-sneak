

const loot=['Iron scrap','Moon silk','Jade idol','Star glass','Sun crown','Void heart'],rarity=['Common','Uncommon','Rare','Epic','Legendary','Mythic'],colors=['#dedbea','#8cdcaa','#78bfff','#d49cff','#ffb153','#ff7792'],value=[5,9,18,35,75,160];
const families=['Ash','Mist','Jade','Astral','Solar','Void'],slots=['Weapon','Armor','Charm','Helmet','Gloves','Boots','Ring','Necklace'],icons=Array(8);
const labels=['ATK','HP','Stealth','Dex','Luck','Crit %','Drain %'];

export const statKeys = ['attack','health','stealth','dexterity','luck','crit','drain']
export const statRow = stats => statKeys.map(key=>stats[key]??0)

// Only these six IDs are global. Additional recipes materialize as saved relics.
const recipes=6
export const equipment = [
  {id:0, name:'Iron dagger', slot:0, recipe:{material:0, qty:2, cost:10}, stats:{attack:2}},
  {id:1, name:'Silk cloak', slot:1, recipe:{material:1, qty:2, cost:15}, stats:{health:2, stealth:8}},
  {id:2, name:'Jade talisman', slot:2, recipe:{material:2, qty:1, cost:20}, stats:{dexterity:6, luck:1}},
  {id:3, name:'Glass saber', slot:0, recipe:{material:3, qty:1, cost:45}, stats:{attack:5}},
  {id:4, name:'Solar mail', slot:1, recipe:{material:4, qty:1, cost:70}, stats:{attack:1, health:5, stealth:12}},
  {id:5, name:'Void sigil', slot:2, recipe:{material:5, qty:1, cost:90}, stats:{attack:2, health:2, stealth:6, dexterity:10, luck:3}},
  {name:'Ash helm', slot:3, recipe:{material:0, qty:3, cost:25}, stats:{health:2}},
  {name:'Ash grips', slot:4, recipe:{material:0, qty:4, cost:35}, stats:{crit:5}},
  {name:'Mist boots', slot:5, recipe:{material:1, qty:2, cost:35}, stats:{stealth:5}},
  {name:'Jade ring', slot:6, recipe:{material:2, qty:2, cost:40}, stats:{dexterity:4}},
  {name:'Astral pendant', slot:7, recipe:{material:3, qty:1, cost:60}, stats:{drain:7}},
  {name:'Tempered knife', slot:0, recipe:{material:0, qty:4, cost:20}, stats:{attack:3}},
  {name:'Jade cutter', slot:0, recipe:{material:2, qty:1, cost:30}, stats:{attack:4}},
]
export const legendary = [
  {id:0, name:'Bloodfang Blade', slot:0, stats:{attack:5, drain:15}, effects:{},
   description:'Restores 15% of damage dealt. Fractional healing carries over.'},
  {id:1, name:'Phoenix Armor', slot:1, stats:{health:6, stealth:4}, effects:{revive:0.3},
   description:'Revives you once per dungeon with 30% of max HP, rounded up.'},
  {id:2, name:'Thunder Gauntlets', slot:4, stats:{crit:6}, effects:{repeat:0.2},
   description:'20% chance to repeat a damaging strike before the counter.'},
  {id:3, name:'Shadow Boots', slot:5, stats:{stealth:6}, effects:{dodge:0.15},
   description:'15% chance to dodge a hit and its skill effect.'},
  {id:4, name:'Ring of Destiny', slot:6, stats:{dexterity:6}, effects:{skillOdds:80},
   description:'Raises the chance of using a ready skill in Battle to 80%.'},
  {id:5, name:'Dragon Crown', slot:3, stats:{health:3}, effects:{bossMultiplier:1.3},
   description:'Deals 30% more damage in boss rooms, rounded to the nearest point.'},
]

function recipeRow({name,slot,recipe:{material,qty,cost},stats}) {
  return [name,slot,material,qty,cost,...statRow(stats)]
}
function ordered(records,length) {
  const rows=[...records].sort((a,b)=>a.id-b.id)
  if(rows.length!==length || rows.some((row,i)=>row.id!==i)) throw Error('Invalid saved item IDs')
  return rows
}
const gear=ordered(equipment.filter(a=>a.id!=null),recipes).map(recipeRow)
const extras=equipment.filter(a=>a.id==null).map(recipeRow)
const legends=ordered(legendary,legendary.length).map(a=>[a.name,a.slot,a.description,statRow(a.stats)])
export { loot, rarity, colors, value, families, slots, icons, gear, labels, recipes, legends, extras }

// A roll adds base + floor((tier * scale + roll) / divisor).
export const drops=[
  {name:'blade', stats:{attack:{base:1}}},
  {name:'mantle', stats:{health:{base:2}, stealth:{base:2}}},
  {name:'seal', stats:{dexterity:{base:3}, luck:{divisor:2}}},
  {name:'helm', stats:{health:{base:1,divisor:2}}},
  {name:'grips', stats:{crit:{base:2}}},
  {name:'boots', stats:{stealth:{base:2}}},
  {name:'ring', stats:{dexterity:{base:2}}},
  {name:'pendant', stats:{drain:{base:3}}}
]
export const affixes=[
  {name:'Precision', stat:'crit', base:4, scale:2},
  {name:'Blood', stat:'drain', base:5, scale:3},
  {name:'Shadows', stat:'stealth', base:3},
  {name:'Fortune', stat:'luck', base:1, divisor:4}
]
