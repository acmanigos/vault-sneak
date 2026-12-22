import { byId } from '../data/world.js'
import { state } from '../engine/state.js'

const handlers={
  armor:{describe:n=>'Next attack loses '+n+' damage (min 1)', apply:(r,n)=>r.shell=n},
  ice:{describe:n=>'Next steal zone shrinks by '+n+'% per side', apply:(r,n)=>r.chill=n},
  burst:{describe:n=>'+'+n+' damage included in counter', counter:n=>n},
  alarm:{describe:n=>'Sets alert to '+n+'%', apply:(r,n)=>r.alert=n},
  heal:{describe:n=>'Restores up to '+n+' monster HP', apply:(r,n)=>r.life=Math.min(r.max,r.life+n)}
}

export function skillInfo(id){
  const {name,type,amount}=byId.get(id).skill
  return name+' · '+handlers[type].describe(amount)
}
export function intent(){
  return ['Strike',byId.get(state.run.mob).skill.name,'Recover'][state.run.turn%3]
}
export function cast(){
  const {name,type,amount}=byId.get(state.run.mob).skill
  handlers[type].apply?.(state.run,amount)
  return name
}
export function threat(life){
  const r=state.run
  if(r.guard||r.freeze||r.turn%3===2)return 0
  const {skill,trait}=byId.get(r.mob)
  const bonus=r.turn%3===1?(handlers[skill.type].counter?.(skill.amount)??1):0
  return [1,2,2,3,4][state.player.area]+state.player.cycle+Number(r.elite)+bonus+
    Number(trait==='Furious'&&2*life<r.max)
}
