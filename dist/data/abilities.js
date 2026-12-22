// Tactical overlays are keyed by stable hero and skill IDs.
const buff=(id,turns,amount=1)=>({id,turns,amount,target:'self'})
const debuff=(id,turns,amount=1)=>({id,turns,amount,target:'other'})
export const signatures=[
  {text:'Chain +1 against poisoned foes. Poison for 3 turns.',chain:'poison',apply:[debuff('poison',3)]},
  {text:'Gain 3 shield and reflect 50% for 2 turns.',apply:[buff('shield',2,3),buff('reflect',2,50)]},
  {text:'Burn for 3 turns. Each cast adds a stack.',apply:[debuff('burn',3)]},
  {text:'Bleed for 3 turns. Finish foes at 10% HP.',execute:10,apply:[debuff('bleed',3)]},
  {text:'Two hits. Blind for 2 turns (40%).',hits:2,apply:[debuff('blind',2,40)]}
]
export const techniques={
  1:{text:'Regenerate 1 HP for 2 turns.',apply:[buff('regen',2)]},
  2:{text:'Freeze the next enemy action.',apply:[debuff('freeze',1)]},
  3:{text:'Break armor for 3 turns.',apply:[debuff('break',3)]}
}
export const ability=(hero,skill)=>skill===0?signatures[hero]:techniques[skill]

// Passive triggers never recursively trigger another reaction.
export const passives=[
  {event:'strike',drain:15,text:'Drain 15% of damage.'},
  {event:'hurt',counter:1,text:'Counter for 1 after taking a hit.'},
  {event:'strike',condition:'burn',bonus:1,text:'+1 damage against burning foes.'},
  {event:'strike',condition:'bleed',bonus:1,text:'+1 damage against bleeding foes.'},
  {event:'critical',apply:[debuff('stun',1)],text:'Critical hits stun for 1 turn.'}
]

export const moves={
  strike:{name:'Strike'},
  signature:{signature:true,bonus:1},
  rest:{name:'Recover',rest:true},
  venom:{name:'Venom fang',apply:[debuff('poison',2)]},
  ember:{name:'Cinder rush',apply:[debuff('burn',2)]},
  rend:{name:'Rend',apply:[debuff('bleed',2)]},
  flash:{name:'Blackout',apply:[debuff('blind',2,35)]},
  sunder:{name:'Sunder',apply:[debuff('break',2)]},
  frost:{name:'Cold snap',apply:[debuff('freeze',1)]},
  bash:{name:'Concussion',apply:[debuff('stun',1)]},
  ward:{name:'Fortify',apply:[buff('shield',2,2)]},
  fury:{name:'Frenzy',bonus:1,hits:2}
}
export const patterns={
  Armored:['strike','signature','rest','ward','sunder','rest'],
  Watchful:['strike','signature','rest','venom','flash','rest'],
  Furious:['strike','signature','rest','rend','ember','rest'],
  Swift:['strike','signature','rest','flash','frost','rest']
}
export const rage={threshold:50,pattern:['fury','signature','rest','bash','ember','rest']}
export const eliteMods=[
  {name:'Warded',apply:[buff('shield',3,2)]},
  {name:'Thorned',apply:[buff('reflect',3,25)]},
  {name:'Mending',apply:[buff('regen',3)]}
]
