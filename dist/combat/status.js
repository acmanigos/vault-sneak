import {statuses} from '../data/statuses.js'

export function validStatus(r){
  if(r.tactical===undefined)return r.effects===undefined && r.enraged===undefined
  if(r.tactical!==true || typeof r.enraged!=='boolean' || !Array.isArray(r.effects) ||
     r.effects.length>2*Object.keys(statuses).length)return false
  const seen=new Set()
  return r.effects.every(e=>{
    if(!e || typeof e.id!=='string'||!Object.hasOwn(statuses,e.id)||
       !['hero','foe'].includes(e.side)||Object.keys(e).length!==4)return false
    const key=e.side+':'+e.id
    if(seen.has(key))return false
    seen.add(key)
    return Number.isInteger(e.turns)&&e.turns>0&&e.turns<=99&&
      Number.isInteger(e.amount)&&e.amount>0&&e.amount<=(statuses[e.id].cap??100)
  })
}
export const other=side=>side==='hero'?'foe':'hero'
export const hpKey=side=>side==='hero'?'hp':'life'
export const find=(r,side,id)=>r.effects?.find(e=>e.side===side&&e.id===id)
export const value=(r,side,id)=>find(r,side,id)?.amount??0

export function apply(r,source,list=[],log=[]){
  for(const {target,id,turns,amount} of list){
    const side=target==='self'?source:other(source)
    const prior=find(r,side,id)
    const def=statuses[id]
    const strength=def.cap?Math.min(def.cap,(prior?.amount??0)+amount):Math.max(prior?.amount??0,amount)
    // Replace rather than mutate so a refreshed effect keeps its full duration.
    r.effects=r.effects.filter(e=>e!==prior)
    r.effects.push({side,id,turns:Math.max(turns,prior?.turns??0),amount:strength})
    log.push({side,id,amount:strength})
  }
}

export function absorb(r,side,amount,log){
  const shield=find(r,side,'shield')
  if(!shield||!amount)return amount
  const blocked=Math.min(amount,shield.amount)
  shield.amount-=blocked
  if(!shield.amount)r.effects=r.effects.filter(e=>e!==shield)
  log.push({side,id:'shield',amount:-blocked})
  return amount-blocked
}

export function harm(r,side,n,log,id){
  const key=hpKey(side)
  const loss=Math.min(r[key],absorb(r,side,n,log))
  r[key]-=loss
  if(loss)log.push({side,id,amount:-loss})
  return loss
}

export function startTurn(r,side,max,attacking,log,random=Math.random){
  const active=r.effects.filter(e=>e.side===side)
  const key=hpKey(side)
  const gain=Math.min(Math.max(0,max-r[key]),value(r,side,'regen'))
  if(gain){r[key]+=gain;log.push({side,id:'regen',amount:gain})}
  let skip=value(r,side,'freeze')?'Frozen':value(r,side,'stun')?'Stunned':''
  for(const id of ['burn','poison','bleed']){
    if(id==='bleed'&&(!attacking||skip))continue
    const n=value(r,side,id)
    if(n)harm(r,side,n,log,id)
  }
  const blind=value(r,side,'blind')
  if(r[key]<=0)skip='Fallen'
  else if(!skip&&attacking&&blind&&random()*100<blind)skip='Miss'
  return {skip,finish(){
    r.effects=r.effects.filter(e=>!active.includes(e)||--e.turns>0)
  }}
}
