import { dungeons } from '../data/dungeons.js'
import { byId } from '../data/world.js'
import { recipes } from '../data/items.js'
import { variants, contracts, shinyLimit, signatureLimit, signatures, signatureOf, signatureRow, ancientPrize } from '../data/hunting.js'

export function hunting(p){
  return p.hunting??={enabled:false,dry:0,foes:{},jobs:{}}
}
export function chooseVariant(dry,random=Math.random){
  if(dry>=shinyLimit)return 2
  let roll=random()*100
  for(const [i,v] of variants.entries())if((roll-=v.weight)<0)return i
  return 0
}
export function encounter(p,r,random=Math.random){
  delete r.variant
  delete r.ignited
  delete r.wardUsed
  delete r.signature
  const h=p.hunting
  if(!h?.enabled)return
  const i=r.variant=chooseVariant(h.dry,random)
  h.dry=i===2?0:h.dry+1
  const record=h.foes[r.mob]??={seen:0,kills:variants.map(()=>0),misses:0}
  record.seen|=1<<i
  if(variants[i].hp)r.life=r.max=Math.ceil(r.max*(100+variants[i].hp)/100)
}
export function contract(p,index,claim){
  const job=contracts[index]
  if(!job)return false
  const h=hunting(p),entry=h.jobs[job.key]
  if(!claim){
    if(entry)return false
    h.jobs[job.key]={progress:0,claimed:false}
    h.enabled=true
    return true
  }
  if(!entry||entry.claimed||entry.progress!==job.goal)return false
  entry.claimed=true
  p.gold+=job.gold
  if(job.qty)p.stash[job.material]+=job.qty
  if(job.prize){
    p.owned.push(recipes+p.relics.length)
    p.relics.push(signatureRow(ancientPrize))
  }
  return true
}
export function ownsSignature(p,id){
  return p.relics.some(row=>signatureOf(row)?.id===id)
}
// Exactly once on a lethal move. Loot still travels in the unbanked haul.
export function huntKill(p,r,random=Math.random){
  if(r.variant===undefined)return
  const h=p.hunting,m=byId.get(r.mob),v=variants[r.variant],record=h.foes[r.mob]
  record.kills[r.variant]++
  r.gold+=v.gold
  if(v.material)r.bag.unshift(dungeons[m.area].material)
  for(const job of contracts){
    const entry=h.jobs[job.key]
    if(!entry||entry.progress>=job.goal)continue
    if(job.mob!==undefined&&job.mob!==r.mob||job.variant!==undefined&&job.variant!==r.variant||
       job.resist&&job.resist!==m.resist)continue
    entry.progress++
  }
  const item=signatures.get(r.mob)
  if(!item||ownsSignature(p,m.id)||r.finds.some(a=>signatureOf(a)?.id===m.id))return
  if(record.misses>=signatureLimit-1||random()*100<v.drop){
    r.finds.push(signatureRow(item))
    r.signature=true
    // Hold the guarantee through defeat. Only banking the item consumes it.
    record.misses=signatureLimit-1
  }else record.misses++
}
export function bankSignatures(p,r){
  for(const row of r.finds){
    const item=signatureOf(row)
    const record=item&&p.hunting?.foes[item.id]
    if(record)record.misses=0
  }
}
export function huntNote(r){
  if(r.variant===undefined)return ''
  const v=variants[r.variant]
  return (v.gold?' '+v.name+' +'+v.gold+' gold'+(v.material?' and 1 material':'')+'.':'')+
    (r.signature?' Found '+signatures.get(r.mob).name+'!':'')
}
const obj=v=>!!v&&Object.getPrototypeOf(v)===Object.prototype
const num=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max
export function validHunting(p){
  const h=p.hunting,r=p.run
  if(h===undefined)return r?.variant===undefined&&!r?.signature
  if(!obj(h)||typeof h.enabled!=='boolean'||!num(h.dry,shinyLimit)||!obj(h.foes)||!obj(h.jobs))return false
  for(const [key,f] of Object.entries(h.foes)){
    if(!byId.has(+key)||String(+key)!==key||!p.seen.includes(+key)||!obj(f)||
      !num(f.seen,(1<<variants.length)-1)||!f.seen||!num(f.misses,signatureLimit-1)||
      !Array.isArray(f.kills)||f.kills.length!==variants.length||
      !f.kills.every((n,i)=>num(n,p.kills)&&(!n||(f.seen&(1<<i))))||
      f.kills.reduce((a,b)=>a+b,0)>(p.mastery?.[key]?.kills??0))return false
  }
  for(const [key,e] of Object.entries(h.jobs)){
    const j=contracts.find(c=>c.key===key)
    if(!j||!obj(e)||!num(e.progress,j.goal)||typeof e.claimed!=='boolean'||e.claimed&&e.progress!==j.goal)return false
  }
  if(r?.variant!==undefined&&(!h.enabled||!num(r.variant,variants.length-1)||
    !(h.foes[r.mob]?.seen&(1<<r.variant))))return false
  if(r?.signature!==undefined&&(r.signature!==true||r.variant===undefined||r.life!==0||
    !Array.isArray(r.finds)||!r.finds.some(a=>Array.isArray(a)&&typeof a[0]==='string'&&signatureOf(a)?.id===r.mob)))return false
  return true
}
