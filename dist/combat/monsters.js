import { dungeons } from '../data/dungeons.js'
import { plan } from './tactics.js'
import { value } from './status.js'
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
  return plan(state.run).name
}
export function cast(){
  const {name,type,amount}=byId.get(state.run.mob).skill
  handlers[type].apply?.(state.run,amount)
  return name
}
export function threat(life){
  const r=state.run
  const action=plan(r)
  if(r.guard||r.freeze||action.rest||value(r,'foe','freeze')||value(r,'foe','stun'))return 0
  const {skill,trait}=byId.get(r.mob)
  const bonus=action.signature?(handlers[skill.type].counter?.(skill.amount)??1):action.bonus??0
  return dungeons[state.player.area].attack+state.player.cycle+(r.apex?dungeons[state.player.area].apexAttack??2:Number(r.elite))+bonus+value(r,'hero','break')+
    Number(trait==='Furious'&&2*life<r.max)
}
