import { loot, value } from '../data/items.js'
import { elements } from '../data/elements.js'

const hour=3600000
export const shift=6*hour
export function market(p,now=Date.now()){
  const period=Math.floor(now/shift)
  const tier=period%6
  const shard=(period+2)%elements.length
  const offers=[
    {name:loot[tier]+' ×2',price:value[tier]*3,grant(){p.stash[tier]+=2}},
    {name:elements[shard]+' shard ×2',price:35,grant(){
      p.shards??=elements.map(()=>0)
      p.shards[shard]+=2
    }},
    {name:'Forge dust ×'+(2+period%3),price:30+15*(period%3),grant(){p.dust=(p.dust??0)+2+period%3}}
  ]
  return {period,offers,sold:p.shop?.period===period?p.shop.sold:0}
}
export function purchase(p,period,index,now=Date.now()){
  const shop=market(p,now),offer=shop.offers[index]
  if(!Number.isInteger(index)||!offer||period!==shop.period||p.shop?.period>period||
    (shop.sold & (1<<index))||p.gold<offer.price)return false
  p.gold-=offer.price
  offer.grant()
  p.shop={period,sold:shop.sold|(1<<index)}
  return true
}
export function income(p,now=Date.now()){
  const hours=Math.max(0,Math.min(8,Math.floor((now-(p.incomeAt??now))/hour)))
  return {hours,gold:Math.floor(hours/2)*10,dust:Math.floor(hours/2)}
}
export function collect(p,now=Date.now()){
  if(p.incomeAt===undefined){p.incomeAt=now;return true}
  const {hours,gold,dust}=income(p,now)
  if(hours<2)return false
  const pairs=Math.floor(hours/2)
  p.gold+=gold
  p.dust=(p.dust??0)+dust
  p.incomeAt=hours===8?now:p.incomeAt+pairs*2*hour
  return true
}
