import { moves } from './abilities.js'


const areas=['Forgotten Forest','Frozen Ruins','Burning Citadel','Shadow Abyss','Dragon Vault'];
const tips={Armored:'Blocks 1 damage per strike. Slower lock.',Swift:'Fast lock. Distract to slow it.',Watchful:'+12 alert per steal. Perfect steals stay quiet.',Furious:'+1 damage below half health.'};
const levels=[0,35,85,155,245,355,485,635,805,995,1205,1440];
export const monsters = [
  {id:0, name:'Moss Golem', sprite:0, area:0, hp:4, trait:'Armored', skill:{name:'Stone Skin', type:'armor', amount:1}},
  {id:7, name:'Briar Sprout', sprite:7, area:0, trait:'Watchful', skill:{name:'Briar Snare', type:'ice', amount:2}},
  {id:8, name:'Saberspine Tiger', sprite:8, area:0, trait:'Furious', skill:{name:'Hunting Cry', type:'alarm', amount:28}},
  {id:9, name:'Elder Treant', sprite:9, area:0, boss:true, trait:'Watchful', skill:{name:'Deep Roots', type:'heal', amount:1}},
  {id:1, name:'Ice Golem', sprite:1, area:1, trait:'Armored', skill:{name:'Glacial Grip', type:'ice', amount:3}},
  {id:10, name:'Spirit Wolf', sprite:10, area:1, trait:'Furious', skill:{name:'Pack Howl', type:'alarm', amount:40}},
  {id:11, name:'Ice Hornet', sprite:11, area:1, trait:'Swift', skill:{name:'Frost Sting', type:'armor', amount:2}},
  {id:4, name:'Frost Drake', sprite:4, area:1, boss:true, trait:'Swift', skill:{name:'Whiteout', type:'ice', amount:5}},
  {id:2, name:'Molten Golem', sprite:2, area:2, trait:'Armored', skill:{name:'Magma Burst', type:'burst', amount:1}},
  {id:6, name:'Flamewing', sprite:6, area:2, trait:'Swift', skill:{name:'Flare Call', type:'alarm', amount:35}},
  {id:12, name:'Firebreather', sprite:12, area:2, trait:'Watchful', skill:{name:'Scorch', type:'burst', amount:2}},
  {id:13, name:'Fire Wyrm', sprite:13, area:2, boss:true, trait:'Furious', skill:{name:'Inferno', type:'burst', amount:3}},
  {id:14, name:'Void Hunter', sprite:14, area:3, trait:'Watchful', skill:{name:'Mark Prey', type:'alarm', amount:55}},
  {id:15, name:'Shadow Dancer', sprite:15, area:3, trait:'Swift', skill:{name:'Veil Step', type:'armor', amount:3}},
  {id:16, name:'Hollow Demon', sprite:16, area:3, trait:'Armored', skill:{name:'Soul Tap', type:'heal', amount:2}},
  {id:5, name:'Shadow Lord', sprite:5, area:3, boss:true, trait:'Furious', skill:{name:'Eclipse', type:'heal', amount:3}},
  {id:17, name:'Bone Golem', sprite:17, area:4, trait:'Armored', skill:{name:'Bone Wall', type:'armor', amount:4}},
  {id:18, name:'Snow Wyvern', sprite:18, area:4, trait:'Watchful', skill:{name:'Blizzard', type:'ice', amount:6}},
  {id:19, name:'Dragonhawk', sprite:19, area:4, trait:'Furious', skill:{name:'Sky Dive', type:'burst', amount:2}},
  {id:20, name:'Ivory Wyvern', sprite:20, area:4, boss:true, trait:'Swift', skill:{name:'Ivory Feast', type:'heal', amount:4}},
  // Variants share animation frames. IDs 21–24 are hero sprites, not monster IDs.
  {id:25, name:'Nettle Wasp', sprite:11, hue:105, area:0, trait:'Swift',
    skill:{name:'Pollen Veil', type:'alarm', amount:24},
    pattern:['strike','signature','rest','flash','strike','rest']},
  {id:26, name:'Fernback Pup', sprite:10, hue:235, area:0, trait:'Watchful',
    skill:{name:'Leaf Mantle', type:'armor', amount:1},
    pattern:['strike','signature','rest','rend','strike','rest']},
  {id:27, name:'Glacier Lynx', sprite:8, hue:175, area:1, trait:'Swift',
    skill:{name:'Rime Claw', type:'ice', amount:3},
    pattern:['strike','signature','rest','frost','strike','rest']},
  {id:28, name:'Snowcap Spriggan', sprite:7, hue:105, area:1, trait:'Watchful',
    skill:{name:'Snowmelt', type:'heal', amount:1},
    pattern:['strike','signature','rest','ward','flash','rest']},
  {id:29, name:'Kiln Sentinel', sprite:17, hue:325, area:2, trait:'Armored',
    skill:{name:'Slag Coat', type:'armor', amount:1},
    pattern:['strike','signature','rest','ember','strike','rest']},
  {id:30, name:'Cinder Hound', sprite:10, hue:155, area:2, trait:'Furious',
    skill:{name:'Coal Bite', type:'burst', amount:1},
    pattern:['ember','signature','rest','strike','strike','rest']},
  {id:31, name:'Gloom Moth', sprite:6, hue:255, area:3, trait:'Swift',
    skill:{name:'Night Dust', type:'ice', amount:4},
    pattern:['flash','signature','rest','strike','venom','rest']},
  {id:32, name:'Wraith Archer', sprite:14, hue:135, area:3, trait:'Watchful',
    skill:{name:'Hollow Mark', type:'alarm', amount:48},
    pattern:['strike','signature','rest','sunder','rend','rest']},
  {id:33, name:'Sunscale Drake', sprite:4, hue:185, area:4, trait:'Furious',
    skill:{name:'Solar Flare', type:'burst', amount:2},
    pattern:['strike','signature','rest','ember','flash','rest']},
  {id:34, name:'Jade Warden', sprite:0, hue:55, area:4, trait:'Armored',
    skill:{name:'Jade Plating', type:'armor', amount:3},
    pattern:['ward','signature','rest','sunder','strike','rest']},
]
export function buildWorld(records) {
  const byId = new Map(), routes = areas.map(() => []), bosses = []
  for (const m of records) {
    if (!Number.isSafeInteger(m.id) || m.id<0 || m.id===3 || byId.has(m.id) ||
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
