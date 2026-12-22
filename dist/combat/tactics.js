import {ability,passives,patterns,moves,rage,eliteMods} from '../data/abilities.js'
import {byId} from '../data/world.js'
import {apply,absorb,harm,other,value,hpKey} from './status.js'

export const modifier=r=>r.tactical&&r.elite?eliteMods[r.mob%eliteMods.length]:null
export function resetEncounter(r){
  r.effects=[]
  r.enraged=false
  apply(r,'foe',modifier(r)?.apply)
}
export function plan(r){
  const monster=byId.get(r.mob)
  const sequence=r.tactical
    ? r.enraged?rage.pattern:monster.pattern??patterns[monster.trait]
    : ['strike','signature','rest']
  const action=moves[sequence[r.turn%sequence.length]]
  return action.signature?{...action,name:monster.skill.name}:action
}
export function updateRage(r){
  if(r.tactical&&r.room===3&&r.life>0&&r.life*100<=rage.threshold*r.max)r.enraged=true
}

// Split multi-hit damage before shield absorption. Follow-ups never chain recursively.
export function strike(r,source,amount,rule,log){
  const target=other(source)
  const count=rule?.hits??1
  const parts=[]
  for(let i=0;i<count;i++){
    const part=Math.floor(amount/count)+Number(i<amount%count)
    if(part)parts.push(part)
  }
  if(rule?.chain&&value(r,target,rule.chain))parts.push(1)
  const hits=parts.map(n=>absorb(r,target,n,log))
  const total=hits.reduce((sum,n)=>sum+n,0)
  const hp=r[hpKey(target)]
  if(rule?.execute&&hp>total&&(hp-total)*100<=r.max*rule.execute&&total){
    hits.push(hp-total)
    log.push({side:target,id:'Finish',amount:-(hp-total)})
  }
  return hits
}
export function passive(hero,event,r){
  const p=passives[hero]
  return p?.event===event&&(!p.condition||value(r,'foe',p.condition))?p:{}
}
export function react(r,target,damage,hero,log){
  if(!damage||r[hpKey(target)]<=0)return
  const pct=value(r,target,'reflect')
  if(pct)harm(r,other(target),Math.ceil(damage*pct/100),log,'reflect')
  if(target==='hero'&&r.life){
    const n=passive(hero,'hurt',r).counter
    if(n)harm(r,'foe',n,log,'Counter')
  }
}
export function heroStrike(r,hero,skill,amount,critical,log){
  const rule=ability(hero,skill)
  const trigger=passive(hero,'strike',r)
  const hits=strike(r,'hero',amount+(trigger.bonus??0)+value(r,'foe','break'),rule,log)
  if(hits.some(Boolean)){
    apply(r,'hero',rule?.apply,log)
    if(critical)apply(r,'hero',passive(hero,'critical',r).apply,log)
  }
  return {hits,drain:trigger.drain??0}
}
