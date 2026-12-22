// Each item owns two independent bonus lines. The saved indexes refer to
// statRow, never to the order of the choices in these pools.
const pools=[[5,6],[2,3]]
export const dustYield=tier=>1+Math.floor(tier/2)
const maxRoll=tier=>2+Math.floor(tier/2)

function validPair(lines,tier){
  return Array.isArray(lines)&&lines.length===2&&pools.every((keys,i)=>{
    const line=lines[i]
    return Array.isArray(line)&&line.length===2&&keys.includes(line[0])&&
      Number.isInteger(line[1])&&line[1]>=1&&line[1]<=maxRoll(tier)
  })
}
export function validForge(record,tier){
  if(!record||Object.getPrototypeOf(record)!==Object.prototype||
      !Number.isSafeInteger(record.count)||record.count<1)return false
  if(record.current!==undefined&&!validPair(record.current,tier))return false
  if(record.offer===undefined)return record.lock===undefined
  if(!validPair(record.offer,tier))return false
  const {lock,current,offer}=record
  if(![-1,0,1].includes(lock)||(!current&&lock!==-1))return false
  return offer.every(([key,n],i)=>{
    const same=current?.[i][0]===key&&current[i][1]===n
    return same===(i===lock)
  })
}

export function price(tier,lock){
  return {gold:10+5*tier,dust:lock===-1?1:2}
}
export function addBonuses(row,lines){
  for(const [stat,n] of lines??[])row[5+stat]+=n
  return row
}
function rollLine(keys,tier,old){
  const choices=[]
  for(const key of keys)for(let n=1;n<=maxRoll(tier);n++){
    if(key!==old?.[0]||n!==old[1])choices.push([key,n])
  }
  return choices[Math.floor(Math.random()*choices.length)]
}
export function rollForge(p,id,tier,lock){
  const record=p.forges?.[id]
  if(record?.offer||![-1,0,1].includes(lock)||(!record?.current&&lock!==-1))return false
  const {gold,dust}=price(tier,lock)
  if(p.gold<gold||(p.dust??0)<dust)return false
  const offer=pools.map((keys,i)=>i===lock?record.current[i]:
    rollLine(keys,tier,record?.current?.[i]))
  p.gold-=gold
  p.dust-=dust
  p.forges??={}
  p.forges[id]={...record,count:(record?.count??0)+1,lock,offer}
  return true
}
export function resolveForge(p,id,accept){
  const record=p.forges?.[id]
  if(!record?.offer||typeof accept!=='boolean')return false
  if(accept)record.current=record.offer
  delete record.offer
  delete record.lock
  return true
}
