// Area indexes are persistent. Material refers to the six existing stash slots.
export const dungeons=[
  {name:'Forgotten Forest',difficulty:'Easy',hp:[4,5,9],attack:1,material:1,color:'#7ce4ae',tint:'#00ff8814'},
  {name:'Frozen Ruins',difficulty:'Normal',hp:[8,10,17],attack:2,material:2,color:'#8cd5ff',tint:'#45ceff22'},
  {name:'Burning Citadel',difficulty:'Hard',hp:[12,16,25],attack:3,material:3,color:'#ff9871',tint:'#ff442222'},
  {name:'Shadow Abyss',difficulty:'Expert',hp:[21,26,41],attack:4,material:4,color:'#c29dff',tint:'#a54bff26'},
  {name:'Dragon Vault',difficulty:'Nightmare',hp:[30,36,56],attack:6,material:5,color:'#ffd273',tint:'#fdac2826'},
  {name:'Sunken Court',difficulty:'Abyssal',hp:[37,44,68],attack:7,material:4,color:'#6bf8e4',apexDrain:5,apexAttack:6,scene:'court',shards:2},
  {name:'Tempest Spire',difficulty:'Cataclysm',hp:[46,54,85],attack:8,material:5,color:'#ccc0ff',apexDrain:5,apexAttack:7,scene:'spire',shards:3}
]
export const areas=dungeons.map(d=>d.name)
