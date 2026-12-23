import { affinity, elements } from '../data/elements.js'
import { gear } from '../data/items.js'

export function inscribe({player:p,run},id,e){
  if(run||!p.owned.includes(id)||!Number.isInteger(e)||!elements[e]||
    affinity(id,gear,p.runes)===e)return false
  if(gear[id][2]===e){
    delete p.runes[id]
  }else{
    if(!p.shards?.[e])return false
    p.shards[e]--
    p.runes??={}
    p.runes[id]=e
  }
  return true
}
