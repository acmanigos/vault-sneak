// Array positions are saved IDs. Append skills after the original five.
const active = (name,cd,effects,description,requires) =>
  ({name,cd,effects,description,requires,max:5})
const secondWind=active('Second Wind',4,{heal:[1,1]},'Hit and restore {heal} HP')
const smoke=active('Smoke Cut',2,{reduce:[1,0]},'Hit and reduce counter damage by {reduce} this turn')
const pierce=active('Piercing Blow',2,{pierce:true,bonus:[1,0]},'Ignore armor and deal +{bonus} damage',2)
const gift=(name,stat,rate,label)=>({
  name,stat,rate,description:'+{value}'+label,cd:0,max:5,requires:1
})
function hero(name,sprite,description,traits,signature,passive) {
  return {name,sprite,description,traits,skills:[signature,secondWind,smoke,pierce,passive]}
}
export const heroes=[
  hero('Spellthief',3,'Extra distraction stone and +2 HP',{stones:1,stats:{health:2}},
    active('Siphon',3,{heal:[1,0]},'Hit and restore {heal} HP'),
    gift('Night Sight','dexterity',1,' dexterity')),
  hero('Warrior',21,'+3 HP and a second block each room',{stats:{health:3},blocks:1},
    active('Shield Bash',3,{stun:true,bonus:[1,-1]},'Hit and cancel this counter'),
    gift('Iron Heart','health',1,' max HP')),
  hero('Mage',22,'Ignores armor and freezes the first counter each room',{pierce:true,freeze:true},
    active('Fireball',3,{pierce:true,bonus:[1,1]},'Ignore armor and deal +{bonus} damage'),
    gift('Spell Ward','drain',3,'% drain')),
  hero('Assassin',23,'+2 HP, +20% crit and stronger backstabs',{stats:{crit:20,health:2},backstab:3},
    active('Execute',3,{below:40,multiplier:3,bonus:[1,-1]},'Triple damage below 40% enemy HP'),
    gift('Keen Edge','crit',4,'% critical chance')),
  hero('Rogue',24,'+2 HP, +6 stealth and +4 dexterity',{stats:{health:2,stealth:6,dexterity:4}},
    active('Shadow Strike',3,{multiplier:2,bonus:[1,-1]},'Double damage'),
    gift('Light Feet','stealth',4,' stealth'))
]
export const classes=heroes.map(h=>[h.name,h.sprite,h.description])
export const signature=heroes.map(h=>h.skills[0].name)
export const gifts=heroes.map(h=>h.skills[4].name)
export const activeIds=h=>h.skills.flatMap((skill,i)=>skill.cd?[i]:[])
