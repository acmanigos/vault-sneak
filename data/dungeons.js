// Area indexes are persistent. Material refers to the six existing stash slots.
export const dungeons=[
  {name:'Forgotten Forest',difficulty:'Easy',hp:[4,5,9],attack:1,material:1,color:'#7ce4ae',tint:'#00ff8814'},
  {name:'Frozen Ruins',difficulty:'Normal',hp:[6,8,13],attack:2,material:2,color:'#8cd5ff',tint:'#45ceff22'},
  {name:'Burning Citadel',difficulty:'Hard',hp:[10,13,20],attack:2,material:3,color:'#ff9871',tint:'#ff442222'},
  {name:'Shadow Abyss',difficulty:'Expert',hp:[14,18,26],attack:3,material:4,color:'#c29dff',tint:'#a54bff26'},
  {name:'Dragon Vault',difficulty:'Nightmare',hp:[18,23,34],attack:4,material:5,color:'#ffd273',tint:'#fdac2826'},
  {name:'Sunken Court',difficulty:'Abyssal',hp:[23,28,42],attack:4,material:4,color:'#6bf8e4',scene:'court',shards:2},
  {name:'Tempest Spire',difficulty:'Cataclysm',hp:[26,33,49],attack:5,material:5,color:'#ccc0ff',scene:'spire',shards:3}
]
export const areas=dungeons.map(d=>d.name)
