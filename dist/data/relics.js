// Boss IDs are persistent save keys. Relics use existing Legendary gear rows
// but are deliberately absent from the random Legendary chest pool.
export const bossRelics=[
  {boss:9,name:'Heartwood Knot',slot:2,stats:{health:2},effects:{campfire:2},
    description:'Campfires restore 2 extra HP.'},
  {boss:4,name:'Rimeplate',slot:1,stats:{health:4},effects:{potion:1},
    description:'Start each dungeon with one extra potion.'},
  {boss:13,name:'Emberclaw Grips',slot:4,stats:{crit:5},effects:{eliteHit:1},
    description:'Add 1 damage to each attack against elite and Apex enemies before multipliers.'},
  {boss:5,name:'Duskstep Boots',slot:5,stats:{stealth:7,dexterity:3},effects:{stone:1},
    description:'Start each dungeon with one extra distraction stone.'},
  {boss:20,name:'Ivory Aegis',slot:7,stats:{health:3},effects:{bossBlock:1},
    description:'Gain one extra block in every boss room.'}
]

export function relicOf(row){
  return row?.[2]===4 ? bossRelics.find(item=>item.name===row[0]&&item.slot===row[1]) : undefined
}
