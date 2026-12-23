import { statRow } from './items.js'

// Stable saved indexes. Route difficulty (campfire, elite, Apex) is independent.
export const variants=[
  {name:'Normal',weight:80,color:'#c4bdd6',hue:0,gold:0,drop:8,detail:'Standard encounter'},
  {name:'Elite',weight:12,color:'#ff9769',hue:35,gold:8,drop:12,hp:15,detail:'+15% HP and a gear chest'},
  {name:'Shiny',weight:5,color:'#ffe475',hue:148,gold:20,drop:25,material:true,detail:'Bonus dungeon material'},
  {name:'Corrupted',weight:2,color:'#ee90ff',hue:275,gold:24,drop:35,drain:1,detail:'Heals 1 HP when a counter hits'},
  {name:'Ancient',weight:1,color:'#72f4e6',hue:195,gold:40,drop:100,hp:20,material:true,detail:'+20% HP and a guaranteed signature'}
]
export const shinyLimit=30,signatureLimit=15
export const contracts=[
  {key:'moss',target:'Moss Golem',mob:0,goal:5,gold:80,material:0,qty:4,badge:'Grove Keeper'},
  {key:'shine',target:'Shiny monsters',variant:2,goal:3,gold:120,material:3,qty:2,badge:'Star Chaser'},
  {key:'frost',target:'Frost-resistant foes',resist:'Frost',goal:10,gold:100,material:2,qty:3,badge:'Icebreaker'},
  {key:'ancient',target:'Ancient monster',variant:4,goal:1,gold:150,prize:true,badge:'Timekeeper'}
]
const powers={
  ward:'Reduce the first damaging counter each room by 1 HP.',
  freeze:'15% chance to freeze the next counter on a hit.',
  burn:'Hits ignite the foe for 1 extra damage on your next attack.',
  evade:'10% chance to dodge a damaging counter.',
  critical:'Critical hits deal +2 damage.'
}
const templates=[
  {attack:5,crit:3},{health:5},{attack:1,luck:1},{health:3,crit:5},
  {attack:2},{dexterity:6,stealth:8},{crit:6,drain:3},{health:2,luck:1}
]
// Entries bind to monster IDs, never encounter order or sprite number.
const catalog=[
  [0,'Mossheart Armor',1,'ward'],[7,'Briar Loop',6,'evade'],[8,'Sabertooth Claws',4,'critical'],
  [25,'Nettle Needle',0,'burn'],[26,'Fernstep Boots',5,'evade'],[9,'Rootbound Helm',3,'ward'],
  [1,'Rimeplate',1,'freeze'],[10,'Wolfmoon Charm',2,'critical'],[11,'Glacier Sting',0,'freeze'],
  [27,'Snowpelt Boots',5,'evade'],[28,'Winter Bloom',7,'ward'],[4,'Frostfang Blade',0,'freeze'],
  [2,'Crucible Guard',1,'ward'],[6,'Emberwing Charm',2,'burn'],[12,'Cinder Mask',3,'burn'],
  [29,'Kiln Hammer',0,'critical'],[30,'Ashpaw Treads',5,'evade'],[13,'Inferno Gauntlets',4,'burn'],
  [14,'Nightfall Dirk',0,'critical'],[15,'Dancer Slippers',5,'evade'],[16,'Hollow Heart',7,'ward'],
  [31,'Duskwing Veil',3,'freeze'],[32,'Wraithstring Ring',6,'critical'],[5,'Eclipse Cloak',1,'evade'],
  [17,'Ossuary Plate',1,'ward'],[18,'Blizzard Talon',4,'freeze'],[19,'Skyfire Pendant',7,'burn'],
  [51,'Coral Bulwark',1,'ward'],[52,'Abyssal Fang',0,'critical'],[53,'Tideglass Orb',2,'freeze'],
  [54,'Siren Locket',7,'evade'],[55,'Wreckwalker Boots',5,'evade'],[56,'Coil of the Deep',6,'freeze'],
  [57,'Arclight Grips',4,'burn'],[58,'Raptor Talon',0,'critical'],[59,'Galestep Boots',5,'evade'],
  [60,'Voltaic Plate',1,'ward'],[61,'Boltveil Mask',3,'burn'],[62,'Crown of Squalls',3,'critical'],
  [33,'Sunscale Saber',0,'burn'],[34,'Jade Seal',6,'ward'],[20,'Dragonbone Crown',3,'critical']
]
export const signatures=new Map(catalog.map(([id,name,slot,power])=>[id,{
  id,name,slot,power,description:powers[power],stats:templates[slot]
}]))
export const ancientPrize={id:40,name:'Epoch Compass',slot:2,stats:{luck:2,health:2},description:'Ancient contract trophy'}
export const signatureRow=item=>[item.name,item.slot,5,0,0,...statRow(item.stats)]
const byName=new Map([...signatures.values(),ancientPrize].map(item=>[item.name,item]))
export function signatureOf(row){
  if(row?.[2]!==5)return
  const item=byName.get(row[0].replace(/ \+\d+$/,''))
  if(item?.slot===row[1])return item
}
export function variantLabel(r){
  return (r.apex?'Apex ':r.elite&&r.variant!==1?'Elite ':'')+(r.variant?variants[r.variant].name+' ':'')
}
