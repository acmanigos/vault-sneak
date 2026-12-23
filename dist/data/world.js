import { elements } from './elements.js'
import { moves } from './abilities.js'
import { areas } from './dungeons.js'
const tips={Armored:'Blocks 1 damage per strike. Slower lock.',Swift:'Fast lock. Distract to slow it.',Watchful:'+12 alert per steal. Perfect steals stay quiet.',Furious:'+1 damage below half health.'};
const levels=[0,35,85,155,245,355,485,635,805,995,1205,1440];
export const monsters = [
  {id:0, weak:'Fire', resist:'Nature', name:'Moss Golem', sprite:0, area:0, hp:4, trait:'Armored', skill:{name:'Stone Skin', type:'armor', amount:1}},
  {id:7, weak:'Frost', resist:'Nature', name:'Briar Sprout', sprite:7, area:0, trait:'Watchful', skill:{name:'Briar Snare', type:'ice', amount:2}},
  {id:8, weak:'Nature', resist:'Storm', name:'Saberspine Tiger', sprite:8, area:0, trait:'Furious', skill:{name:'Hunting Cry', type:'alarm', amount:28}},
  {id:9, weak:'Fire', resist:'Frost', name:'Elder Treant', sprite:9, area:0, boss:true, trait:'Watchful', skill:{name:'Deep Roots', type:'heal', amount:1}},
  {id:1, weak:'Fire', resist:'Frost', name:'Ice Golem', sprite:1, area:1, trait:'Armored', skill:{name:'Glacial Grip', type:'ice', amount:3}},
  {id:10, weak:'Light', resist:'Shadow', name:'Spirit Wolf', sprite:10, area:1, trait:'Furious', skill:{name:'Pack Howl', type:'alarm', amount:40}},
  {id:11, weak:'Storm', resist:'Nature', name:'Ice Hornet', sprite:11, area:1, trait:'Swift', skill:{name:'Frost Sting', type:'armor', amount:2}},
  {id:4, weak:'Nature', resist:'Frost', name:'Frost Drake', sprite:4, area:1, boss:true, trait:'Swift', skill:{name:'Whiteout', type:'ice', amount:5}},
  {id:2, weak:'Frost', resist:'Fire', name:'Molten Golem', sprite:2, area:2, trait:'Armored', skill:{name:'Magma Burst', type:'burst', amount:1}},
  {id:6, weak:'Storm', resist:'Fire', name:'Flamewing', sprite:6, area:2, trait:'Swift', skill:{name:'Flare Call', type:'alarm', amount:35}},
  {id:12, weak:'Nature', resist:'Light', name:'Firebreather', sprite:12, area:2, trait:'Watchful', skill:{name:'Scorch', type:'burst', amount:2}},
  {id:13, weak:'Frost', resist:'Fire', name:'Fire Wyrm', sprite:13, area:2, boss:true, trait:'Furious', skill:{name:'Inferno', type:'burst', amount:3}},
  {id:14, weak:'Light', resist:'Shadow', name:'Void Hunter', sprite:14, area:3, trait:'Watchful', skill:{name:'Mark Prey', type:'alarm', amount:55}},
  {id:15, weak:'Storm', resist:'Frost', name:'Shadow Dancer', sprite:15, area:3, trait:'Swift', skill:{name:'Veil Step', type:'armor', amount:3}},
  {id:16, weak:'Fire', resist:'Shadow', name:'Hollow Demon', sprite:16, area:3, trait:'Armored', skill:{name:'Soul Tap', type:'heal', amount:2}},
  {id:5, weak:'Light', resist:'Shadow', name:'Shadow Lord', sprite:5, area:3, boss:true, trait:'Furious', skill:{name:'Eclipse', type:'heal', amount:3}},
  {id:17, weak:'Light', resist:'Nature', name:'Bone Golem', sprite:17, area:4, trait:'Armored', skill:{name:'Bone Wall', type:'armor', amount:4}},
  {id:18, weak:'Fire', resist:'Frost', name:'Snow Wyvern', sprite:18, area:4, trait:'Watchful', skill:{name:'Blizzard', type:'ice', amount:6}},
  {id:19, weak:'Frost', resist:'Storm', name:'Dragonhawk', sprite:19, area:4, trait:'Furious', skill:{name:'Sky Dive', type:'burst', amount:2}},
  {id:20, weak:'Shadow', resist:'Light', name:'Ivory Wyvern', sprite:20, area:4, boss:true, trait:'Swift', skill:{name:'Ivory Feast', type:'heal', amount:4}},
  // Variants share animation frames. IDs 21–24 are hero sprites, not monster IDs.
  {id:25, weak:'Storm', resist:'Frost', name:'Nettle Wasp', sprite:11, hue:105, area:0, trait:'Swift',
    skill:{name:'Pollen Veil', type:'alarm', amount:24},
    pattern:['strike','signature','rest','flash','strike','rest']},
  {id:26, weak:'Shadow', resist:'Light', name:'Fernback Pup', sprite:10, hue:235, area:0, trait:'Watchful',
    skill:{name:'Leaf Mantle', type:'armor', amount:1},
    pattern:['strike','signature','rest','rend','strike','rest']},
  {id:27, weak:'Fire', resist:'Shadow', name:'Glacier Lynx', sprite:8, hue:175, area:1, trait:'Swift',
    skill:{name:'Rime Claw', type:'ice', amount:3},
    pattern:['strike','signature','rest','frost','strike','rest']},
  {id:28, weak:'Shadow', resist:'Nature', name:'Snowcap Spriggan', sprite:7, hue:105, area:1, trait:'Watchful',
    skill:{name:'Snowmelt', type:'heal', amount:1},
    pattern:['strike','signature','rest','ward','flash','rest']},
  {id:29, weak:'Shadow', resist:'Storm', name:'Kiln Sentinel', sprite:17, hue:325, area:2, trait:'Armored',
    skill:{name:'Slag Coat', type:'armor', amount:1},
    pattern:['strike','signature','rest','ember','strike','rest']},
  {id:30, weak:'Light', resist:'Nature', name:'Cinder Hound', sprite:10, hue:155, area:2, trait:'Furious',
    skill:{name:'Coal Bite', type:'burst', amount:1},
    pattern:['ember','signature','rest','strike','strike','rest']},
  {id:31, weak:'Frost', resist:'Light', name:'Gloom Moth', sprite:6, hue:255, area:3, trait:'Swift',
    skill:{name:'Night Dust', type:'ice', amount:4},
    pattern:['flash','signature','rest','strike','venom','rest']},
  {id:32, weak:'Nature', resist:'Fire', name:'Wraith Archer', sprite:14, hue:135, area:3, trait:'Watchful',
    skill:{name:'Hollow Mark', type:'alarm', amount:48},
    pattern:['strike','signature','rest','sunder','rend','rest']},
  {id:33, weak:'Storm', resist:'Fire', name:'Sunscale Drake', sprite:4, hue:185, area:4, trait:'Furious',
    skill:{name:'Solar Flare', type:'burst', amount:2},
    pattern:['strike','signature','rest','ember','flash','rest']},
  {id:34, weak:'Shadow', resist:'Nature', name:'Jade Warden', sprite:0, hue:55, area:4, trait:'Armored',
    skill:{name:'Jade Plating', type:'armor', amount:3},
    pattern:['ward','signature','rest','sunder','strike','rest']},
  {id:51,area:5,sprite:25,name:'Reef Bastion',weak:'Storm',resist:'Frost',trait:'Armored',
    skill:{name:'Coral Wall',type:'armor',amount:4},pattern:['ward','signature','rest','sunder','strike','rest']},
  {id:52,area:5,sprite:26,name:'Lantern Maw',weak:'Light',resist:'Shadow',trait:'Furious',
    skill:{name:'Riptide Bite',type:'burst',amount:3}},
  {id:53,area:5,sprite:27,name:'Brine Wisp',weak:'Storm',resist:'Frost',trait:'Swift',
    skill:{name:'Salt Mist',type:'ice',amount:5}},
  {id:54,area:5,sprite:28,name:'Choir Siren',weak:'Fire',resist:'Nature',trait:'Watchful',
    skill:{name:'Siren Call',type:'alarm',amount:55},pattern:['flash','signature','rest','frost','strike','rest']},
  {id:55,area:5,sprite:29,name:'Wreck Raider',weak:'Nature',resist:'Fire',trait:'Swift',
    skill:{name:'Boarding Cut',type:'burst',amount:2}},
  {id:56,area:5,sprite:30,name:'The Drowned Coil',weak:'Storm',resist:'Frost',trait:'Furious',boss:true,
    skill:{name:'Undertow',type:'heal',amount:5},pattern:['venom','signature','rest','ward','rend','rest']},
  {id:57,area:6,sprite:31,name:'Arc Scarab',weak:'Frost',resist:'Storm',trait:'Armored',
    skill:{name:'Static Shell',type:'armor',amount:5}},
  {id:58,area:6,sprite:32,name:'Cloud Raptor',weak:'Shadow',resist:'Light',trait:'Swift',
    skill:{name:'Sky Lance',type:'burst',amount:3}},
  {id:59,area:6,sprite:33,name:'Gale Harrier',weak:'Fire',resist:'Nature',trait:'Watchful',
    skill:{name:'Wind Shear',type:'ice',amount:6}},
  {id:60,area:6,sprite:34,name:'Volt Colossus',weak:'Nature',resist:'Storm',trait:'Armored',
    skill:{name:'Recharge',type:'heal',amount:4},pattern:['strike','signature','rest','bash','ward','rest']},
  {id:61,area:6,sprite:35,name:'Thunder Shade',weak:'Light',resist:'Shadow',trait:'Swift',
    skill:{name:'Storm Mark',type:'alarm',amount:60},pattern:['flash','signature','rest','rend','strike','rest']},
  {id:62,area:6,sprite:36,name:'Skyfall Regent',weak:'Frost',resist:'Storm',trait:'Furious',boss:true,
    skill:{name:'Thunderbreak',type:'burst',amount:4},pattern:['sunder','signature','rest','flash','fury','rest']},
]
export function buildWorld(records) {
  const byId = new Map(), routes = areas.map(() => []), bosses = []
  for (const m of records) {
    if (!elements.includes(m.weak) || !elements.includes(m.resist) || m.weak===m.resist ||
        !Number.isSafeInteger(m.id) || m.id<0 || m.id===3 || byId.has(m.id) ||
        !Number.isInteger(m.area) || !routes[m.area] || !Object.hasOwn(tips,m.trait) ||
        !Number.isInteger(m.sprite) || m.sprite<0 || !m.name || !m.skill?.name ||
        !['armor','ice','burst','alarm','heal'].includes(m.skill.type) ||
        (m.pattern!==undefined&&(!Array.isArray(m.pattern)||!m.pattern.length||
          m.pattern.some(key=>!Object.hasOwn(moves,key)))) ||
        (m.hue!==undefined&&!Number.isFinite(m.hue)) ||
        !Number.isInteger(m.skill.amount) || m.skill.amount<0)
      throw Error('Invalid monster '+m.id)
    byId.set(m.id,m)
    if (m.boss) {
      if (bosses[m.area]!=null) throw Error('Duplicate boss '+m.area)
      bosses[m.area]=m.id
    } else routes[m.area].push(m.id)
  }
  routes.forEach((pool,i)=>{
    if (pool.length<2 || bosses[i]==null) throw Error('Incomplete route '+i)
    pool.push(bosses[i])
  })
  return {byId,routes,count:byId.size}
}
export const {byId, routes, count:monsterCount}=buildWorld(monsters)
const index = project => Object.fromEntries(monsters.map(m=>[m.id,project(m)]))
export const enemies=index(m=>m.name)
export const traits=index(m=>m.trait)
export const skills=index(({skill:s})=>[s.name,s.type,s.amount])
export {areas,tips,levels}
